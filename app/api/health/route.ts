import { db } from '@/lib/db';
import { ok } from '@/lib/api/response';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface HealthResponse {
  status: 'ok';
  version: string;
  dbMode: 'mock' | 'postgres';
  timestamp: string;
}

export const GET = (): Response => {
  const payload: HealthResponse = {
    status: 'ok',
    version: '0.1.0',
    dbMode: db.isMocked ? 'mock' : 'postgres',
    timestamp: new Date().toISOString(),
  };
  return ok(payload);
};
