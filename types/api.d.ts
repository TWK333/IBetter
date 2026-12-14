import type { Invoice, InvoiceDraft, InvoiceStatus } from './invoice';

export interface ApiError {
  readonly code: string;
  readonly message: string;
  readonly details?: Record<string, unknown>;
}

export type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: ApiError };

/* -------------------------------------------------------------------------- */
/* Invoices                                                                    */
/* -------------------------------------------------------------------------- */

export interface ListInvoicesQuery {
  page?: number;
  pageSize?: number;
  /** Cursor-based pagination (mutually exclusive with page). */
  cursor?: string;
  take?: number;
  status?: InvoiceStatus;
  search?: string;
  sort?: 'issueDate' | 'grandTotal' | 'invoiceNo';
  order?: 'asc' | 'desc';
}

export interface ListInvoicesResponse {
  items: Invoice[];
  total: number;
  page: number;
  pageSize: number;
  /** Cursor for the next page (cursor-based pagination). Null when no more. */
  nextCursor: string | null;
}

export interface CreateInvoicePayload {
  draft: InvoiceDraft;
}

export interface UpdateInvoicePayload {
  draft: InvoiceDraft;
}

export type ExportFormat = 'pdf' | 'word' | 'excel';

export interface ExportInvoiceQuery {
  format: ExportFormat;
}
