import { renderToBuffer } from '@react-pdf/renderer';
import { createElement } from 'react';

import { logger } from '@/lib/logger';
import type { Invoice } from '@/types/invoice';

import InvoiceDocument from './pdf/InvoiceDocument';
import type { ExportResult, InvoiceExporter } from './index';

export class PdfInvoiceExporter implements InvoiceExporter {
  readonly format = 'pdf' as const;

  async export(invoice: Invoice): Promise<ExportResult> {
    const element = createElement(InvoiceDocument, { invoice });
    // `renderToBuffer` is the server-side API — `@react-pdf/renderer` resolves
    // the node build automatically when imported from a Node runtime.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = (await renderToBuffer(element as any)) as Buffer;
    logger.info('[pdf-exporter] rendered PDF', {
      invoiceNo: invoice.invoiceNo,
      byteLength: buffer.byteLength,
    });
    return {
      body: buffer,
      contentType: 'application/pdf',
      filename: `${invoice.invoiceNo}.pdf`,
    };
  }
}
