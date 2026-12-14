import type { NextRequest } from 'next/server';
import { generateObject } from 'ai';
import { z } from 'zod';

import { API_ERROR_CODES, fail } from '@/lib/api/response';
import { openai, AI_EXTRACT_MODEL } from '@/lib/ai';
import { sstSuggestionRequestSchema } from '@/lib/ai/schema';
import { AI_SST_CONFIDENCE_THRESHOLD } from '@/lib/ai/config';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const sstResponseSchema = z.object({
  suggestedRate: z.number(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
});

const SYSTEM_PROMPT = `You are a Malaysian tax classification assistant. Given a line item description, suggest the appropriate SST (Sales and Service Tax) rate.

Available rates:
- 0: Exempt from SST (basic necessities, exported goods, essential services)
- 6: Standard sales tax rate (manufactured goods, imported goods)
- 8: Service tax rate (professional services, digital services, food & beverage, hospitality)

Rules:
- If the item is clearly a professional service (design, consulting, development, etc.) → 8%
- If the item is a physical product or manufactured good → 6%
- If it's an exempt category (medical, education, agricultural produce, exported services) → 0%
- Return a confidence score between 0 and 1
- Provide brief reasoning in 1-2 sentences

Respond with the suggested rate, confidence, and reasoning.`;

/* -------------------------------------------------------------------------- */
/* POST /api/ai/sst-suggestion                                                */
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

  const parsed = sstSuggestionRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join('; ');
    return fail(400, API_ERROR_CODES.VALIDATION, message);
  }

  try {
    const { object } = await generateObject({
      model: openai(AI_EXTRACT_MODEL),
      schema: sstResponseSchema,
      system: SYSTEM_PROMPT,
      prompt: `Line item description: "${parsed.data.description}"`,
    });

    // Only return suggestion if confidence meets threshold
    const data = {
      suggestedRate: object.confidence >= AI_SST_CONFIDENCE_THRESHOLD ? object.suggestedRate : null,
      confidence: object.confidence,
      reasoning: object.reasoning,
    };

    return Response.json({ ok: true, data }, { status: 200 });
  } catch (error) {
    logger.error('[api/ai/sst-suggestion] SST suggestion failed', { error });
    return fail(
      500,
      API_ERROR_CODES.INTERNAL,
      'SST suggestion failed. Apply the rate manually.',
    );
  }
};
