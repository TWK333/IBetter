import type { NextRequest } from 'next/server';
import { generateObject } from 'ai';

import { API_ERROR_CODES, fail } from '@/lib/api/response';
import {
  openai,
  AI_OCR_MODEL,
  aiExtractedInvoiceSchema,
} from '@/lib/ai';
import { AI_OCR_MAX_BYTES, AI_OCR_ACCEPTED_TYPES } from '@/lib/ai/config';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SYSTEM_PROMPT = `You are an OCR and invoice data extraction assistant for a Malaysian invoicing application (IBetter).
You receive an image of an invoice (paper or digital). Extract all visible fields into structured data.

Key rules:
- Amounts must be strings with up to 4 decimal places (e.g. "1500.00")
- Dates must be ISO format YYYY-MM-DD
- SST rates in Malaysia are: 0 (exempt), 6 (standard goods), or 8 (service tax)
- Currency is always MYR
- If a field is not legible or not present, omit it
- Malaysian addresses typically include: street, city, postcode (5 digits), state
- Read line items carefully: description, quantity, unit price, discount, SST rate, total

Extract all visible invoice information from the image.`;

/* -------------------------------------------------------------------------- */
/* POST /api/ai/ocr                                                           */
/* -------------------------------------------------------------------------- */

export const POST = async (request: NextRequest): Promise<Response> => {
  if (!process.env.OPENAI_API_KEY) {
    return fail(
      503,
      API_ERROR_CODES.INTERNAL,
      'AI features are not configured. Set OPENAI_API_KEY to enable.',
    );
  }

  const contentType = request.headers.get('content-type') ?? '';

  let imageBase64: string;
  let mimeType: string;

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    if (!file) {
      return fail(400, API_ERROR_CODES.BAD_REQUEST, 'No image file provided in form data.');
    }
    if (!AI_OCR_ACCEPTED_TYPES.includes(file.type as (typeof AI_OCR_ACCEPTED_TYPES)[number])) {
      return fail(400, API_ERROR_CODES.VALIDATION, `Unsupported image type: ${file.type}`);
    }
    if (file.size > AI_OCR_MAX_BYTES) {
      return fail(400, API_ERROR_CODES.VALIDATION, 'Image must be under 4 MB.');
    }
    const buffer = await file.arrayBuffer();
    imageBase64 = Buffer.from(buffer).toString('base64');
    mimeType = file.type;
  } else if (contentType.includes('application/json')) {
    let body: { image?: string; mimeType?: string };
    try {
      body = (await request.json()) as { image?: string; mimeType?: string };
    } catch {
      return fail(400, API_ERROR_CODES.BAD_REQUEST, 'Request body must be valid JSON.');
    }
    if (!body.image) {
      return fail(400, API_ERROR_CODES.BAD_REQUEST, 'Missing "image" field (base64 string).');
    }
    imageBase64 = body.image;
    mimeType = body.mimeType ?? 'image/jpeg';
  } else {
    return fail(
      400,
      API_ERROR_CODES.BAD_REQUEST,
      'Content-Type must be multipart/form-data or application/json.',
    );
  }

  try {
    const { object } = await generateObject({
      model: openai(AI_OCR_MODEL),
      schema: aiExtractedInvoiceSchema,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              image: `data:${mimeType};base64,${imageBase64}`,
            },
            {
              type: 'text',
              text: 'Please extract all invoice data from this image.',
            },
          ],
        },
      ],
    });

    return Response.json({ ok: true, data: object }, { status: 200 });
  } catch (error) {
    logger.error('[api/ai/ocr] OCR extraction failed', { error });
    return fail(
      500,
      API_ERROR_CODES.INTERNAL,
      'OCR extraction failed. Ensure the image is clear and well-lit.',
    );
  }
};
