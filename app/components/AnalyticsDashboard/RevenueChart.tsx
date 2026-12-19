'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { cn } from '@/lib/cn';

import { CHART_COLORS, CHART_HEIGHT } from './_config';
import type { RevenueChartProps } from './type';

const RevenueChart = ({ data, className }: RevenueChartProps): JSX.Element => {
  const chartData = data.map((item) => ({
    ...item,
    issued: Number(item.issued),
    paid: Number(item.paid),
  }));

  return (
    <article
      className={cn(
        'ibi-card ibi-revenue-chart rounded-2xl border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:rounded-3xl sm:p-7',
        className,
      )}
    >
      <header className="mb-5">
        <p className="text-eyebrow uppercase text-ibi-ink-muted">Revenue</p>
        <h3 className="mt-2 font-serif text-xl font-semibold text-ibi-ink-black sm:text-2xl">
          Last 12 months
        </h3>
      </header>
      <div style={{ width: '100%', height: CHART_HEIGHT }}>
        <ResponsiveContainer initialDimension={{ width: 320, height: CHART_HEIGHT }}>
          <BarChart data={chartData} barCategoryGap="20%">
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
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
            <Bar dataKey="issued" name="Issued" fill={CHART_COLORS.issued} radius={[4, 4, 0, 0]} />
            <Bar dataKey="paid" name="Paid" fill={CHART_COLORS.paid} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
};

export default RevenueChart;
