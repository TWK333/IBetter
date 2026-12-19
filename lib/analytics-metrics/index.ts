/**
 * Pure functions for computing business analytics metrics from invoice data.
 *
 * These are framework-free — they operate on the domain `Invoice[]` type and
 * return serialised metric shapes. No side effects, no DB access.
 */

import Decimal from 'decimal.js';
import { toIsoDate } from '@/lib/formatters/date';

import type { InvoiceSummary } from '@/types/invoice';

import type {
  AgeingBucket,
  AnalyticsData,
  DashboardSummary,
  MonthlyRevenue,
  TopClient,
} from './type';

/* -------------------------------------------------------------------------- */
/* Monthly revenue (last 12 months)                                            */
/* -------------------------------------------------------------------------- */

const isIssued = (invoice: InvoiceSummary) =>
  invoice.status !== 'draft' && invoice.status !== 'cancelled';
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const computeMonthlyRevenue = (
  invoices: readonly InvoiceSummary[],
  months = 12,
  now = new Date(),
): MonthlyRevenue[] => {
  const buckets = new Map<
    string,
    { issued: Decimal; paid: Decimal; issuedCount: number; paidCount: number }
  >();

  const today = new Date(toIsoDate(now) ?? now);
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    buckets.set(key, {
      issued: new Decimal(0),
      paid: new Decimal(0),
      issuedCount: 0,
      paidCount: 0,
    });
  }

  for (const inv of invoices) {
    if (!isIssued(inv)) continue;
    const issueMonth = inv.issueDate.slice(0, 7); // "YYYY-MM"
    const bucket = buckets.get(issueMonth);
    if (bucket) {
      bucket.issued = bucket.issued.plus(inv.totals.grandTotal);
      bucket.issuedCount += 1;
      if (inv.status === 'paid') {
        bucket.paid = bucket.paid.plus(inv.totals.grandTotal);
        bucket.paidCount += 1;
      }
    }
  }

  const result: MonthlyRevenue[] = [];
  for (const [key, val] of buckets) {
    const [year, monthStr] = key.split('-');
    const monthIndex = Number(monthStr) - 1;
    result.push({
      month: key,
      label: `${MONTH_LABELS[monthIndex]} '${year.slice(2)}`,
      issued: val.issued.toFixed(2),
      paid: val.paid.toFixed(2),
      issuedCount: val.issuedCount,
      paidCount: val.paidCount,
    });
  }

  return result;
};

/* -------------------------------------------------------------------------- */
/* AR Ageing buckets                                                           */
/* -------------------------------------------------------------------------- */

const AGEING_RANGES = [
  { label: '0–30', range: '0–30', min: 0, max: 30 },
  { label: '31–60', range: '31–60', min: 31, max: 60 },
  { label: '61–90', range: '61–90', min: 61, max: 90 },
  { label: '91+', range: '91+', min: 91, max: Infinity },
] as const;

export const computeAgeingBuckets = (
  invoices: readonly InvoiceSummary[],
  now = new Date(),
): AgeingBucket[] => {
  const nowMs = new Date(toIsoDate(now) ?? now).getTime();

  const buckets = AGEING_RANGES.map((r) => ({
    label: r.label,
    range: r.range,
    amount: new Decimal(0),
    count: 0,
    min: r.min,
    max: r.max,
  }));

  const overdue = invoices.filter((inv) => inv.status === 'sent' || inv.status === 'overdue');

  for (const inv of overdue) {
    const dueMs = new Date(inv.dueDate).getTime();
    const daysOverdue = Math.max(0, Math.floor((nowMs - dueMs) / (1000 * 60 * 60 * 24)));

    for (const bucket of buckets) {
      if (daysOverdue >= bucket.min && daysOverdue <= bucket.max) {
        bucket.amount = bucket.amount.plus(inv.totals.grandTotal);
        bucket.count += 1;
        break;
      }
    }
  }

  return buckets.map((b) => ({
    label: b.label,
    range: b.range,
    amount: b.amount.toFixed(2),
    count: b.count,
  }));
};

/* -------------------------------------------------------------------------- */
/* Top 10 clients by revenue                                                   */
/* -------------------------------------------------------------------------- */

export const computeTopClients = (invoices: readonly InvoiceSummary[], limit = 10): TopClient[] => {
  const map = new Map<string, { name: string; total: Decimal; count: number }>();

  for (const inv of invoices) {
    if (!isIssued(inv)) continue;
    const existing = map.get(inv.clientId);
    if (existing) {
      existing.total = existing.total.plus(inv.totals.grandTotal);
      existing.count += 1;
    } else {
      map.set(inv.clientId, {
        name: inv.client.name,
        total: new Decimal(inv.totals.grandTotal),
        count: 1,
      });
    }
  }

  return Array.from(map.entries())
    .map(([id, val]) => ({
      clientId: id,
      clientName: val.name,
      totalRevenue: val.total.toFixed(2),
      invoiceCount: val.count,
    }))
    .sort((a, b) => Number(b.totalRevenue) - Number(a.totalRevenue))
    .slice(0, limit);
};

/* -------------------------------------------------------------------------- */
/* Dashboard summary                                                           */
/* -------------------------------------------------------------------------- */

export const computeDashboardSummary = (invoices: readonly InvoiceSummary[]): DashboardSummary => {
  let totalRevenue = new Decimal(0);
  let totalPaid = new Decimal(0);
  let totalOutstanding = new Decimal(0);
  let count = 0;
  let paidCount = 0;
  let overdueCount = 0;

  for (const inv of invoices) {
    if (!isIssued(inv)) continue;
    count++;
    totalRevenue = totalRevenue.plus(inv.totals.grandTotal);

    if (inv.status === 'paid') {
      totalPaid = totalPaid.plus(inv.totals.grandTotal);
      paidCount += 1;
    }

    if (inv.status === 'sent' || inv.status === 'overdue') {
      totalOutstanding = totalOutstanding.plus(inv.totals.grandTotal);
    }

    if (inv.status === 'overdue') {
      overdueCount += 1;
    }
  }

  const avg = count > 0 ? totalRevenue.dividedBy(count) : new Decimal(0);

  return {
    totalRevenue: totalRevenue.toFixed(2),
    totalOutstanding: totalOutstanding.toFixed(2),
    totalPaid: totalPaid.toFixed(2),
    invoiceCount: count,
    paidCount,
    overdueCount,
    averageInvoiceValue: avg.toFixed(2),
  };
};

/* -------------------------------------------------------------------------- */
/* Composite                                                                   */
/* -------------------------------------------------------------------------- */

export const computeAnalytics = (invoices: readonly InvoiceSummary[]): AnalyticsData => ({
  summary: computeDashboardSummary(invoices),
  monthly: computeMonthlyRevenue(invoices),
  ageing: computeAgeingBuckets(invoices),
  topClients: computeTopClients(invoices),
});
