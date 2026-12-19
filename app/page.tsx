import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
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

export const dynamic = 'force-dynamic';
export default async function HomePage() {
  const { items } = await fetchInvoices();
  const { summary, monthly, ageing, topClients } = computeAnalytics(items);
  return (
    <main className="container space-y-6 pb-16 pt-8 sm:pt-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-display-md font-extrabold">Dashboard</h1>
        <Link
          href="/invoice/generator"
          data-button-id="1100101100"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-ibi-primary px-4 text-sm font-bold text-white hover:bg-ibi-primary-deep"
        >
          <Plus size={18} />
          New invoice
        </Link>
      </header>
      {items.length === 0 ? (
        <section className="grid overflow-hidden rounded-2xl bg-ibi-primary-deep sm:grid-cols-[1fr_38%]">
          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-white">Create your first invoice</h2>
            <p className="mb-6 mt-3 max-w-md text-ibi-bg-tint">
              Enter your business and client details, add line items and preview the invoice before
              downloading it.
            </p>
            <Link
              className="inline-flex items-center gap-2 font-semibold text-white underline underline-offset-4"
              href="/invoice/generator"
            >
              Open editor
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="min-h-48 bg-[url('/penang.svg')] bg-cover bg-[center_65%]" aria-hidden />
        </section>
      ) : (
        <>
          <SummaryCards data={summary} />
          <section className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
            <RevenueChart className="order-last min-w-0 lg:order-first" data={monthly} />
            <div className="min-w-0 rounded-2xl border border-ibi-line bg-white p-5 shadow-ibi-card sm:p-7">
              <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold">Recent invoices</h2>
                <Link
                  href="/invoices"
                  className="inline-flex items-center gap-1 text-sm font-bold text-ibi-primary hover:underline"
                >
                  View all
                  <ArrowRight size={15} />
                </Link>
              </header>
              <ul className="divide-y divide-ibi-line">
                {items.slice(0, 4).map((inv) => (
                  <li key={inv.id}>
                    <Link
                      href={`/invoice/generator?id=${encodeURIComponent(inv.id)}`}
                      className="group flex items-center justify-between gap-2 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold group-hover:text-ibi-primary">
                          {inv.client.name || 'Unnamed client'}
                        </p>
                        <p className="mt-1 truncate text-xs text-ibi-ink-muted">
                          {inv.invoiceNo} · {formatDateLong(inv.issueDate)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="ibi-tabular mb-1 text-sm font-bold">
                          {formatMyr(inv.totals.grandTotal)}
                        </p>
                        <InvoiceStatusBadge status={inv.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
            <AgeingChart data={ageing} />
            <TopClientsTable data={topClients} />
          </section>
        </>
      )}
    </main>
  );
}
