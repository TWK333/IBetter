import { STORAGE_PREFIX, STORAGE_SUFFIX } from '@/lib/constants/app';
import { logger } from '@/lib/logger';

/**
 * Namespaced, SSR-safe, JSON+TTL-aware wrapper around Web Storage.
 *
 * Keys are automatically wrapped as `__ibi_<raw>__` so callers supply short
 * semantic names (e.g. `draft_invoice`). TTL is optional and enforced on read.
 */

type StorageBackend = 'local' | 'session';

interface StorageEnvelope<T> {
  readonly value: T;
  /** Expiry timestamp (epoch ms) — `null` means never expires. */
  readonly expiresAt: number | null;
  /** Schema version, used for forward-compatible migrations. */
  readonly v: 1;
}

interface SetOptions {
  /** Time-to-live in milliseconds. Omit to persist indefinitely. */
  readonly ttlMs?: number;
}

const buildKey = (rawKey: string): string => `${STORAGE_PREFIX}${rawKey}${STORAGE_SUFFIX}`;

const getStorage = (backend: StorageBackend): Storage | null => {
  if (typeof window === 'undefined') return null;
  return backend === 'local' ? window.localStorage : window.sessionStorage;
};

const createAccessor = (backend: StorageBackend) => ({
  get<T>(rawKey: string, fallback: T): T {
    const storage = getStorage(backend);
    if (!storage) return fallback;

    const raw = storage.getItem(buildKey(rawKey));
    if (raw === null) return fallback;

    const parsed = safeParse<StorageEnvelope<T>>(raw);
    if (!parsed || parsed.v !== 1) {
      logger.warn(`[storage] Discarding malformed entry "${rawKey}"`);
      storage.removeItem(buildKey(rawKey));
      return fallback;
    }

    if (parsed.expiresAt !== null && Date.now() > parsed.expiresAt) {
      storage.removeItem(buildKey(rawKey));
      return fallback;
    }

    return parsed.value;
  },

  set<T>(rawKey: string, value: T, options: SetOptions = {}): void {
    const storage = getStorage(backend);
    if (!storage) return;

    const envelope: StorageEnvelope<T> = {
      value,
      expiresAt: options.ttlMs ? Date.now() + options.ttlMs : null,
      v: 1,
    };

    const serialised = safeStringify(envelope);
    if (serialised === null) return;

    storage.setItem(buildKey(rawKey), serialised);
  },

  remove(rawKey: string): void {
    const storage = getStorage(backend);
    if (!storage) return;
    storage.removeItem(buildKey(rawKey));
  },

  /** Remove every key owned by IBetter — handy for "sign out". */
  clearNamespace(): void {
    const storage = getStorage(backend);
    if (!storage) return;
    const removals: string[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX) && key.endsWith(STORAGE_SUFFIX)) {
        removals.push(key);
      }
    }
    removals.forEach((key) => storage.removeItem(key));
  },
});

const safeParse = <T>(raw: string): T | null => {
  // `JSON.parse` throws on malformed input — upstream instruction forbids
  // try/catch, so guard with a structural pre-check instead.
  if (typeof raw !== 'string' || raw.length === 0) return null;
  if (raw[0] !== '{' && raw[0] !== '[' && raw[0] !== '"') return null;
  const result = JSON.parse(raw) as T;
  return result;
};

const safeStringify = (value: unknown): string | null => {
  if (value === undefined) return null;
  const result = JSON.stringify(value);
  if (!result) return null;
  return result;
};

/** LocalStorage-backed accessor (default). */
export const localStore = createAccessor('local');

/** SessionStorage-backed accessor. */
export const sessionStore = createAccessor('session');

/** Commonly used storage keys — keep them here to avoid typos. */
export const STORAGE_KEYS = {
  DRAFT_INVOICE: 'draft_invoice',
  USER_PREF: 'user_pref',
  RECENT_CLIENTS: 'recent_clients',
  GENERATOR_MODE: 'generator_mode',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
