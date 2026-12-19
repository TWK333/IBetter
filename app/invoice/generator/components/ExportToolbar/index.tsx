'use client';

import { useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import { invoiceStatusSchema } from '@/lib/validators/invoice';
import { FileSpreadsheet, FileText } from 'lucide-react';

import Button from '@/components/Button';
import { cn } from '@/lib/cn';

import { EXPORT_OPTIONS } from './_config';
import { useExport } from './_hooks';
import type { ExportToolbarProps } from './type';

const FORMAT_ICON: Readonly<Record<string, typeof FileText>> = {
  pdf: FileText,
  word: FileText,
  excel: FileSpreadsheet,
};

const ExportToolbar = ({ className, invoiceId, userId }: ExportToolbarProps): JSX.Element => {
  const status = useInvoiceDraftStore((state) => state.draft.status ?? 'draft');
  const setStatus = useInvoiceDraftStore((state) => state.setStatus);
  const { busy, save } = useExport(userId, invoiceId);

  return (
    <section
      className={cn(
        'ibi-export-toolbar rounded-2xl border border-ibi-line bg-ibi-bg-white p-4 shadow-ibi-card sm:rounded-3xl sm:p-6',
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-5">
        <label className="text-sm font-semibold">
          Invoice status
          <select
            value={status}
            onChange={(event) => setStatus(invoiceStatusSchema.parse(event.target.value))}
            className="mt-2 block h-11 w-44 rounded-xl border border-ibi-line-strong bg-white px-3"
          >
            {invoiceStatusSchema.options.map((value) => (
              <option key={value} value={value}>
                {value[0].toUpperCase() + value.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <Button disabled={!!busy} loading={busy === 'save'} onClick={() => void save()}>
          Save invoice
        </Button>
      </div>
      <h2 className="mt-6 border-t border-ibi-line pt-5 text-lg font-bold">Save and download</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {EXPORT_OPTIONS.map((option) => {
          const Icon = FORMAT_ICON[option.format];
          return (
            <Button
              key={option.format}
              variant="ghost"
              disabled={!!busy}
              loading={busy === option.format}
              iconLeft={<Icon size={17} />}
              buttonId={option.buttonId}
              onClick={() => void save(option.format, option.buttonId)}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </section>
  );
};
export default ExportToolbar;
