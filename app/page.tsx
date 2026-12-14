import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, Download, FilePlus2, Users } from 'lucide-react';
import Decimal from 'decimal.js';
import type { Route } from 'next';

import InvoiceStatusBadge from '@/app/invoices/components/InvoiceStatusBadge';
import {
  RevenueChart,
  AgeingChart,
  TopClientsTable,
  SummaryCards,
} from '@/app/components/AnalyticsDashboard';
import { computeAnalytics } from '@/lib/analytics-metrics';
import { fetchInvoices } from '@/lib/db/queries';
import { formatMyr } from '@/lib/formatters/currency';
import { formatDateLong } from '@/lib/formatters/date';
import { cn } from '@/lib/cn';

export const dynamic = 'force-dynamic';

const QUICK_ACTIONS: readonly {
  readonly label: string;
  readonly description: string;
  readonly href: Route;
  readonly icon: typeof FilePlus2;
  readonly buttonId: string;
}[] = [
  {
    label: 'New invoice',
    description: 'Conversation or form — start fresh.',
    href: '/invoice/generator',
    icon: FilePlus2,
    buttonId: '1100101101',
  },
  {
    label: 'Browse library',
    description: 'Every invoice, searchable.',
    href: '/invoices',
    icon: BookOpen,
    buttonId: '1100101102',
  },
  {
    label: 'Client directory',
    description: 'Coming in Phase 3.',
    href: '/invoices',
    icon: Users,
    buttonId: '1100101103',
  },
  {
    label: 'Export history',
    description: 'Coming in Phase 2.',
    href: '/invoices',
    icon: Download,
    buttonId: '1100101104',
  },
];

const startOfMonth = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

const HomePage = async (): Promise<JSX.Element> => {
  const { items: invoices } = await fetchInvoices();
  const monthCutoff = startOfMonth();

  const monthInvoices = invoices.filter((invoice) => new Date(invoice.issueDate) >= monthCutoff);
  const monthTotal = monthInvoices.reduce(
    (acc, invoice) => acc.plus(invoice.totals.grandTotal),
    new Decimal(0),
  );
  const paidCount = invoices.filter((invoice) => invoice.status === 'paid').length;
  const pendingCount = invoices.filter(
    (invoice) => invoice.status === 'sent' || invoice.status === 'overdue',
  ).length;

  const recent = invoices.slice(0, 3);
  const analytics = computeAnalytics(invoices);

  return (
    <main className="dashboard-container relative pb-24 pt-8 sm:pt-16">
      {/* ----------------------------------------------------------------- */}
      {/* Hero                                                             */}
      {/* ----------------------------------------------------------------- */}
      <section className="container grid gap-8 sm:gap-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="animate-ibi-fade-up">
          <p className="text-eyebrow uppercase text-ibi-ink-muted">IBetter · Dashboard</p>
          <h1 className="mt-4 font-serif text-display-xl font-semibold text-ibi-ink-black sm:mt-6">
            Invoices, <span className="ibi-text-gradient">refined.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ibi-ink-gray sm:mt-8 sm:text-lg">
            A quiet, opinionated invoice studio for Malaysian operators. Draft in a conversation,
            switch to a form whenever, export a print-ready PDF in a click.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10 sm:gap-5">
            <Link
              href="/invoice/generator"
              data-button-id="1100101100"
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ibi-gradient-primary px-6 py-3 text-sm font-semibold text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover"
            >
              Start a new invoice
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-[2px]" />
            </Link>
            <Link
              href="/invoices"
              className="ibi-underline-reveal text-sm font-medium text-ibi-ink-black"
            >
              Browse the library
            </Link>
          </div>
        </div>

        <aside
          className="animate-ibi-fade-up rounded-[20px] border border-ibi-line bg-ibi-bg-white p-6 shadow-ibi-card sm:rounded-[28px] sm:p-8"
          style={{ animationDelay: '120ms' }}
        >
          <p className="text-eyebrow uppercase text-ibi-ink-muted">This month</p>
          <div className="mt-5 flex items-baseline gap-4">
            <span className="ibi-tabular ibi-text-gradient font-serif text-display-lg font-semibold">
              {formatMyr(monthTotal.toFixed(2))}
            </span>
          </div>
          <div className="ibi-tabular mt-1 flex flex-wrap items-baseline gap-3 text-sm text-ibi-ink-muted">
            <span>
              <span className="text-ibi-ink-black">{monthInvoices.length}</span> issued
            </span>
            <span className="h-1 w-1 rounded-full bg-ibi-line-strong" aria-hidden="true" />
            <span>
              <span className="text-ibi-ink-black">{paidCount}</span> paid
            </span>
            <span className="h-1 w-1 rounded-full bg-ibi-line-strong" aria-hidden="true" />
            <span>
              <span className="text-ibi-ink-black">{pendingCount}</span> pending
            </span>
          </div>
          <div className="mt-8 h-px w-full bg-ibi-line" />
          <p className="mt-5 font-serif text-lg text-ibi-ink-black">
            Quiet numbers. Clear decisions.
          </p>
        </aside>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Recent Invoices                                                   */}
      {/* ----------------------------------------------------------------- */}
      <section className="container mt-16 sm:mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow uppercase text-ibi-ink-muted">Recent</p>
            <h2 className="mt-2 font-serif text-display-md font-semibold text-ibi-ink-black">
              Latest issued
            </h2>
          </div>
          <Link
            href="/invoices"
            className="ibi-underline-reveal text-sm font-medium text-ibi-ink-black"
          >
            See all
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="bg-ibi-bg-soft/70 mt-8 rounded-3xl border border-dashed border-ibi-line px-8 py-12 text-center">
            <p className="font-serif text-xl text-ibi-ink-black">No invoices yet.</p>
            <p className="mt-2 text-sm text-ibi-ink-muted">
              Create your first invoice — it will appear here in seconds.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
            {recent.map((invoice, index) => (
              <Link
                key={invoice.id}
                href={`/invoice/generator?id=${invoice.id}` as Route}
                className={cn(
                  'group relative flex animate-ibi-fade-up flex-col justify-between rounded-3xl border border-ibi-line bg-ibi-bg-white p-7 shadow-ibi-card transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[2px] hover:shadow-ibi-card-hover',
                )}
                style={{ animationDelay: `${200 + index * 80}ms` }}
              >
                <div>
                  <p className="text-eyebrow uppercase text-ibi-ink-muted">
                    No. {invoice.invoiceNo.slice(-4)}
                  </p>
                  <p className="mt-2 font-serif text-xl font-semibold text-ibi-ink-black">
                    {invoice.client.name}
                  </p>
                  <p className="mt-1 text-sm text-ibi-ink-muted">
                    Issued · {formatDateLong(invoice.issueDate)}
                  </p>
                </div>
                <div className="mt-10 flex items-baseline justify-between">
                  <InvoiceStatusBadge status={invoice.status} />
                  <span className="ibi-tabular font-serif text-2xl font-semibold">
                    <span className="ibi-text-gradient">
                      {formatMyr(invoice.totals.grandTotal)}
                    </span>
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-7 bottom-5 h-[2px] scale-x-0 bg-ibi-gradient-primary transition-transform duration-500 ease-ibi-emphasized group-hover:scale-x-100"
                />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Analytics                                                          */}
      {/* ----------------------------------------------------------------- */}
      <section className="container mt-16 sm:mt-24">
        <div>
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Analytics</p>
          <h2 className="mt-2 font-serif text-display-md font-semibold text-ibi-ink-black">
            The numbers
          </h2>
        </div>

        <div className="mt-8">
          <SummaryCards data={analytics.summary} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <RevenueChart data={analytics.monthly} />
          <AgeingChart data={analytics.ageing} />
        </div>

        <div className="mt-6">
          <TopClientsTable data={analytics.topClients} />
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Quick Actions                                                     */}
      {/* ----------------------------------------------------------------- */}
      <section className="container mt-16 sm:mt-24">
        <div>
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Quick actions</p>
          <h2 className="mt-2 font-serif text-display-md font-semibold text-ibi-ink-black">
            Start here
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {QUICK_ACTIONS.map(({ label, description, href, icon: Icon, buttonId }, index) => (
            <Link
              key={label}
              href={href}
              data-button-id={buttonId}
              className="group flex animate-ibi-fade-up flex-col gap-6 rounded-3xl border border-ibi-line bg-ibi-bg-white p-6 shadow-ibi-card transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[2px] hover:shadow-ibi-card-hover"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ibi-bg-tint text-ibi-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-ibi-ink-black">{label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ibi-ink-gray">{description}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ibi-ink-muted transition-colors duration-300 group-hover:text-ibi-primary-deep">
                Open
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Footer                                                            */}
      {/* ----------------------------------------------------------------- */}
      <footer className="container mt-16 border-t border-ibi-line pt-8 sm:mt-28">
        <div className="flex flex-col items-baseline justify-between gap-3 md:flex-row">
          <p className="font-serif text-sm text-ibi-ink-black">IBetter · Invoices, refined.</p>
          <p className="text-[11px] uppercase tracking-[0.24em] text-ibi-ink-muted">
            Built with Next.js 14 · Tailwind · React-PDF
          </p>
        </div>
      </footer>
    </main>
  );
};

export default HomePage;
