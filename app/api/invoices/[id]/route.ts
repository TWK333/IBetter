import type { NextRequest } from 'next/server';

import { API_ERROR_CODES, fail, failFromZod, ok, safeJson } from '@/lib/api/response';
import { db } from '@/lib/db';
import { buildInvoiceFromDraft } from '@/lib/invoice/seedFromDraft';
import { logger } from '@/lib/logger';
import { updateInvoicePayloadSchema } from '@/lib/validators/invoice';
import type { Invoice } from '@/types/invoice';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: { id: string };
}

/**
 * Load a single invoice from Prisma (preferred) or mock.
 */
const loadInvoice = async (id: string): Promise<Invoice | null> => {
  if (db.invoices) {
    return db.invoices.get(id);
  }
  return db.mock.invoices.get(id);
};

/* -------------------------------------------------------------------------- */
/* GET /api/invoices/[id]                                                     */
/* -------------------------------------------------------------------------- */

export const GET = async (_request: NextRequest, { params }: RouteContext): Promise<Response> => {
  const invoice = await loadInvoice(params.id);
  if (!invoice) {
    return fail(404, API_ERROR_CODES.NOT_FOUND, `Invoice "${params.id}" was not found.`);
  }
  return ok(invoice);
};

/* -------------------------------------------------------------------------- */
/* PUT /api/invoices/[id]                                                     */
/* -------------------------------------------------------------------------- */

export const PUT = async (request: NextRequest, { params }: RouteContext): Promise<Response> => {
  const existing = await loadInvoice(params.id);
  if (!existing) {
    return fail(404, API_ERROR_CODES.NOT_FOUND, `Invoice "${params.id}" was not found.`);
  }

  const body = await safeJson(request);
  if (!body) {
    return fail(
      400,
      API_ERROR_CODES.BAD_REQUEST,
      'Request body must be valid JSON with Content-Type: application/json.',
    );
  }

  const parsed = updateInvoicePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return failFromZod(parsed.error, `PUT /api/invoices/${params.id}`);
  }

  const mergedDraft = { ...existing, ...parsed.data.draft };
  const updated = buildInvoiceFromDraft(mergedDraft, {
    existing: {
      id: existing.id,
      createdAt: existing.createdAt,
      invoiceNo: existing.invoiceNo,
    },
    fallbackCompany: existing.company,
    fallbackClient: existing.client,
  });

  /* ----- Prisma path ----- */
  if (db.invoices) {
    try {
      const result = await db.invoices.update(updated);
      return ok(result);
    } catch (error) {
      logger.error('[api/invoices] Prisma update failed', { id: params.id, error });
      return fail(500, API_ERROR_CODES.INTERNAL, 'Failed to update the invoice.');
    }
  }

  /* ----- Mock fallback ----- */
  db.mock.invoices.upsert(updated);
  return ok(updated);
};

/* -------------------------------------------------------------------------- */
/* DELETE /api/invoices/[id]                                                  */
/* -------------------------------------------------------------------------- */

export const DELETE = async (
  _request: NextRequest,
  { params }: RouteContext,
): Promise<Response> => {
  /* ----- Prisma path ----- */
  if (db.invoices) {
    const removed = await db.invoices.remove(params.id);
    if (!removed) {
      return fail(404, API_ERROR_CODES.NOT_FOUND, `Invoice "${params.id}" was not found.`);
    }
    return ok({ id: params.id });
  }

  /* ----- Mock fallback ----- */
  const removed = db.mock.invoices.remove(params.id);
  if (!removed) {
    return fail(404, API_ERROR_CODES.NOT_FOUND, `Invoice "${params.id}" was not found.`);
  }
  return ok({ id: params.id });
};
