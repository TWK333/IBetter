import { ok } from '@/lib/api/response';
import { computeMonthlyRevenue } from '@/lib/analytics-metrics';
import { fetchInvoices } from '@/lib/db/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = async (): Promise<Response> => {
  const { items } = await fetchInvoices();
  const monthly = computeMonthlyRevenue(items);
  return ok(monthly, {
    headers: { 'Cache-Control': 'private, max-age=60' },
  });
};
