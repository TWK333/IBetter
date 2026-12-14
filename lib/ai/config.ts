/**
 * AI module configuration. Environment-driven — server-only.
 */

/** Model ID for text extraction (invoice parsing from freeform text). */
export const AI_EXTRACT_MODEL = 'gpt-4o-mini' as const;

/** Model ID for OCR (vision-based invoice reading from images). */
export const AI_OCR_MODEL = 'gpt-4o' as const;

/** Model ID for embeddings (client name similarity search). */
export const AI_EMBEDDING_MODEL = 'text-embedding-3-small' as const;

/** Maximum input text length (chars) for the extract endpoint. */
export const AI_EXTRACT_MAX_CHARS = 8000 as const;

/** Maximum image size in bytes (4 MB). */
export const AI_OCR_MAX_BYTES = 4 * 1024 * 1024;

/** Accepted image MIME types for OCR. */
export const AI_OCR_ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

/** SST rate suggestion confidence threshold. */
export const AI_SST_CONFIDENCE_THRESHOLD = 0.7 as const;
