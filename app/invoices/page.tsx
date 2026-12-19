import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { Metadata } from 'next';

import { fetchInvoices } from '@/lib/db/queries';
import { formatMyr } from '@/lib/formatters/currency';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants/app';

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

  const requested = Number(searchParams.page);
  const page = Number.isInteger(requested) && requested > 0 && requested <= 1000000 ? requested : 1;
  const pageHref = (target: number) => ({
    pathname: '/invoices' as const,
    query: { q: filters.search, status: filters.status, page: target },
  });
  const {
    items: filtered,
    total: librarySize,
    matches,
    value,
  } = await fetchInvoices(
    filters.status === 'all' ? undefined : filters.status,
    filters.search,
    page,
  );
  const items = filtered.map(toListItem);

  return (
    <main className="invoices-container relative pb-24 pt-6 sm:pt-10">
      <section className="container">
        <header className="ibi-invoices__header flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-display-md font-bold">Invoices</h1>
          </div>

          <Link
            href="/invoice/generator"
            data-button-id="1100201020"
            className="group inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl bg-ibi-primary px-5 py-2.5 text-sm font-semibold text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[1px] hover:bg-ibi-primary-deep hover:shadow-ibi-cta-hover md:self-end"
          >
            <Plus className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
            New invoice
          </Link>
        </header>

        {/* Summary bar */}
        <dl className="ibi-invoices__summary mt-6 grid grid-cols-[auto_1fr_auto] gap-4 rounded-2xl border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:p-6">
          <div>
            <dt className="text-xs font-semibold text-ibi-ink-muted">Results</dt>
            <dd className="ibi-tabular mt-2 break-words font-serif text-base font-semibold text-ibi-ink-black sm:text-3xl">
              {matches}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ibi-ink-muted">Value</dt>
            <dd className="ibi-tabular mt-2 break-words font-serif text-base font-semibold sm:text-3xl">
              <span className="text-ibi-primary">{formatMyr(value)}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ibi-ink-muted">All</dt>
            <dd className="ibi-tabular mt-2 break-words font-serif text-base font-semibold text-ibi-ink-black sm:text-3xl">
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
          {!items.length && (librarySize > 0 || page > 1) ? (
            <div className="rounded-2xl border border-ibi-line bg-white p-8 text-center">
              <p>No invoices match this view.</p>
              <Link className="mt-3 inline-block font-bold text-ibi-primary" href="/invoices">
                Clear filters
              </Link>
            </div>
          ) : (
            <InvoiceListWithSelect key={JSON.stringify([filters, page])} items={items} />
          )}
          {matches > DEFAULT_PAGE_SIZE && (
            <nav
              aria-label="Invoice pages"
              className="mt-5 flex items-center justify-center gap-6 text-sm"
            >
              {page > 1 && (
                <Link className="font-bold text-ibi-primary" href={pageHref(page - 1)}>
                  Previous
                </Link>
              )}
              <span>
                Page {page} of {Math.ceil(matches / DEFAULT_PAGE_SIZE)}
              </span>
              {page * DEFAULT_PAGE_SIZE < matches && (
                <Link className="font-bold text-ibi-primary" href={pageHref(page + 1)}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </main>
  );
};

export default InvoicesPage;
