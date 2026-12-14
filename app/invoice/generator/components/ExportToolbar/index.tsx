'use client';

import { Download, FileSpreadsheet, FileText, Sparkles } from 'lucide-react';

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

const ExportToolbar = ({ className }: ExportToolbarProps): JSX.Element => {
  const { isExporting, exportAs } = useExport();

  return (
    <section
      className={cn(
        'ibi-export-toolbar rounded-[20px] border border-ibi-line bg-ibi-bg-white p-4 shadow-ibi-card sm:rounded-3xl sm:p-6',
        className,
      )}
    >
      <header className="ibi-export-toolbar__header flex items-center justify-between gap-3">
        <div>
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Export</p>
          <h3 className="mt-1 font-serif text-lg font-semibold text-ibi-ink-black sm:text-xl">
            Send this invoice on its way
          </h3>
        </div>
        <Sparkles className="h-5 w-5 text-ibi-primary" aria-hidden="true" />
      </header>

      <ul className="ibi-export-toolbar__list mt-4 grid gap-3 sm:mt-6 md:grid-cols-3" role="list">
        {EXPORT_OPTIONS.map((option) => {
          const Icon = FORMAT_ICON[option.format] ?? FileText;
          const isPrimary = option.format === 'pdf';

          if (!option.available) {
            return (
              <li
                key={option.format}
                data-disabled="true"
                className="ibi-export-toolbar__option bg-ibi-bg-soft/60 rounded-2xl border border-dashed border-ibi-line p-4 opacity-80"
              >
                <div className="flex items-center gap-2 text-ibi-ink-muted">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="font-serif text-sm font-semibold">{option.label}</span>
                </div>
                <p className="mt-2 text-xs text-ibi-ink-muted">{option.hint}</p>
              </li>
            );
          }

          return (
            <li
              key={option.format}
              className="ibi-export-toolbar__option rounded-2xl border border-ibi-line bg-ibi-bg-white p-4"
            >
              <div className="flex items-center gap-2 text-ibi-ink-black">
                <Icon className="h-4 w-4 text-ibi-primary" aria-hidden="true" />
                <span className="font-serif text-sm font-semibold">{option.label}</span>
              </div>
              <p className="mt-2 text-xs text-ibi-ink-muted">{option.hint}</p>
              <Button
                variant={isPrimary ? 'primary' : 'ghost'}
                size="sm"
                block
                loading={isExporting && isPrimary}
                iconLeft={<Download className="h-4 w-4" />}
                onClick={(): void => {
                  void exportAs(option.format, option.buttonId);
                }}
                buttonId={option.buttonId}
                className="mt-4"
              >
                {isPrimary ? 'Download now' : 'Export'}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ExportToolbar;
