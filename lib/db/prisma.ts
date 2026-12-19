import { PrismaClient } from '@prisma/client';

import { logger } from '@/lib/logger';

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

export const prisma = globalThis.__ibiPrisma ?? createPrismaClient();
if (process.env.NODE_ENV !== 'production' && prisma) globalThis.__ibiPrisma = prisma;
