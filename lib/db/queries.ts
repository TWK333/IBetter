/**
 * Server-side data-fetching utilities for pages (Server Components).
 *
 * Encapsulates the Prisma ↔ mock branching so page-level code stays clean.
 * These functions are safe to call from RSC — they never touch client-only APIs.
 */

import { db, DbUnavailableError } from '@/lib/db';
import type { Invoice, InvoiceStatus } from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* List all invoices (with optional filter)                                    */
/* -------------------------------------------------------------------------- */

interface FetchInvoicesOptions {
  status?: InvoiceStatus;
  search?: string;
  sort?: 'issueDate' | 'grandTotal' | 'invoiceNo';
  order?: 'asc' | 'desc';
  /** 0 = no limit (return all). Used by pages that need the full list. */
  limit?: number;
}

export const fetchInvoices = async (
  options: FetchInvoicesOptions = {},
): Promise<{ items: Invoice[]; total: number }> => {
  const { status, search, sort = 'issueDate', order = 'desc', limit = 0 } = options;

  /* ----- Prisma path (with fallback on connection failure) ----- */
  if (db.invoices) {
    try {
      const result = await db.invoices.list({
        pagination: { page: 1, pageSize: limit > 0 ? limit : 1000 },
        status,
        search,
        sort,
        order,
      });
      return { items: result.items, total: result.total };
    } catch (err) {
      if (err instanceof DbUnavailableError) {
        // Connection failed — fall through to mock below.
      } else {
        throw err;
      }
    }
  }

  /* ----- Mock fallback ----- */
  let items = db.mock.invoices.list();

  if (status) {
    items = items.filter((inv) => inv.status === status);
  }

  if (search) {
    const needle = search.toLowerCase();
    items = items.filter((inv) => {
      const hay = [inv.invoiceNo, inv.client.name, inv.company.name, inv.notes ?? '']
        .join(' | ')
        .toLowerCase();
      return hay.includes(needle);
    });
  }

  items = [...items].sort((a, b) => {
    const dir = order === 'asc' ? 1 : -1;
    switch (sort) {
      case 'grandTotal':
        return dir * (Number(a.totals.grandTotal) - Number(b.totals.grandTotal));
      case 'invoiceNo':
        return dir * a.invoiceNo.localeCompare(b.invoiceNo);
      default:
        return dir * a.issueDate.localeCompare(b.issueDate);
    }
  });

  const total = items.length;
  if (limit > 0) items = items.slice(0, limit);

  return { items, total };
};

/* -------------------------------------------------------------------------- */
/* Get single invoice                                                          */
/* -------------------------------------------------------------------------- */

export const fetchInvoiceById = async (id: string): Promise<Invoice | null> => {
  if (db.invoices) {
    try {
      return await db.invoices.get(id);
    } catch (err) {
      if (err instanceof DbUnavailableError) {
        // Connection failed — fall through to mock.
      } else {
        throw err;
      }
    }
  }
  return db.mock.invoices.get(id);
};
