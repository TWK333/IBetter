import { cn } from '@/lib/cn';
import { formatMyr } from '@/lib/formatters/currency';

import type { TopClientsProps } from './type';

const TopClientsTable = ({ data, className }: TopClientsProps): JSX.Element => {
  return (
    <article
      className={cn(
        'ibi-card ibi-top-clients rounded-[20px] border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:rounded-3xl sm:p-7',
        className,
      )}
    >
      <header className="mb-5">
        <p className="text-eyebrow uppercase text-ibi-ink-muted">Clients</p>
        <h3 className="mt-2 font-serif text-xl font-semibold text-ibi-ink-black sm:text-2xl">
          Top 10 by revenue
        </h3>
      </header>

      {data.length === 0 ? (
        <p className="py-8 text-center text-sm text-ibi-ink-muted">No client data yet.</p>
      ) : (
        <ul className="divide-y divide-ibi-line" role="list">
          {data.map((client, index) => (
            <li
              key={client.clientId}
              className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
            >
              <span className="ibi-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ibi-line text-xs font-semibold text-ibi-ink-muted">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-sm font-semibold text-ibi-ink-black">
                  {client.clientName}
                </p>
                <p className="ibi-tabular text-[11px] text-ibi-ink-muted">
                  {client.invoiceCount} {client.invoiceCount === 1 ? 'invoice' : 'invoices'}
                </p>
              </div>
              <span className="ibi-tabular shrink-0 font-serif text-sm font-semibold text-ibi-ink-black">
                {formatMyr(client.totalRevenue)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

export default TopClientsTable;
