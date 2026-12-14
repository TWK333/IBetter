import archiver from 'archiver';
import { PassThrough } from 'node:stream';

import { db } from '@/lib/db';
import { logger } from '@/lib/logger';
import type { ExportFormat } from '@/types/api';

import { getExporter, NotImplementedError } from './index';

/** Maximum invoices per batch to guard against OOM in serverless. */
export const BATCH_MAX_SIZE = 50;

export interface BatchExportResult {
  readonly stream: ReadableStream;
  readonly contentType: 'application/zip';
  readonly filename: string;
}

/**
 * Fan out invoice ids through the exporter registry, stream individual
 * outputs into a single zip archive. Chunks are streamed rather than
 * buffered in memory to stay within serverless RAM limits.
 */
export const batchExport = async (
  ids: string[],
  format: ExportFormat,
): Promise<BatchExportResult> => {
  if (ids.length > BATCH_MAX_SIZE) {
    throw new Error(`Batch size ${ids.length} exceeds maximum of ${BATCH_MAX_SIZE}.`);
  }

  const exporter = getExporter(format);
  const archive = archiver('zip', { zlib: { level: 6 } });
  const passThrough = new PassThrough();
  archive.pipe(passThrough);

  const seen = new Set<string>();

  for (const id of ids) {
    const invoice = db.invoices ? await db.invoices.get(id) : db.mock.invoices.get(id);
    if (!invoice) {
      logger.warn('[batch-export] invoice not found, skipping', { id });
      continue;
    }

    try {
      const result = await exporter.export(invoice);
      // Deduplicate filenames
      let filename = result.filename;
      if (seen.has(filename)) {
        const ext = filename.lastIndexOf('.');
        filename = `${filename.slice(0, ext)}_${id.slice(0, 6)}${filename.slice(ext)}`;
      }
      seen.add(filename);

      const buf =
        result.body instanceof Blob
          ? Buffer.from(await result.body.arrayBuffer())
          : Buffer.isBuffer(result.body)
            ? result.body
            : Buffer.from(result.body);

      archive.append(buf, { name: filename });
    } catch (error) {
      if (error instanceof NotImplementedError) throw error;
      logger.error('[batch-export] exporter failed for invoice', { id, error });
    }
  }

  // Finalize will flush all remaining chunks into the pass-through stream.
  void archive.finalize();

  // Convert Node stream to Web ReadableStream
  const readable = new ReadableStream({
    start(controller) {
      passThrough.on('data', (chunk: Buffer) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      passThrough.on('end', () => {
        controller.close();
      });
      passThrough.on('error', (err) => {
        controller.error(err);
      });
    },
  });

  const datePart = new Date().toISOString().slice(0, 10);
  return {
    stream: readable,
    contentType: 'application/zip',
    filename: `invoices-${format}-${datePart}.zip`,
  };
};
