import type { NextRequest } from 'next/server';

import { API_ERROR_CODES, fail, failFromZod } from '@/lib/api/response';
import { db } from '@/lib/db';
import { NotImplementedError, getExporter } from '@/lib/exporters';
import { logger } from '@/lib/logger';
import { exportInvoiceQuerySchema } from '@/lib/validators/invoice';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: { id: string };
}

export const GET = async (request: NextRequest, { params }: RouteContext): Promise<Response> => {
  /* ----- Load invoice from Prisma or mock ----- */
  const invoice = db.invoices ? await db.invoices.get(params.id) : db.mock.invoices.get(params.id);

  if (!invoice) {
    return fail(404, API_ERROR_CODES.NOT_FOUND, `Invoice "${params.id}" was not found.`);
  }

  const { searchParams } = new URL(request.url);
  const parsed = exportInvoiceQuerySchema.safeParse({ format: searchParams.get('format') });
  if (!parsed.success) {
    return failFromZod(parsed.error, `GET /api/invoices/${params.id}/export`);
  }

  const exporter = getExporter(parsed.data.format);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let result: Awaited<ReturnType<typeof exporter.export>> | undefined;
  const runExport = exporter.export(invoice).then(
    (value) => {
      result = value;
    },
    (error: unknown) => {
      if (error instanceof NotImplementedError) {
        return 'not_implemented' as const;
      }
      logger.error('[api/export] exporter threw', { format: parsed.data.format, error });
      return 'internal' as const;
    },
  );

  const outcome = await runExport;
  if (outcome === 'not_implemented') {
    return fail(
      501,
      API_ERROR_CODES.NOT_IMPLEMENTED,
      `Export format "${parsed.data.format}" is not available yet.`,
    );
  }
  if (outcome === 'internal' || !result) {
    return fail(
      500,
      API_ERROR_CODES.INTERNAL,
      'The exporter failed unexpectedly. The incident has been logged.',
    );
  }

  const encodedFilename = encodeURIComponent(result.filename);
  const headers = new Headers({
    'Content-Type': result.contentType,
    'Content-Disposition': `attachment; filename="${result.filename}"; filename*=UTF-8''${encodedFilename}`,
    'Cache-Control': 'private, no-store',
  });

  const body =
    result.body instanceof Blob
      ? result.body
      : result.body instanceof Uint8Array || Buffer.isBuffer(result.body)
        ? new Blob([result.body as Uint8Array], { type: result.contentType })
        : new Blob([result.body], { type: result.contentType });

  return new Response(body, { status: 200, headers });
};
