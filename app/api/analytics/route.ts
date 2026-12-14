import { ok } from '@/lib/api/response';
import { computeAnalytics } from '@/lib/analytics-metrics';
import { fetchInvoices } from '@/lib/db/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = async (): Promise<Response> => {
  const { items } = await fetchInvoices();
  const analytics = computeAnalytics(items);
  return ok(analytics, {
    headers: { 'Cache-Control': 'private, max-age=60' },
  });
};
