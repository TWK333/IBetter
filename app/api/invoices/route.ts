import type { NextRequest } from 'next/server';

import { API_ERROR_CODES, fail, failFromZod, ok, safeJson } from '@/lib/api/response';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/app';
import { db } from '@/lib/db';
import { buildInvoiceFromDraft } from '@/lib/invoice/seedFromDraft';
import { logger } from '@/lib/logger';
import { createInvoicePayloadSchema, listInvoicesQuerySchema } from '@/lib/validators/invoice';
import type { ListInvoicesResponse } from '@/types/api';
import type { Invoice } from '@/types/invoice';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* -------------------------------------------------------------------------- */
/* GET /api/invoices                                                          */
/* -------------------------------------------------------------------------- */

export const GET = async (request: NextRequest): Promise<Response> => {
  const { searchParams } = new URL(request.url);
  const queryObject = Object.fromEntries(searchParams.entries());
  const parsed = listInvoicesQuerySchema.safeParse(queryObject);
  if (!parsed.success) {
    return failFromZod(parsed.error, 'GET /api/invoices');
  }

  const {
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
    cursor,
    take,
    status,
    search,
    sort = 'issueDate',
    order = 'desc',
  } = parsed.data;

  const byCursor = !!cursor || take !== undefined;
  if (db.invoices) {
    const result = await db.invoices.list({
      pagination: byCursor ? { cursor, take: take ?? pageSize } : { page, pageSize },
      status,
      search,
      sort,
      order,
    });

    const payload: ListInvoicesResponse = {
      items: result.items,
      total: result.total,
      page: byCursor ? 1 : page,
      pageSize: byCursor ? (take ?? pageSize) : pageSize,
      nextCursor: result.nextCursor,
    };
    return ok(payload);
  }

  /* ----- Mock fallback (dev only) ----- */
  logger.info('[api/invoices] Serving from in-memory mock.');

  const all = db.mock.invoices.list();
  const filtered = all.filter((invoice) => {
    if (status && invoice.status !== status) return false;
    if (search) {
      const needle = search.toLowerCase();
      const hay = [
        invoice.invoiceNo,
        invoice.client.name,
        invoice.company.name,
        invoice.notes ?? '',
      ]
        .join(' | ')
        .toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const direction = order === 'asc' ? 1 : -1;
    switch (sort) {
      case 'grandTotal':
        return direction * (Number(a.totals.grandTotal) - Number(b.totals.grandTotal));
      case 'invoiceNo':
        return direction * a.invoiceNo.localeCompare(b.invoiceNo);
      default:
        return direction * a.issueDate.localeCompare(b.issueDate);
    }
  });

  const size = byCursor ? (take ?? pageSize) : pageSize;
  const index = cursor ? sorted.findIndex((item) => item.id === cursor) : -1;
  const start = byCursor ? (cursor && index < 0 ? sorted.length : index + 1) : (page - 1) * size;
  const items = sorted.slice(start, start + size);

  const payload: ListInvoicesResponse = {
    items,
    total: sorted.length,
    page: byCursor ? 1 : page,
    pageSize: size,
    nextCursor: byCursor && start + size < sorted.length ? items[items.length - 1].id : null,
  };
  return ok(payload);
};

/* -------------------------------------------------------------------------- */
/* POST /api/invoices                                                         */
/* -------------------------------------------------------------------------- */

export const POST = async (request: NextRequest): Promise<Response> => {
  const body = await safeJson(request);
  if (!body) {
    return fail(
      400,
      API_ERROR_CODES.BAD_REQUEST,
      'Request body must be valid JSON with Content-Type: application/json.',
    );
  }

  const parsed = createInvoicePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return failFromZod(parsed.error, 'POST /api/invoices');
  }

  const invoice: Invoice = buildInvoiceFromDraft(parsed.data.draft);

  /* ----- Prisma path ----- */
  if (db.invoices) {
    try {
      const created = await db.invoices.create(invoice);
      return ok(created, { status: 201 });
    } catch (error) {
      logger.error('[api/invoices] Prisma create failed', { error });
      return fail(500, API_ERROR_CODES.INTERNAL, 'Failed to persist the invoice.');
    }
  }

  /* ----- Mock fallback ----- */
  db.mock.invoices.upsert(invoice);
  return ok(invoice, { status: 201 });
};
