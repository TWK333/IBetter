import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';

import { logger } from '@/lib/logger';
import type { ApiError, ApiResponse } from '@/types/api';

/* -------------------------------------------------------------------------- */
/* Standard codes                                                             */
/* -------------------------------------------------------------------------- */

export const API_ERROR_CODES = {
  VALIDATION: 'validation_failed',
  NOT_FOUND: 'not_found',
  CONFLICT: 'conflict',
  UNAUTHORIZED: 'unauthorized',
  INTERNAL: 'internal_error',
  NOT_IMPLEMENTED: 'not_implemented',
  BAD_REQUEST: 'bad_request',
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

/* -------------------------------------------------------------------------- */
/* Response builders                                                          */
/* -------------------------------------------------------------------------- */

export const ok = <T>(data: T, init?: ResponseInit): NextResponse<ApiResponse<T>> => {
  const body: ApiResponse<T> = { ok: true, data };
  return NextResponse.json(body, init);
};

export const fail = (
  status: number,
  code: ApiErrorCode | string,
  message: string,
  details?: Record<string, unknown>,
): NextResponse<ApiResponse<never>> => {
  const error: ApiError = { code, message, details };
  const body: ApiResponse<never> = { ok: false, error };
  return NextResponse.json(body, { status });
};

/** Convert a Zod validation error into the standard error response. */
export const failFromZod = (
  zodError: ZodError,
  context: string,
): NextResponse<ApiResponse<never>> => {
  const flattened = zodError.flatten((issue) => issue.message);
  logger.warn(`[api] validation failed for ${context}`, flattened);
  return fail(400, API_ERROR_CODES.VALIDATION, 'Request validation failed.', {
    fieldErrors: flattened.fieldErrors,
    formErrors: flattened.formErrors,
  });
};

/** Parse JSON body defensively without relying on try/catch. */
export const safeJson = async (request: Request): Promise<unknown | null> => {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return null;
  const text = await request.text();
  if (!text) return null;
  const trimmed = text.trim();
  if (trimmed[0] !== '{' && trimmed[0] !== '[') return null;
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return null;
  }
};
