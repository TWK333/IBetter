import type {
  MonthlyRevenue,
  AgeingBucket,
  TopClient,
  DashboardSummary,
} from '@/lib/analytics-metrics/type';

export interface RevenueChartProps {
  data: MonthlyRevenue[];
  className?: string;
}

export interface AgeingChartProps {
  data: AgeingBucket[];
  className?: string;
}

export interface TopClientsProps {
  data: TopClient[];
  className?: string;
}

export interface SummaryCardsProps {
  data: DashboardSummary;
  className?: string;
}
