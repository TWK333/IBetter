'use client';

import { Plus, Trash2 } from 'lucide-react';

import Button from '@/components/Button';
import Input from '@/components/Input';
import Select from '@/components/Select';
import { formatMyr } from '@/lib/formatters/currency';
import { cn } from '@/lib/cn';

import { SST_SELECT_OPTIONS } from './_config';
import { useLineItems } from './_hooks';
import { sanitizeNumericInput } from './_util';
import type { LineItemsEditorProps, SstRate } from './type';

const LineItemsEditor = ({ className, compact = false }: LineItemsEditorProps): JSX.Element => {
  const { items, canAdd, addItem, updateItem, removeItem, totals } = useLineItems();

  return (
    <section
      className={cn(
        'ibi-line-items rounded-[20px] border border-ibi-line bg-ibi-bg-white p-4 shadow-ibi-card sm:rounded-3xl sm:p-7',
        className,
      )}
    >
      <header className="ibi-line-items__header flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Line items</p>
          <h3 className="mt-2 font-serif text-xl font-semibold text-ibi-ink-black sm:text-2xl">
            What are you billing for?
          </h3>
        </div>
        <span className="ibi-tabular text-xs text-ibi-ink-muted">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </header>

      {/* Desktop grid header — hidden below md */}
      <div
        className={cn(
          'ibi-line-items__head mt-7 hidden gap-3 border-b border-ibi-line pb-3 text-eyebrow uppercase text-ibi-ink-muted md:grid',
          'grid-cols-[minmax(0,1.6fr)_minmax(0,0.5fr)_minmax(0,0.6fr)_minmax(0,0.5fr)_minmax(0,0.5fr)_minmax(0,0.7fr)_auto]',
        )}
      >
        <span>Description</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Unit price</span>
        <span className="text-right">Discount</span>
        <span>SST</span>
        <span className="text-right">Total</span>
        <span />
      </div>

      <ul className="ibi-line-items__list mt-4 space-y-4" role="list">
        {items.length === 0 ? (
          <li className="ibi-line-items__empty bg-ibi-bg-soft/60 rounded-2xl border border-dashed border-ibi-line px-5 py-8 text-center sm:px-6 sm:py-10">
            <p className="font-serif text-lg text-ibi-ink-black">No line items yet.</p>
            <p className="mt-1 text-sm text-ibi-ink-muted">
              Add the first item to see a preview update instantly.
            </p>
          </li>
        ) : null}

        {items.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              'ibi-line-items__row bg-ibi-bg-soft/60 rounded-2xl border border-transparent p-4 transition-colors duration-300',
              'hover:border-ibi-line',
              /* Mobile: stacked card with labeled fields */
              'flex flex-col gap-3',
              /* Desktop: grid row */
              'md:grid md:gap-3 md:bg-transparent md:p-0',
              'md:grid-cols-[minmax(0,1.6fr)_minmax(0,0.5fr)_minmax(0,0.6fr)_minmax(0,0.5fr)_minmax(0,0.5fr)_minmax(0,0.7fr)_auto] md:items-center',
            )}
          >
            <Input
              label={undefined}
              aria-label={`Line ${index + 1} description`}
              value={item.description}
              inputSize={compact ? 'sm' : 'md'}
              onChange={(event): void => updateItem(item.id, 'description', event.target.value)}
              placeholder="Product design retainer"
              autoComplete="off"
            />
            {/* Mobile: 2-col grid for numeric fields */}
            <div className="grid grid-cols-2 gap-3 md:contents">
              <Input
                label={<span className="md:hidden">Qty</span>}
                aria-label={`Line ${index + 1} quantity`}
                value={item.quantity}
                inputMode="decimal"
                type="text"
                inputSize={compact ? 'sm' : 'md'}
                onChange={(event): void =>
                  updateItem(item.id, 'quantity', sanitizeNumericInput(event.target.value))
                }
                className="ibi-tabular text-right"
                autoComplete="off"
              />
              <Input
                label={<span className="md:hidden">Unit price</span>}
                aria-label={`Line ${index + 1} unit price`}
                value={item.unitPrice}
                inputMode="decimal"
                type="text"
                inputSize={compact ? 'sm' : 'md'}
                onChange={(event): void =>
                  updateItem(item.id, 'unitPrice', sanitizeNumericInput(event.target.value))
                }
                className="ibi-tabular text-right"
                autoComplete="off"
              />
              <Input
                label={<span className="md:hidden">Discount</span>}
                aria-label={`Line ${index + 1} discount`}
                value={item.discount}
                inputMode="decimal"
                type="text"
                inputSize={compact ? 'sm' : 'md'}
                onChange={(event): void =>
                  updateItem(item.id, 'discount', sanitizeNumericInput(event.target.value))
                }
                className="ibi-tabular text-right"
                autoComplete="off"
              />
              <Select<number>
                label={<span className="md:hidden">SST</span>}
                aria-label={`Line ${index + 1} SST rate`}
                options={SST_SELECT_OPTIONS}
                value={item.sstRate}
                selectSize={compact ? 'sm' : 'md'}
                onChange={(event): void => {
                  const next = Number(event.target.value) as SstRate;
                  updateItem(item.id, 'sstRate', next);
                }}
              />
            </div>
            {/* Total + remove row */}
            <div className="flex items-center justify-between md:contents">
              <div className="ibi-tabular flex flex-col items-start md:items-end">
                <span className="font-serif text-base font-semibold text-ibi-ink-black">
                  {formatMyr(item.total)}
                </span>
                <span className="mt-0.5 text-[11px] text-ibi-ink-muted">
                  SST {formatMyr(item.sstAmount, { withSymbol: false })}
                </span>
              </div>
              <button
                type="button"
                aria-label={`Remove line ${index + 1}`}
                onClick={(): void => removeItem(item.id)}
                className="ibi-line-items__remove flex h-11 w-11 items-center justify-center rounded-full text-ibi-ink-muted transition-colors duration-300 hover:bg-ibi-bg-tint hover:text-ibi-func-overdue md:h-9 md:w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="ibi-line-items__add mt-6 flex justify-start">
        <Button
          variant="ghost"
          size="sm"
          iconLeft={<Plus className="h-4 w-4" />}
          onClick={addItem}
          disabled={!canAdd}
          className="min-h-[44px]"
        >
          Add line item
        </Button>
      </div>

      <footer className="ibi-line-items__totals mt-6 grid gap-4 border-t border-ibi-line pt-5 sm:mt-8 sm:gap-6 sm:pt-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="ibi-line-items__words max-w-md">
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Amount in words</p>
          <p className="mt-2 font-serif text-sm leading-relaxed text-ibi-ink-gray">
            {totals.amountInWords || '—'}
          </p>
        </div>
        <div className="ibi-line-items__grand text-right">
          <div className="ibi-tabular flex flex-col gap-1 text-right text-sm text-ibi-ink-muted">
            <span>
              Subtotal · <span className="text-ibi-ink-black">{formatMyr(totals.subtotal)}</span>
            </span>
            <span>
              SST · <span className="text-ibi-ink-black">{formatMyr(totals.sstAmount)}</span>
            </span>
          </div>
          <p className="mt-3 text-eyebrow uppercase text-ibi-ink-muted">Grand total</p>
          <p className="ibi-tabular mt-1 font-serif text-display-md font-semibold">
            <span className="ibi-text-gradient">{formatMyr(totals.grandTotal)}</span>
          </p>
        </div>
      </footer>
    </section>
  );
};

export default LineItemsEditor;
