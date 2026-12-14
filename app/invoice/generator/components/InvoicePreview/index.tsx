'use client';

import { cn } from '@/lib/cn';
import { formatMyr } from '@/lib/formatters/currency';
import { formatDateLong } from '@/lib/formatters/date';

import { PREVIEW_PLACEHOLDER } from './_config';
import { useDeferredDraft } from './_hooks';
import type { InvoicePreviewProps } from './type';

const placeholder = (value: string | null | undefined, fallback: string): string => {
  if (!value || value.trim() === '') return fallback;
  return value;
};

const InvoicePreview = ({ className, sticky = false }: InvoicePreviewProps): JSX.Element => {
  const draft = useDeferredDraft();
  const company = draft.company;
  const client = draft.client;
  const lineItems = draft.lineItems ?? [];

  return (
    <aside className={cn('ibi-invoice-preview', sticky && 'lg:sticky lg:top-[96px]', className)}>
      <header className="ibi-invoice-preview__meta mb-3 flex items-baseline justify-between px-1">
        <span className="text-eyebrow uppercase text-ibi-ink-muted">Live preview</span>
        <span className="ibi-tabular text-[11px] text-ibi-ink-muted">A4 · Portrait</span>
      </header>

      <article
        className="ibi-invoice-preview__paper relative overflow-hidden rounded-[28px] bg-ibi-bg-white shadow-ibi-paper ring-1 ring-ibi-line"
        style={{ aspectRatio: '210 / 297' }}
      >
        {/* Gradient header bar */}
        <span
          aria-hidden="true"
          className="ibi-invoice-preview__accent absolute inset-x-0 top-0 h-[6px] bg-ibi-gradient-primary"
        />

        <div className="ibi-invoice-preview__body flex h-full flex-col gap-5 p-7">
          {/* Branding */}
          <section className="flex items-start justify-between gap-6">
            <div>
              <p className="font-serif text-[10px] uppercase tracking-[0.32em] text-ibi-ink-muted">
                Invoice
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-ibi-ink-black">
                {placeholder(company?.name, PREVIEW_PLACEHOLDER.COMPANY_NAME)}
              </h2>
              <p className="ibi-tabular mt-1 text-[11px] text-ibi-ink-muted">
                SSM · {placeholder(company?.ssmRegistrationNo, PREVIEW_PLACEHOLDER.COMPANY_SSM)}
              </p>
              {company?.sstRegistrationNo ? (
                <p className="ibi-tabular text-[11px] text-ibi-ink-muted">
                  SST · {company.sstRegistrationNo}
                </p>
              ) : null}
            </div>
            <div className="text-right">
              <p className="font-serif text-[10px] uppercase tracking-[0.32em] text-ibi-ink-muted">
                No.
              </p>
              <p className="ibi-tabular font-serif text-lg font-semibold text-ibi-ink-black">
                {placeholder(draft.invoiceNo, PREVIEW_PLACEHOLDER.INVOICE_NO)}
              </p>
              <p className="mt-2 text-[11px] text-ibi-ink-muted">
                Issued ·{' '}
                <span className="ibi-tabular text-ibi-ink-black">
                  {formatDateLong(draft.issueDate ?? null)}
                </span>
              </p>
              <p className="text-[11px] text-ibi-ink-muted">
                Due ·{' '}
                <span className="ibi-tabular text-ibi-ink-black">
                  {formatDateLong(draft.dueDate ?? null)}
                </span>
              </p>
            </div>
          </section>

          {/* Addresses */}
          <section className="grid grid-cols-2 gap-5 border-y border-ibi-line py-4">
            <div>
              <p className="text-eyebrow uppercase text-ibi-ink-muted">Bill from</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ibi-ink-black">
                {placeholder(company?.addressLine1, '—')}
                {company?.addressLine2 ? (
                  <>
                    <br />
                    {company.addressLine2}
                  </>
                ) : null}
                <br />
                <span className="text-ibi-ink-muted">
                  {[company?.postcode, company?.city, company?.state].filter(Boolean).join(' · ') ||
                    '—'}
                </span>
              </p>
            </div>
            <div>
              <p className="text-eyebrow uppercase text-ibi-ink-muted">Bill to</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ibi-ink-black">
                {placeholder(client?.name, PREVIEW_PLACEHOLDER.CLIENT_NAME)}
                <br />
                <span className="text-ibi-ink-muted">
                  {placeholder(client?.addressLine1, PREVIEW_PLACEHOLDER.CLIENT_ADDRESS)}
                </span>
                {client?.tin ? (
                  <>
                    <br />
                    <span className="ibi-tabular text-[11px] text-ibi-ink-muted">
                      TIN · {client.tin}
                    </span>
                  </>
                ) : null}
              </p>
            </div>
          </section>

          {/* Line items */}
          <section className="flex-1 overflow-hidden">
            <div className="grid grid-cols-[1.6fr_0.4fr_0.6fr_0.6fr] gap-3 border-b border-ibi-line pb-2 text-[10px] uppercase tracking-[0.24em] text-ibi-ink-muted">
              <span>Description</span>
              <span className="ibi-tabular text-right">Qty</span>
              <span className="ibi-tabular text-right">Price</span>
              <span className="ibi-tabular text-right">Total</span>
            </div>
            <ul className="divide-ibi-line/70 mt-2 divide-y" role="list">
              {lineItems.length === 0 ? (
                <li className="py-4 text-[12px] italic text-ibi-ink-muted">
                  Line items will show up here as you add them.
                </li>
              ) : null}
              {lineItems.slice(0, 8).map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[1.6fr_0.4fr_0.6fr_0.6fr] gap-3 py-2 text-[12px] text-ibi-ink-black"
                >
                  <span className="truncate">{placeholder(item.description, 'Item')}</span>
                  <span className="ibi-tabular text-right">{item.quantity}</span>
                  <span className="ibi-tabular text-right">
                    {formatMyr(item.unitPrice, { withSymbol: false })}
                  </span>
                  <span className="ibi-tabular text-right font-serif font-semibold">
                    {formatMyr(item.total)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Totals */}
          <section className="rounded-2xl bg-ibi-bg-soft p-5">
            <div className="flex items-baseline justify-between text-[12px] text-ibi-ink-muted">
              <span>Subtotal</span>
              <span className="ibi-tabular text-ibi-ink-black">
                {formatMyr(draft.totals?.subtotal ?? '0')}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between text-[12px] text-ibi-ink-muted">
              <span>SST</span>
              <span className="ibi-tabular text-ibi-ink-black">
                {formatMyr(draft.totals?.sstAmount ?? '0')}
              </span>
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-ibi-line pt-3">
              <span className="text-eyebrow uppercase text-ibi-ink-muted">Grand total</span>
              <span className="ibi-tabular font-serif text-display-md font-semibold">
                <span className="ibi-text-gradient">
                  {formatMyr(draft.totals?.grandTotal ?? '0')}
                </span>
              </span>
            </div>
            <p className="mt-3 font-serif text-[12px] leading-relaxed text-ibi-ink-gray">
              {draft.totals?.amountInWords || '—'}
            </p>
          </section>
        </div>
      </article>
    </aside>
  );
};

export default InvoicePreview;
