'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import EmptyState from '@/components/EmptyState';
import { cn } from '@/lib/cn';
import { formatMyr } from '@/lib/formatters/currency';
import { formatDateLong } from '@/lib/formatters/date';

import InvoiceStatusBadge from '../InvoiceStatusBadge';
import { INVOICE_LIST_COLUMNS } from './_config';
import type { InvoiceListTableProps } from './type';

const InvoiceListTable = ({
  items,
  className,
  selectable = false,
  selectedIds,
  onToggle,
  onToggleAll,
}: InvoiceListTableProps): JSX.Element => {
  if (items.length === 0) {
    return (
      <EmptyState
        className={cn('ibi-invoice-list__empty', className)}
        eyebrow="Nothing here yet"
        title="Your invoice library will live here."
        description="Create your first invoice and it will show up on this list in real time."
        action={
          <Link
            href="/invoice/generator"
            className="inline-flex items-center gap-2 rounded-full bg-ibi-gradient-primary px-5 py-2.5 text-sm font-semibold text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover"
          >
            Start a new invoice
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />
    );
  }

  const allSelected = selectable && selectedIds ? items.every((i) => selectedIds.has(i.id)) : false;

  return (
    <section
      className={cn(
        'ibi-invoice-list overflow-hidden rounded-[20px] border border-ibi-line bg-ibi-bg-white shadow-ibi-card sm:rounded-[28px]',
        className,
      )}
    >
      {/* Mobile card list (< 640px) */}
      <ul className="ibi-invoice-list__cards divide-y divide-ibi-line sm:hidden" role="list">
        {selectable && (
          <li className="flex items-center gap-3 px-4 py-3">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={onToggleAll}
              className="h-5 w-5 rounded border-ibi-line accent-ibi-primary"
              aria-label="Select all invoices"
            />
            <span className="text-eyebrow uppercase text-ibi-ink-muted">Select all</span>
          </li>
        )}
        {items.map((item) => {
          const isSelected = selectable && selectedIds ? selectedIds.has(item.id) : false;
          return (
            <li
              key={item.id}
              className={cn(
                'ibi-invoice-list__card-row relative p-4 transition-colors duration-300',
                isSelected && 'bg-ibi-bg-tint/40',
              )}
            >
              <div className="flex items-start gap-3">
                {selectable && (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(): void => onToggle?.(item.id)}
                    className="mt-1 h-5 w-5 shrink-0 rounded border-ibi-line accent-ibi-primary"
                    aria-label={`Select invoice ${item.invoiceNo}`}
                  />
                )}
                <Link
                  href={`/invoice/generator?id=${item.id}`}
                  className="flex min-w-0 flex-1 flex-col gap-2"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="ibi-tabular truncate font-serif text-base font-semibold text-ibi-ink-black">
                      {item.invoiceNo}
                    </span>
                    <InvoiceStatusBadge status={item.status} />
                  </div>
                  <span className="truncate text-sm text-ibi-ink-black">
                    {item.clientName || '—'}
                  </span>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="ibi-tabular text-xs text-ibi-ink-muted">
                      {formatDateLong(item.issueDate)}
                    </span>
                    <span className="ibi-tabular font-serif text-base font-semibold text-ibi-ink-black">
                      {formatMyr(item.grandTotal)}
                    </span>
                  </div>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Desktop table (≥ 640px) */}
      <div className="ibi-invoice-list__scroll hidden overflow-x-auto sm:block">
        <table className="ibi-invoice-list__table w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="ibi-invoice-list__head border-b border-ibi-line">
              {selectable && (
                <th scope="col" className="w-10 px-4 py-4">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onToggleAll}
                    className="h-4 w-4 rounded border-ibi-line accent-ibi-primary"
                    aria-label="Select all invoices"
                  />
                </th>
              )}
              {INVOICE_LIST_COLUMNS.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(
                    'px-6 py-4 text-eyebrow uppercase text-ibi-ink-muted',
                    column.align === 'right' && 'text-right',
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isSelected = selectable && selectedIds ? selectedIds.has(item.id) : false;
              return (
                <tr
                  key={item.id}
                  className={cn(
                    'ibi-invoice-list__row border-ibi-line/70 hover:bg-ibi-bg-soft/70 group relative border-b transition-colors duration-300',
                    isSelected && 'bg-ibi-bg-tint/40',
                  )}
                >
                  {selectable && (
                    <td className="w-10 px-4 py-5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(): void => onToggle?.(item.id)}
                        className="h-4 w-4 rounded border-ibi-line accent-ibi-primary"
                        aria-label={`Select invoice ${item.invoiceNo}`}
                      />
                    </td>
                  )}
                  <td className="relative px-6 py-5">
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-6 w-[2px] -translate-y-1/2 scale-y-0 bg-ibi-gradient-primary transition-transform duration-300 group-hover:scale-y-100"
                    />
                    <Link
                      href={`/invoice/generator?id=${item.id}`}
                      className="ibi-invoice-list__no flex flex-col gap-0.5"
                    >
                      <span className="ibi-tabular font-serif text-base font-semibold text-ibi-ink-black">
                        {item.invoiceNo}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.2em] text-ibi-ink-muted">
                        No. {item.invoiceNo.slice(-4)}
                      </span>
                    </Link>
                  </td>
                  <td className="px-6 py-5 text-ibi-ink-black">{item.clientName || '—'}</td>
                  <td className="ibi-tabular px-6 py-5 text-ibi-ink-gray">
                    {formatDateLong(item.issueDate)}
                  </td>
                  <td className="ibi-tabular px-6 py-5 text-ibi-ink-gray">
                    {formatDateLong(item.dueDate)}
                  </td>
                  <td className="px-6 py-5">
                    <InvoiceStatusBadge status={item.status} />
                  </td>
                  <td className="ibi-tabular px-6 py-5 text-right font-serif text-base font-semibold text-ibi-ink-black">
                    {formatMyr(item.grandTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default InvoiceListTable;
