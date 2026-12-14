import { cn } from '@/lib/cn';
import { formatMyr } from '@/lib/formatters/currency';

import type { SummaryCardsProps } from './type';

const STATS = [
  { key: 'totalRevenue', label: 'Total revenue', accent: true },
  { key: 'totalPaid', label: 'Paid', accent: false },
  { key: 'totalOutstanding', label: 'Outstanding', accent: false },
  { key: 'averageInvoiceValue', label: 'Avg. invoice', accent: false },
] as const;

const COUNTERS = [
  { key: 'invoiceCount', label: 'Invoices' },
  { key: 'paidCount', label: 'Paid' },
  { key: 'overdueCount', label: 'Overdue' },
] as const;

const SummaryCards = ({ data, className }: SummaryCardsProps): JSX.Element => {
  return (
    <div className={cn('ibi-summary-cards grid gap-4 sm:grid-cols-2 lg:grid-cols-4', className)}>
      {STATS.map(({ key, label, accent }) => (
        <article
          key={key}
          className="rounded-[20px] border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:rounded-3xl sm:p-6"
        >
          <p className="text-eyebrow uppercase text-ibi-ink-muted">{label}</p>
          <p className={cn('ibi-tabular mt-3 font-serif text-2xl font-semibold sm:text-3xl', accent && 'ibi-text-gradient')}>
            {formatMyr(data[key])}
          </p>
        </article>
      ))}

      {/* Counts row */}
      <div className="col-span-full grid grid-cols-3 gap-4">
        {COUNTERS.map(({ key, label }) => (
          <article
            key={key}
            className="rounded-[20px] border border-ibi-line bg-ibi-bg-white p-5 text-center shadow-ibi-card sm:rounded-3xl sm:p-6"
          >
            <p className="ibi-tabular font-serif text-3xl font-semibold text-ibi-ink-black">
              {data[key]}
            </p>
            <p className="mt-1 text-eyebrow uppercase text-ibi-ink-muted">{label}</p>
          </article>
        ))}
      </div>
    </div>
  );
};

export default SummaryCards;
