import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';

import { fetchInvoices } from '@/lib/db/queries';
import { formatMyr } from '@/lib/formatters/currency';
import Decimal from 'decimal.js';

import ListFilters from './components/ListFilters';
import { STATUS_CHIPS } from './components/ListFilters/_config';
import InvoiceListWithSelect from './components/InvoiceListWithSelect';
import { toListItem } from './components/InvoiceListTable/_util';
import { parseInvoiceListFilters } from './_util';

export const metadata: Metadata = {
  title: 'Invoices',
};

export const dynamic = 'force-dynamic';

interface InvoicesPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

const InvoicesPage = async ({ searchParams }: InvoicesPageProps): Promise<JSX.Element> => {
  const filters = parseInvoiceListFilters(searchParams);

  // Fetch all invoices (for library size) and filtered set in parallel
  const [{ items: allInvoices, total: librarySize }, { items: filtered }] = await Promise.all([
    fetchInvoices(),
    fetchInvoices({
      status: filters.status as 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | undefined,
      search: filters.search,
    }),
  ]);

  const items = filtered.map(toListItem);

  const totalValue = filtered.reduce(
    (acc, invoice) => acc.plus(invoice.totals.grandTotal),
    new Decimal(0),
  );

  return (
    <main className="invoices-container relative pb-24 pt-6 sm:pt-10">
      <section className="container">
        <header className="ibi-invoices__header flex flex-col gap-4 sm:gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-eyebrow uppercase text-ibi-ink-muted">Library</p>
            <h1 className="mt-2 font-serif text-display-md font-semibold text-ibi-ink-black sm:mt-3">
              Invoices, <span className="ibi-text-gradient">every one of them.</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ibi-ink-gray sm:mt-3">
              Search, filter and pick up any invoice where you left off. Exports stay one click
              away.
            </p>
          </div>

          <Link
            href="/invoice/generator"
            data-button-id="1100201020"
            className="group inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-ibi-gradient-primary px-5 py-2.5 text-sm font-semibold text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover md:self-end"
          >
            New invoice
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
          </Link>
        </header>

        {/* Summary bar */}
        <dl className="ibi-invoices__summary mt-6 grid gap-4 rounded-[20px] border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:mt-10 sm:rounded-[24px] sm:p-6 md:grid-cols-3">
          <div>
            <dt className="text-eyebrow uppercase text-ibi-ink-muted">Results</dt>
            <dd className="ibi-tabular mt-2 font-serif text-2xl font-semibold text-ibi-ink-black sm:text-3xl">
              {filtered.length}
            </dd>
          </div>
          <div>
            <dt className="text-eyebrow uppercase text-ibi-ink-muted">Filtered value</dt>
            <dd className="ibi-tabular mt-2 font-serif text-2xl font-semibold sm:text-3xl">
              <span className="ibi-text-gradient">{formatMyr(totalValue.toFixed(2))}</span>
            </dd>
          </div>
          <div>
            <dt className="text-eyebrow uppercase text-ibi-ink-muted">Library size</dt>
            <dd className="ibi-tabular mt-2 font-serif text-2xl font-semibold text-ibi-ink-black sm:text-3xl">
              {librarySize}
            </dd>
          </div>
        </dl>

        <div className="ibi-invoices__controls mt-6 sm:mt-8">
          <ListFilters
            chips={STATUS_CHIPS}
            current={filters.status}
            initialSearch={filters.search}
          />
        </div>

        <div className="ibi-invoices__table mt-6">
          <InvoiceListWithSelect items={items} />
        </div>
      </section>
    </main>
  );
};

export default InvoicesPage;
