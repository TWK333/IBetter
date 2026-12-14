import type { ExportFormat } from '@/types/api';
import type { Invoice } from '@/types/invoice';

import { ExcelInvoiceExporter } from './excelExporter';
import { PdfInvoiceExporter } from './pdfExporter';
import { WordInvoiceExporter } from './wordExporter';

/* -------------------------------------------------------------------------- */
/* Strategy interface                                                          */
/* -------------------------------------------------------------------------- */

export interface ExportResult {
  /** Binary payload ready to stream / save. */
  readonly body: Buffer | Uint8Array | Blob;
  /** IANA media type for the response. */
  readonly contentType: string;
  /** Suggested file name (no path). */
  readonly filename: string;
}

export interface InvoiceExporter {
  readonly format: ExportFormat;
  export(invoice: Invoice): Promise<ExportResult>;
}

export class NotImplementedError extends Error {
  readonly code = 'not_implemented' as const;
  constructor(format: ExportFormat) {
    super(`Export format "${format}" is not implemented yet (scheduled for Phase 2).`);
    this.name = 'NotImplementedError';
  }
}

/* -------------------------------------------------------------------------- */
/* Registry                                                                    */
/* -------------------------------------------------------------------------- */

type ExporterRegistry = Readonly<Record<ExportFormat, InvoiceExporter>>;

const registry: ExporterRegistry = {
  pdf: new PdfInvoiceExporter(),
  word: new WordInvoiceExporter(),
  excel: new ExcelInvoiceExporter(),
};

export const getExporter = (format: ExportFormat): InvoiceExporter => {
  const exporter = registry[format];
  if (!exporter) {
    throw new Error(`Unknown export format: ${String(format)}`);
  }
  return exporter;
};
