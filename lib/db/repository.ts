/**
 * Prisma repository layer — provides a unified, type-safe data access API
 * that maps between the Prisma model shapes and the application's domain types.
 *
 * Design rationale:
 *   - **Repository pattern**: Isolates Prisma specifics (Decimal serialisation,
 *     include graphs, raw SQL) from route handlers and services.
 *   - **Cursor-based pagination**: More performant than offset on large tables
 *     and immune to phantom reads on live data.
 *   - **Eager relation loading**: `INVOICE_INCLUDE` pulls Company, Client and
 *     LineItems in a single round-trip.
 */

import type { Prisma, PrismaClient } from '@prisma/client';

import { serialiseMyr } from '@/lib/formatters/currency';
import { toIsoDate } from '@/lib/formatters/date';
import type {
  Client,
  Company,
  Invoice,
  InvoiceStatus,
  InvoiceTotals,
  LineItem,
} from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* Constants                                                                   */
/* -------------------------------------------------------------------------- */

/** Prisma include graph for full invoice hydration. */
const INVOICE_INCLUDE = {
  company: true,
  client: true,
  lineItems: { orderBy: { position: 'asc' as const } },
} satisfies Prisma.InvoiceInclude;

/** Map our lowercase domain status to Prisma enum. */
const STATUS_TO_PRISMA: Record<InvoiceStatus, Prisma.EnumInvoiceStatusFilter['equals']> = {
  draft: 'DRAFT',
  sent: 'SENT',
  paid: 'PAID',
  overdue: 'OVERDUE',
  cancelled: 'CANCELLED',
};

const PRISMA_TO_STATUS: Record<string, InvoiceStatus> = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
};

/* -------------------------------------------------------------------------- */
/* Mappers  — Prisma row → Domain type                                         */
/* -------------------------------------------------------------------------- */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PrismaInvoiceRow = any;

const mapCompany = (row: PrismaInvoiceRow): Company => ({
  id: row.id,
  name: row.name,
  ssmRegistrationNo: row.ssmRegistrationNo,
  sstRegistrationNo: row.sstRegistrationNo ?? null,
  tin: row.tin ?? null,
  addressLine1: row.addressLine1,
  addressLine2: row.addressLine2 ?? null,
  city: row.city,
  postcode: row.postcode,
  state: row.state,
  country: row.country,
  email: row.email ?? null,
  phone: row.phone ?? null,
  bankName: row.bankName ?? null,
  bankAccountNo: row.bankAccountNo ?? null,
  bankAccountName: row.bankAccountName ?? null,
  logoUrl: row.logoUrl ?? null,
});

const mapClient = (row: PrismaInvoiceRow): Client => ({
  id: row.id,
  name: row.name,
  tin: row.tin ?? null,
  addressLine1: row.addressLine1,
  addressLine2: row.addressLine2 ?? null,
  city: row.city,
  postcode: row.postcode,
  state: row.state,
  country: row.country,
  email: row.email ?? null,
  phone: row.phone ?? null,
  note: row.note ?? null,
});

const mapLineItem = (row: PrismaInvoiceRow): LineItem => ({
  id: row.id,
  description: row.description,
  quantity: serialiseMyrFromDecimal(row.quantity, 4),
  unitPrice: serialiseMyrFromDecimal(row.unitPrice, 4),
  discount: serialiseMyrFromDecimal(row.discount, 2),
  sstRate: row.sstRate,
  subtotal: serialiseMyrFromDecimal(row.subtotal, 2),
  sstAmount: serialiseMyrFromDecimal(row.sstAmount, 2),
  total: serialiseMyrFromDecimal(row.total, 2),
});

const serialiseMyrFromDecimal = (value: unknown, dp: number): string => {
  if (value === null || value === undefined) return '0.00';
  // Prisma Decimal values have a `toFixed` method
  if (typeof value === 'object' && value !== null && 'toFixed' in value) {
    return (value as { toFixed: (dp: number) => string }).toFixed(dp);
  }
  return serialiseMyr(value as string);
};

const mapInvoice = (row: PrismaInvoiceRow): Invoice => {
  const totals: InvoiceTotals = {
    subtotal: serialiseMyrFromDecimal(row.subtotal, 2),
    totalDiscount: serialiseMyrFromDecimal(row.totalDiscount, 2),
    sstAmount: serialiseMyrFromDecimal(row.sstAmount, 2),
    grandTotal: serialiseMyrFromDecimal(row.grandTotal, 2),
    amountInWords: row.amountInWords ?? '',
  };

  return {
    id: row.id,
    invoiceNo: row.invoiceNo,
    status: PRISMA_TO_STATUS[row.status] ?? 'draft',
    issueDate: toIsoDate(row.issueDate) ?? '',
    dueDate: toIsoDate(row.dueDate) ?? '',
    currency: row.currency,
    paymentTermDays: row.paymentTermDays,
    notes: row.notes ?? null,
    companyId: row.companyId,
    company: mapCompany(row.company),
    clientId: row.clientId,
    client: mapClient(row.client),
    lineItems: (row.lineItems ?? []).map(mapLineItem),
    totals,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  };
};

/* -------------------------------------------------------------------------- */
/* Pagination types                                                            */
/* -------------------------------------------------------------------------- */

export interface CursorPaginationInput {
  /** Cursor (invoice id) for cursor-based pagination. */
  cursor?: string;
  /** Number of items to return. */
  take?: number;
}

export interface OffsetPaginationInput {
  page?: number;
  pageSize?: number;
}

export interface ListInvoicesInput {
  pagination: CursorPaginationInput | OffsetPaginationInput;
  status?: InvoiceStatus;
  search?: string;
  sort?: 'issueDate' | 'grandTotal' | 'invoiceNo';
  order?: 'asc' | 'desc';
}

export interface ListInvoicesResult {
  items: Invoice[];
  total: number;
  /** Next cursor (only for cursor-based pagination). */
  nextCursor: string | null;
}

/* -------------------------------------------------------------------------- */
/* Repository                                                                  */
/* -------------------------------------------------------------------------- */

export const createInvoiceRepository = (prisma: PrismaClient) => {
  /**
   * Build the Prisma `where` clause for list/count.
   */
  const buildWhere = (status?: InvoiceStatus, search?: string): Prisma.InvoiceWhereInput => {
    const where: Prisma.InvoiceWhereInput = {};

    if (status) {
      where.status = STATUS_TO_PRISMA[status];
    }

    if (search && search.trim().length > 0) {
      const needle = search.trim();
      where.OR = [
        { invoiceNo: { contains: needle, mode: 'insensitive' } },
        { client: { name: { contains: needle, mode: 'insensitive' } } },
        { company: { name: { contains: needle, mode: 'insensitive' } } },
        { notes: { contains: needle, mode: 'insensitive' } },
      ];
    }

    return where;
  };

  const buildOrderBy = (
    sort: 'issueDate' | 'grandTotal' | 'invoiceNo' = 'issueDate',
    order: 'asc' | 'desc' = 'desc',
  ): Prisma.InvoiceOrderByWithRelationInput => {
    switch (sort) {
      case 'grandTotal':
        return { grandTotal: order };
      case 'invoiceNo':
        return { invoiceNo: order };
      default:
        return { issueDate: order };
    }
  };

  return {
    /* -------------------------------------------------------------------- */
    /* List (supports both cursor & offset pagination)                       */
    /* -------------------------------------------------------------------- */
    async list(input: ListInvoicesInput): Promise<ListInvoicesResult> {
      const { status, search, sort, order, pagination } = input;
      const where = buildWhere(status, search);
      const orderBy = buildOrderBy(sort, order);

      // Count total for the filtered set
      const total = await prisma.invoice.count({ where });

      // Detect pagination mode
      if ('cursor' in pagination && pagination.cursor) {
        const take = pagination.take ?? 20;
        const rows = await prisma.invoice.findMany({
          where,
          orderBy,
          include: INVOICE_INCLUDE,
          take: take + 1, // Fetch one extra to check if there's a next page
          cursor: { id: pagination.cursor },
          skip: 1, // Skip the cursor itself
        });

        const hasMore = rows.length > take;
        const items = hasMore ? rows.slice(0, take) : rows;
        const nextCursor = hasMore ? (items[items.length - 1]?.id ?? null) : null;

        return { items: items.map(mapInvoice), total, nextCursor };
      }

      // Offset-based fallback
      const page = 'page' in pagination ? (pagination.page ?? 1) : 1;
      const pageSize = 'pageSize' in pagination ? (pagination.pageSize ?? 20) : 20;
      const skip = (page - 1) * pageSize;

      const rows = await prisma.invoice.findMany({
        where,
        orderBy,
        include: INVOICE_INCLUDE,
        take: pageSize,
        skip,
      });

      return { items: rows.map(mapInvoice), total, nextCursor: null };
    },

    /* -------------------------------------------------------------------- */
    /* Get by id                                                             */
    /* -------------------------------------------------------------------- */
    async get(id: string): Promise<Invoice | null> {
      const row = await prisma.invoice.findUnique({
        where: { id },
        include: INVOICE_INCLUDE,
      });
      return row ? mapInvoice(row) : null;
    },

    /* -------------------------------------------------------------------- */
    /* Create (upsert Company + Client, then Invoice + LineItems)            */
    /* -------------------------------------------------------------------- */
    async create(invoice: Invoice): Promise<Invoice> {
      const row = await prisma.$transaction(async (tx) => {
        // Upsert company
        const company = await tx.company.upsert({
          where: {
            ssmRegistrationNo: invoice.company.ssmRegistrationNo || `__tmp_${invoice.companyId}`,
          },
          create: mapCompanyToCreate(invoice.company, invoice.companyId),
          update: mapCompanyToUpdate(invoice.company),
        });

        // Upsert client
        const client = await tx.client.upsert({
          where: { id: invoice.clientId },
          create: mapClientToCreate(invoice.client, invoice.clientId),
          update: mapClientToUpdate(invoice.client),
        });

        // Create invoice with nested line items
        return tx.invoice.create({
          data: {
            id: invoice.id,
            invoiceNo: invoice.invoiceNo,
            status: STATUS_TO_PRISMA[invoice.status] as Prisma.InputJsonValue as never,
            issueDate: new Date(invoice.issueDate),
            dueDate: new Date(invoice.dueDate),
            currency: invoice.currency,
            paymentTermDays: invoice.paymentTermDays,
            notes: invoice.notes,
            subtotal: invoice.totals.subtotal,
            totalDiscount: invoice.totals.totalDiscount,
            sstAmount: invoice.totals.sstAmount,
            grandTotal: invoice.totals.grandTotal,
            amountInWords: invoice.totals.amountInWords,
            companyId: company.id,
            clientId: client.id,
            lineItems: {
              create: invoice.lineItems.map((item, index) => ({
                id: item.id,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                discount: item.discount,
                sstRate: item.sstRate,
                subtotal: item.subtotal,
                sstAmount: item.sstAmount,
                total: item.total,
                position: index,
              })),
            },
          },
          include: INVOICE_INCLUDE,
        });
      });

      return mapInvoice(row);
    },

    /* -------------------------------------------------------------------- */
    /* Update                                                                */
    /* -------------------------------------------------------------------- */
    async update(invoice: Invoice): Promise<Invoice> {
      const row = await prisma.$transaction(async (tx) => {
        // Update company
        await tx.company.update({
          where: { id: invoice.companyId },
          data: mapCompanyToUpdate(invoice.company),
        });

        // Update client
        await tx.client.update({
          where: { id: invoice.clientId },
          data: mapClientToUpdate(invoice.client),
        });

        // Delete old line items & recreate (simpler than diff-based updates for MVP)
        await tx.lineItem.deleteMany({ where: { invoiceId: invoice.id } });

        return tx.invoice.update({
          where: { id: invoice.id },
          data: {
            invoiceNo: invoice.invoiceNo,
            status: STATUS_TO_PRISMA[invoice.status] as Prisma.InputJsonValue as never,
            issueDate: new Date(invoice.issueDate),
            dueDate: new Date(invoice.dueDate),
            currency: invoice.currency,
            paymentTermDays: invoice.paymentTermDays,
            notes: invoice.notes,
            subtotal: invoice.totals.subtotal,
            totalDiscount: invoice.totals.totalDiscount,
            sstAmount: invoice.totals.sstAmount,
            grandTotal: invoice.totals.grandTotal,
            amountInWords: invoice.totals.amountInWords,
            lineItems: {
              create: invoice.lineItems.map((item, index) => ({
                id: item.id,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                discount: item.discount,
                sstRate: item.sstRate,
                subtotal: item.subtotal,
                sstAmount: item.sstAmount,
                total: item.total,
                position: index,
              })),
            },
          },
          include: INVOICE_INCLUDE,
        });
      });

      return mapInvoice(row);
    },

    /* -------------------------------------------------------------------- */
    /* Delete                                                                */
    /* -------------------------------------------------------------------- */
    async remove(id: string): Promise<boolean> {
      try {
        await prisma.invoice.delete({ where: { id } });
        return true;
      } catch {
        return false;
      }
    },
  };
};

/* -------------------------------------------------------------------------- */
/* Internal mappers — domain → Prisma create/update shapes                     */
/* -------------------------------------------------------------------------- */

const mapCompanyToCreate = (company: Company, fallbackId: string): Prisma.CompanyCreateInput => ({
  id: company.id || fallbackId,
  name: company.name,
  ssmRegistrationNo: company.ssmRegistrationNo || `__tmp_${fallbackId}`,
  sstRegistrationNo: company.sstRegistrationNo,
  tin: company.tin,
  addressLine1: company.addressLine1,
  addressLine2: company.addressLine2,
  city: company.city,
  postcode: company.postcode,
  state: company.state,
  country: company.country,
  email: company.email,
  phone: company.phone,
  bankName: company.bankName,
  bankAccountNo: company.bankAccountNo,
  bankAccountName: company.bankAccountName,
  logoUrl: company.logoUrl,
});

const mapCompanyToUpdate = (company: Company): Prisma.CompanyUpdateInput => ({
  name: company.name,
  sstRegistrationNo: company.sstRegistrationNo,
  tin: company.tin,
  addressLine1: company.addressLine1,
  addressLine2: company.addressLine2,
  city: company.city,
  postcode: company.postcode,
  state: company.state,
  country: company.country,
  email: company.email,
  phone: company.phone,
  bankName: company.bankName,
  bankAccountNo: company.bankAccountNo,
  bankAccountName: company.bankAccountName,
  logoUrl: company.logoUrl,
});

const mapClientToCreate = (client: Client, fallbackId: string): Prisma.ClientCreateInput => ({
  id: client.id || fallbackId,
  name: client.name,
  tin: client.tin,
  addressLine1: client.addressLine1,
  addressLine2: client.addressLine2,
  city: client.city,
  postcode: client.postcode,
  state: client.state,
  country: client.country,
  email: client.email,
  phone: client.phone,
  note: client.note,
});

const mapClientToUpdate = (client: Client): Prisma.ClientUpdateInput => ({
  name: client.name,
  tin: client.tin,
  addressLine1: client.addressLine1,
  addressLine2: client.addressLine2,
  city: client.city,
  postcode: client.postcode,
  state: client.state,
  country: client.country,
  email: client.email,
  phone: client.phone,
  note: client.note,
});

export type InvoiceRepository = ReturnType<typeof createInvoiceRepository>;
