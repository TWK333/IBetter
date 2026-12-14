import { API_BASE_PATH } from '@/lib/constants/app';
import { logger } from '@/lib/logger';
import type {
  ApiResponse,
  CreateInvoicePayload,
  ExportFormat,
  ListInvoicesQuery,
  ListInvoicesResponse,
  UpdateInvoicePayload,
} from '@/types/api';
import type { Invoice } from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const buildUrl = (path: string, query?: Record<string, string | number | undefined>): string => {
  const base = `${API_BASE_PATH}${path}`;
  if (!query) return base;
  const searchParams = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    searchParams.set(key, String(value));
  });
  const qs = searchParams.toString();
  return qs ? `${base}?${qs}` : base;
};

const parseJson = async <T>(response: Response): Promise<ApiResponse<T>> => {
  if (!response.ok) {
    const fallback: ApiResponse<T> = {
      ok: false,
      error: {
        code: `http_${response.status}`,
        message: `Request failed with status ${response.status}.`,
      },
    };
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return fallback;
    }
    const body = (await response.json()) as Partial<ApiResponse<T>> | undefined;
    if (body && body.ok === false && body.error) return body as ApiResponse<T>;
    return fallback;
  }

  const body = (await response.json()) as ApiResponse<T>;
  return body;
};

const jsonHeaders: HeadersInit = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

/* -------------------------------------------------------------------------- */
/* Invoice service                                                            */
/* -------------------------------------------------------------------------- */

export const invoiceService = {
  async list(query: ListInvoicesQuery = {}): Promise<ApiResponse<ListInvoicesResponse>> {
    const response = await fetch(buildUrl('/invoices', query as Record<string, string | number | undefined>), {
      method: 'GET',
      headers: jsonHeaders,
      cache: 'no-store',
    });
    const parsed = await parseJson<ListInvoicesResponse>(response);
    if (!parsed.ok) {
      logger.error('invoiceService.list failed', parsed.error);
    }
    return parsed;
  },

  async get(id: string): Promise<ApiResponse<Invoice>> {
    const response = await fetch(buildUrl(`/invoices/${encodeURIComponent(id)}`), {
      method: 'GET',
      headers: jsonHeaders,
      cache: 'no-store',
    });
    const parsed = await parseJson<Invoice>(response);
    if (!parsed.ok) {
      logger.error('invoiceService.get failed', { id, error: parsed.error });
    }
    return parsed;
  },

  async create(payload: CreateInvoicePayload): Promise<ApiResponse<Invoice>> {
    const response = await fetch(buildUrl('/invoices'), {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
    });
    const parsed = await parseJson<Invoice>(response);
    if (!parsed.ok) {
      logger.error('invoiceService.create failed', parsed.error);
    }
    return parsed;
  },

  async update(id: string, payload: UpdateInvoicePayload): Promise<ApiResponse<Invoice>> {
    const response = await fetch(buildUrl(`/invoices/${encodeURIComponent(id)}`), {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
    });
    const parsed = await parseJson<Invoice>(response);
    if (!parsed.ok) {
      logger.error('invoiceService.update failed', { id, error: parsed.error });
    }
    return parsed;
  },

  async remove(id: string): Promise<ApiResponse<{ id: string }>> {
    const response = await fetch(buildUrl(`/invoices/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      headers: jsonHeaders,
    });
    const parsed = await parseJson<{ id: string }>(response);
    if (!parsed.ok) {
      logger.error('invoiceService.remove failed', { id, error: parsed.error });
    }
    return parsed;
  },

  /**
   * Export an invoice into the requested format. Returns a Blob for client-side
   * download, or an error response for callers to surface.
   */
  async export(
    id: string,
    format: ExportFormat,
  ): Promise<{ ok: true; blob: Blob; filename: string } | { ok: false; error: { code: string; message: string } }> {
    const response = await fetch(buildUrl(`/invoices/${encodeURIComponent(id)}/export`, { format }), {
      method: 'GET',
    });

    if (!response.ok) {
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const body = (await response.json()) as ApiResponse<never>;
        if (body.ok === false) {
          logger.error('invoiceService.export failed', { id, format, error: body.error });
          return { ok: false, error: body.error };
        }
      }
      logger.error('invoiceService.export failed with non-JSON body', {
        id,
        format,
        status: response.status,
      });
      return {
        ok: false,
        error: {
          code: `http_${response.status}`,
          message: `Export failed with status ${response.status}.`,
        },
      };
    }

    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') ?? '';
    const filename = extractFilename(disposition, id, format);
    return { ok: true, blob, filename };
  },
  /**
   * Batch-export multiple invoices into a single zip archive.
   */
  async batchExport(
    ids: string[],
    format: ExportFormat,
  ): Promise<{ ok: true; blob: Blob; filename: string } | { ok: false; error: { code: string; message: string } }> {
    const response = await fetch(buildUrl('/invoices/batch-export'), {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ ids, format }),
    });

    if (!response.ok) {
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const body = (await response.json()) as ApiResponse<never>;
        if (body.ok === false) {
          logger.error('invoiceService.batchExport failed', { ids, format, error: body.error });
          return { ok: false, error: body.error };
        }
      }
      return {
        ok: false,
        error: {
          code: `http_${response.status}`,
          message: `Batch export failed with status ${response.status}.`,
        },
      };
    }

    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') ?? '';
    const filename = extractFilename(disposition, 'batch', format).replace(/\.(docx|xlsx|pdf)$/, '.zip');
    return { ok: true, blob, filename };
  },
} as const;

/** Pull a download filename from the `Content-Disposition` header, with fallback. */
const extractFilename = (disposition: string, id: string, format: ExportFormat): string => {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  if (match && match[1]) {
    return decodeURIComponent(match[1]);
  }
  const extension = format === 'pdf' ? 'pdf' : format === 'word' ? 'docx' : 'xlsx';
  return `invoice-${id}.${extension}`;
};

/** Trigger a client-side download for a Blob obtained from `export()`. */
export const triggerBlobDownload = (blob: Blob, filename: string): void => {
  if (typeof window === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};
