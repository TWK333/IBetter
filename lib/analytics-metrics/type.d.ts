/**
 * Analytics metric types — shared between API routes and UI components.
 *
 * NOTE: This is `lib/analytics-metrics/`, NOT `lib/analytics/`.
 * The latter is page-view tracking; this module computes business metrics.
 */

export interface MonthlyRevenue {
  /** YYYY-MM */
  month: string;
  /** Display label, e.g. "Apr '26" */
  label: string;
  /** Total issued grand total (string decimal). */
  issued: string;
  /** Total paid grand total. */
  paid: string;
  /** Count of invoices issued. */
  issuedCount: number;
  /** Count of invoices paid. */
  paidCount: number;
}

export interface AgeingBucket {
  /** Bucket label. */
  label: string;
  /** Days range for display. */
  range: string;
  /** Total overdue amount in this bucket. */
  amount: string;
  /** Count of overdue invoices. */
  count: number;
}

export interface TopClient {
  clientId: string;
  clientName: string;
  totalRevenue: string;
  invoiceCount: number;
}

export interface DashboardSummary {
  totalRevenue: string;
  totalOutstanding: string;
  totalPaid: string;
  invoiceCount: number;
  paidCount: number;
  overdueCount: number;
  averageInvoiceValue: string;
}

export interface AnalyticsData {
  summary: DashboardSummary;
  monthly: MonthlyRevenue[];
  ageing: AgeingBucket[];
  topClients: TopClient[];
}
