import type { NextRequest } from 'next/server';
import { z } from 'zod';

import { API_ERROR_CODES, fail } from '@/lib/api/response';
import { db } from '@/lib/db';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const querySchema = z.object({
  q: z.string().min(1).max(120),
  limit: z.coerce.number().int().min(1).max(20).optional().default(5),
});

/* -------------------------------------------------------------------------- */
/* GET /api/ai/client-suggest?q=...&limit=...                                 */
/* -------------------------------------------------------------------------- */

export const GET = async (request: NextRequest): Promise<Response> => {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));

  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join('; ');
    return fail(400, API_ERROR_CODES.VALIDATION, message);
  }

  const { q, limit } = parsed.data;
  const needle = q.toLowerCase();

  try {
    /* ----- Prisma path (fuzzy search via trigram or ILIKE) ----- */
    if (db.invoices) {
      // Using basic ILIKE search; Phase 7.2 can upgrade to pgvector
      const clients = await db.clients?.search(needle, limit);
      if (clients) {
        const suggestions = clients.map((client) => ({
          id: client.id,
          name: client.name,
          score: calculateScore(client.name, needle),
        }));
        return Response.json({ ok: true, data: suggestions }, { status: 200 });
      }
    }

    /* ----- Mock fallback: substring match across invoices ----- */
    const allInvoices = db.mock.invoices.list();
    const seen = new Map<string, { id: string; name: string }>();

    for (const invoice of allInvoices) {
      if (!seen.has(invoice.client.name)) {
        seen.set(invoice.client.name, {
          id: invoice.clientId,
          name: invoice.client.name,
        });
      }
    }

    const matches = Array.from(seen.values())
      .filter((client) => client.name.toLowerCase().includes(needle))
      .slice(0, limit)
      .map((client) => ({
        id: client.id,
        name: client.name,
        score: calculateScore(client.name, needle),
      }));

    return Response.json({ ok: true, data: matches }, { status: 200 });
  } catch (error) {
    logger.error('[api/ai/client-suggest] search failed', { error });
    return fail(500, API_ERROR_CODES.INTERNAL, 'Client search failed.');
  }
};

/** Simple relevance score: exact prefix match = 1, includes = 0.7, partial = 0.4. */
const calculateScore = (name: string, needle: string): number => {
  const lower = name.toLowerCase();
  if (lower === needle) return 1;
  if (lower.startsWith(needle)) return 0.9;
  if (lower.includes(needle)) return 0.7;
  return 0.4;
};
