import { PrismaClient } from '@prisma/client';

import { logger } from '@/lib/logger';

import { createClientRepository, type ClientRepository } from './clientRepository';
import { mockDb, type MockDb } from './mock';
import { createInvoiceRepository, type InvoiceRepository } from './repository';

/* -------------------------------------------------------------------------- */
/* Prisma singleton with mock fallback                                         */
/* -------------------------------------------------------------------------- */

declare global {
  // Re-use across hot reloads during dev to avoid connection leaks.
  // eslint-disable-next-line no-var, @typescript-eslint/naming-convention
  var __ibiPrisma: PrismaClient | undefined;
}

const isPrismaConfigured = (): boolean => {
  const url = process.env.DATABASE_URL;
  return typeof url === 'string' && url.trim().length > 0;
};

/**
 * In production, DATABASE_URL must be set — abort boot with a clear message.
 * In development, gracefully fall back to the in-memory mock.
 */
const createPrismaClient = (): PrismaClient | null => {
  if (!isPrismaConfigured()) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        '[db] FATAL: DATABASE_URL is not set in production. ' +
          'The application cannot start without a PostgreSQL connection. ' +
          'Set DATABASE_URL in your environment variables.',
      );
    }
    logger.info('[db] DATABASE_URL not set — falling back to in-memory mock.');
    return null;
  }
  return new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn'],
  });
};

/**
 * Mutable state — allows graceful fallback to mock if Prisma cannot connect.
 * In dev mode, a failed connection downgrades the app to mock silently.
 */
let prisma: PrismaClient | null =
  globalThis.__ibiPrisma ??
  (() => {
    const client = createPrismaClient();
    if (process.env.NODE_ENV !== 'production' && client) {
      globalThis.__ibiPrisma = client;
    }
    return client;
  })();

/** Track whether we already verified the connection (avoids repeated checks). */
let connectionVerified = false;

/**
 * Verify database connectivity. In dev, downgrades to mock on failure.
 * Called lazily on first query via the repository proxy.
 */
const verifyConnection = async (): Promise<boolean> => {
  if (connectionVerified) return prisma !== null;
  connectionVerified = true;

  if (!prisma) return false;

  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.info('[db] PostgreSQL connection verified.');
    return true;
  } catch (err) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        '[db] FATAL: Cannot reach PostgreSQL. Ensure the database is running. ' +
          String(err),
      );
    }
    logger.warn(
      '[db] Cannot reach PostgreSQL — falling back to in-memory mock. ' +
        'Start the database (e.g. docker compose up -d) to use Prisma.',
    );
    // Downgrade: clear prisma so subsequent access uses mock.
    prisma = null;
    globalThis.__ibiPrisma = undefined;
    return false;
  }
};

/* -------------------------------------------------------------------------- */
/* Repository singleton (with lazy connection check)                           */
/* -------------------------------------------------------------------------- */

const rawInvoiceRepo: InvoiceRepository | null = prisma
  ? createInvoiceRepository(prisma)
  : null;
const rawClientRepo: ClientRepository | null = prisma
  ? createClientRepository(prisma)
  : null;

/**
 * Wraps a repository with a connection guard. On first call, verifies the DB
 * is reachable. If not (dev only), returns null so callers fall back to mock.
 */
function createGuardedRepo<T extends object>(repo: T | null): T | null {
  if (!repo) return null;

  return new Proxy(repo, {
    get(target, prop, receiver) {
      const original = Reflect.get(target, prop, receiver);
      if (typeof original !== 'function') return original;

      return async (...args: unknown[]) => {
        const ok = await verifyConnection();
        if (!ok) {
          // Connection failed — signal caller to use mock.
          // We throw a specific error the db object can catch.
          throw new DbUnavailableError();
        }
        return (original as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
  }) as T;
}

/** Sentinel error indicating DB is unreachable (dev fallback). */
export class DbUnavailableError extends Error {
  constructor() {
    super('[db] Database unavailable');
    this.name = 'DbUnavailableError';
  }
}

const invoiceRepo = createGuardedRepo(rawInvoiceRepo);
const clientRepo = createGuardedRepo(rawClientRepo);

/* -------------------------------------------------------------------------- */
/* Unified DB access object                                                    */
/* -------------------------------------------------------------------------- */

export const db = {
  /** Raw PrismaClient — null if DATABASE_URL is absent or connection failed. */
  get prisma() {
    return prisma;
  },
  /** In-memory mock — available in all environments for seeding & tests. */
  mock: mockDb,
  /** Type-safe invoice repository — null in mock mode. */
  get invoices() {
    return prisma ? invoiceRepo : null;
  },
  /** Type-safe client repository — null in mock mode. */
  get clients() {
    return prisma ? clientRepo : null;
  },
  /** Whether the app is running on the in-memory mock instead of Postgres. */
  get isMocked() {
    return prisma === null;
  },
  /** Force re-check connection on next query (useful after docker compose up). */
  resetConnectionCheck() {
    connectionVerified = false;
  },
} as const;

export type Db = typeof db;
export type { MockDb, InvoiceRepository, ClientRepository };
