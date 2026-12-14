import type { Invoice, InvoiceStatus } from '@/types/invoice';

const VALID_STATUSES: readonly InvoiceStatus[] = ['draft', 'sent', 'paid', 'overdue', 'cancelled'];

export interface InvoiceListFilters {
  status: InvoiceStatus | 'all';
  search: string;
}

const toStringParam = (value: string | string[] | undefined): string => {
  if (Array.isArray(value)) return value[0] ?? '';
  return typeof value === 'string' ? value : '';
};

export const parseInvoiceListFilters = (
  params: Record<string, string | string[] | undefined>,
): InvoiceListFilters => {
  const rawStatus = toStringParam(params.status).toLowerCase();
  const status =
    rawStatus === 'all' || rawStatus === ''
      ? 'all'
      : (VALID_STATUSES as readonly string[]).includes(rawStatus)
        ? (rawStatus as InvoiceStatus)
        : 'all';
  const search = toStringParam(params.q).trim().slice(0, 120);
  return { status, search };
};

export const applyInvoiceListFilters = (
  invoices: readonly Invoice[],
  filters: InvoiceListFilters,
): Invoice[] => {
  const needle = filters.search.toLowerCase();
  return invoices.filter((invoice) => {
    if (filters.status !== 'all' && invoice.status !== filters.status) return false;
    if (needle) {
      const hay = [invoice.invoiceNo, invoice.client.name, invoice.company.name]
        .join(' | ')
        .toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
};
