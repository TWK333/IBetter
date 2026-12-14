import { ok } from '@/lib/api/response';
import { computeAgeingBuckets } from '@/lib/analytics-metrics';
import { fetchInvoices } from '@/lib/db/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = async (): Promise<Response> => {
  const { items } = await fetchInvoices();
  const ageing = computeAgeingBuckets(items);
  return ok(ageing, {
    headers: { 'Cache-Control': 'private, max-age=60' },
  });
};
