/**
 * Application-wide constants (UPPER_SNAKE_CASE by convention).
 *
 * Runtime configuration lives in environment variables and is surfaced via
 * `process.env.*` where needed — these constants are compile-time fixed.
 */

export const APP_NAME = 'IBetter' as const;
export const APP_LOCALE_DEFAULT = 'en-MY' as const;

/** IBetter system tier — Level 1 of the 1-3-2 analytics scheme. */
export const ANALYTICS_LEVEL_ONE = '11' as const;

/** LocalStorage / SessionStorage namespace prefix & suffix. */
export const STORAGE_PREFIX = '__ibi_' as const;
export const STORAGE_SUFFIX = '__' as const;

/** Draft auto-save debounce (milliseconds). */
export const DRAFT_AUTOSAVE_DEBOUNCE_MS = 600 as const;

/** API base path (relative — resolved against current origin on client). */
export const API_BASE_PATH = '/api' as const;

/** Default pagination page size. */
export const DEFAULT_PAGE_SIZE = 20 as const;

/** Maximum line items permitted on a single invoice (MVP safeguard). */
export const MAX_LINE_ITEMS = 50 as const;
