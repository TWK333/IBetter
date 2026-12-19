import Decimal from 'decimal.js';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/app';
import { db } from '@/lib/db';
import type { InvoiceStatus } from '@/types/invoice';

export async function fetchInvoices(status?: InvoiceStatus, search?: string, page?: number) {
  if (db.invoices) return db.invoices.summaries(status, search, page);
  const all = db.mock.invoices.list();
  const needle = search?.trim().toLowerCase();
  const items = all.filter(
    (inv) =>
      (!status || inv.status === status) &&
      (!needle ||
        [inv.invoiceNo, inv.client.name, inv.company.name, inv.notes].some((value) =>
          value?.toLowerCase().includes(needle),
        )),
  );
  return {
    items: page ? items.slice((page - 1) * DEFAULT_PAGE_SIZE, page * DEFAULT_PAGE_SIZE) : items,
    total: all.length,
    matches: items.length,
    value: page
      ? items.reduce((sum, item) => sum.plus(item.totals.grandTotal), new Decimal(0)).toFixed(2)
      : '0.00',
  };
}

export async function fetchInvoiceById(id: string) {
  return db.invoices ? db.invoices.get(id) : db.mock.invoices.get(id);
}
