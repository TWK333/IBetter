'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { cn } from '@/lib/cn';

import { CHART_COLORS, CHART_HEIGHT } from './_config';
import type { AgeingChartProps } from './type';

const BUCKET_COLORS = [
  CHART_COLORS.paid,
  CHART_COLORS.pending,
  CHART_COLORS.overdue,
  '#991b1b', // deep red for 90+
] as const;

const AgeingChart = ({ data, className }: AgeingChartProps): JSX.Element => {
  const chartData = data.map((item) => ({
    ...item,
    amount: Number(item.amount),
  }));

  return (
    <article
      className={cn(
        'ibi-card ibi-ageing-chart rounded-2xl border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:rounded-3xl sm:p-7',
        className,
      )}
    >
      <header className="mb-5">
        <p className="text-eyebrow uppercase text-ibi-ink-muted">Receivables</p>
        <h3 className="mt-2 font-serif text-xl font-semibold text-ibi-ink-black sm:text-2xl">
          Days past due
        </h3>
      </header>
      <div style={{ width: '100%', height: CHART_HEIGHT }}>
        <ResponsiveContainer initialDimension={{ width: 320, height: CHART_HEIGHT }}>
          <BarChart data={chartData} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.line} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number): string =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
              }
            />
            <Tooltip
              cursor={{ fill: 'var(--ibi-color-bg-soft)' }}
              itemStyle={{ color: 'var(--ibi-color-ink-black)' }}
              contentStyle={{
                background: '#fff',
                borderRadius: 12,
                border: `1px solid ${CHART_COLORS.line}`,
                fontSize: 12,
              }}
              formatter={(value): string =>
                `RM ${Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`
              }
            />
            <Bar dataKey="amount" name="Outstanding" radius={[6, 6, 0, 0]}>
              {chartData.map((_, index) => (
                <Cell key={index} fill={BUCKET_COLORS[index] ?? CHART_COLORS.muted} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Bucket legend */}
      <div className="mt-4 flex flex-wrap gap-4">
        {data.map((bucket, index) => (
          <div key={bucket.label} className="flex items-center gap-2 text-xs text-ibi-ink-muted">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: BUCKET_COLORS[index] ?? CHART_COLORS.muted }}
            />
            <span>{bucket.range} days</span>
            <span className="ibi-tabular font-semibold text-ibi-ink-black">{bucket.count}</span>
          </div>
        ))}
      </div>
    </article>
  );
};

export default AgeingChart;
