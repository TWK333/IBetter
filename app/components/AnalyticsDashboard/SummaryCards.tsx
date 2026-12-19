import { formatMyr } from '@/lib/formatters/currency';
import type { SummaryCardsProps } from './type';

export default function SummaryCards({ data }: SummaryCardsProps) {
  const cards = [
    ['Total invoiced', data.totalRevenue, data.invoiceCount, 'issued'],
    ['Paid', data.totalPaid, data.paidCount, 'paid'],
    ['Outstanding', data.totalOutstanding, data.invoiceCount - data.paidCount, 'unpaid'],
    ['Average invoice', data.averageInvoiceValue, data.invoiceCount, 'issued'],
  ] as const;
  return (
    <dl className="grid overflow-hidden rounded-2xl border border-ibi-line bg-white shadow-ibi-card sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([label, value, count, detail], i) => (
        <div
          key={label}
          className={
            i === 0
              ? 'bg-ibi-primary-deep p-5 text-white sm:p-6'
              : 'grid grid-cols-[1fr_auto] items-center border-ibi-line px-5 py-3 max-sm:border-t sm:block sm:border-l sm:p-6'
          }
        >
          <dt className="text-sm font-medium">{label}</dt>
          <dd className="ibi-tabular break-words font-serif text-lg font-extrabold tracking-[-.035em] sm:mt-2 sm:text-[clamp(22px,2vw,30px)]">
            {formatMyr(value)}
          </dd>
          <dd className="mt-1 flex items-center gap-2 text-xs sm:mt-3 sm:text-sm">
            {i === 3
              ? 'Per issued invoice'
              : `${count} ${count === 1 ? 'invoice' : 'invoices'} ${detail}`}
            {i === 2 && data.overdueCount > 0 && (
              <span className="text-ibi-func-overdue">· {data.overdueCount} overdue</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
