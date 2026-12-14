import type { NextRequest } from 'next/server';
import { z } from 'zod';

import { API_ERROR_CODES, fail } from '@/lib/api/response';
import { NotImplementedError } from '@/lib/exporters';
import { BATCH_MAX_SIZE, batchExport } from '@/lib/exporters/batch';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const batchExportSchema = z.object({
  ids: z
    .array(z.string().min(1))
    .min(1, 'At least one invoice id is required.')
    .max(BATCH_MAX_SIZE, `Maximum ${BATCH_MAX_SIZE} invoices per batch.`),
  format: z.enum(['pdf', 'word', 'excel']),
});

export const POST = async (request: NextRequest): Promise<Response> => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, API_ERROR_CODES.BAD_REQUEST, 'Request body must be valid JSON.');
  }

  const parsed = batchExportSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join('; ');
    return fail(400, API_ERROR_CODES.BAD_REQUEST, message);
  }

  try {
    const result = await batchExport(parsed.data.ids, parsed.data.format);

    const encodedFilename = encodeURIComponent(result.filename);
    return new Response(result.stream, {
      status: 200,
      headers: {
        'Content-Type': result.contentType,
        'Content-Disposition': `attachment; filename="${result.filename}"; filename*=UTF-8''${encodedFilename}`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    if (error instanceof NotImplementedError) {
      return fail(
        501,
        API_ERROR_CODES.NOT_IMPLEMENTED,
        `Export format "${parsed.data.format}" is not available yet.`,
      );
    }
    logger.error('[api/batch-export] unexpected error', { error });
    return fail(500, API_ERROR_CODES.INTERNAL, 'Batch export failed unexpectedly.');
  }
};
