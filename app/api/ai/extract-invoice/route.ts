import type { NextRequest } from 'next/server';
import { generateObject } from 'ai';

import { API_ERROR_CODES, fail } from '@/lib/api/response';
import {
  openai,
  AI_EXTRACT_MODEL,
  aiExtractedInvoiceSchema,
  extractInvoiceRequestSchema,
} from '@/lib/ai';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SYSTEM_PROMPT = `You are an invoice data extraction assistant for a Malaysian invoicing application (IBetter).
Given freeform text (email, WhatsApp message, brief, conversation), extract as many invoice fields as possible.

Key rules:
- Amounts must be strings with up to 4 decimal places (e.g. "1500.00")
- Dates must be ISO format YYYY-MM-DD
- SST rates in Malaysia are: 0 (exempt), 6 (standard goods), or 8 (service tax)
- Currency is always MYR
- If a field cannot be determined from the text, omit it entirely
- For line items, extract description, quantity, unit price when mentioned
- Malaysian addresses typically include: street, city, postcode (5 digits), state
- SSM format: either 6-digit + hyphen + letter (e.g. 123456-X) or 12-digit new format
- TIN format: starts with C, IG, EI, PT, TA, TN, TR, or CS followed by digits

Extract all available invoice information from the provided text.`;

/* -------------------------------------------------------------------------- */
/* POST /api/ai/extract-invoice                                               */
/* -------------------------------------------------------------------------- */

export const POST = async (request: NextRequest): Promise<Response> => {
  if (!process.env.OPENAI_API_KEY) {
    return fail(
      503,
      API_ERROR_CODES.INTERNAL,
      'AI features are not configured. Set OPENAI_API_KEY to enable.',
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, API_ERROR_CODES.BAD_REQUEST, 'Request body must be valid JSON.');
  }

  const parsed = extractInvoiceRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join('; ');
    return fail(400, API_ERROR_CODES.VALIDATION, message);
  }

  try {
    const { object } = await generateObject({
      model: openai(AI_EXTRACT_MODEL),
      schema: aiExtractedInvoiceSchema,
      system: SYSTEM_PROMPT,
      prompt: parsed.data.text,
    });

    return Response.json({ ok: true, data: object }, { status: 200 });
  } catch (error) {
    logger.error('[api/ai/extract-invoice] AI extraction failed', { error });
    return fail(
      500,
      API_ERROR_CODES.INTERNAL,
      'AI extraction failed. Please try again or enter details manually.',
    );
  }
};
