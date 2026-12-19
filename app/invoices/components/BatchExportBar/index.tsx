'use client';

import { useCallback, useState } from 'react';
import { FileSpreadsheet, FileText, X } from 'lucide-react';

import Button from '@/components/Button';
import { toast } from '@/components/Toast/_hooks';
import { logger } from '@/lib/logger';
import { invoiceService, triggerBlobDownload } from '@/services/invoiceService';
import type { ExportFormat } from '@/types/api';

interface BatchExportBarProps {
  selectedIds: ReadonlySet<string>;
  onClear: () => void;
}

const FORMAT_OPTIONS: { format: ExportFormat; label: string; icon: typeof FileText }[] = [
  { format: 'pdf', label: 'PDF', icon: FileText },
  { format: 'word', label: 'Word', icon: FileText },
  { format: 'excel', label: 'Excel', icon: FileSpreadsheet },
];

const BatchExportBar = ({ selectedIds, onClear }: BatchExportBarProps): JSX.Element | null => {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const count = selectedIds.size;

  const handleBatchExport = useCallback(
    async (format: ExportFormat) => {
      if (count === 0) return;
      setExporting(format);

      const result = await invoiceService.batchExport(Array.from(selectedIds), format);
      setExporting(null);

      if (!result.ok) {
        logger.warn('[batch-export-bar] batch export failed', result.error);
        toast.error('Batch export failed', result.error.message);
        return;
      }

      triggerBlobDownload(result.blob, result.filename);
      toast.success('Batch export ready', `${result.filename} is downloading now.`);
    },
    [selectedIds, count],
  );

  if (count === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 animate-ibi-fade-up items-center gap-3 rounded-full border border-ibi-line bg-ibi-bg-white px-4 py-2.5 shadow-ibi-card-hover sm:w-auto sm:gap-4 sm:px-6 sm:py-3">
      <span className="shrink-0 font-serif text-sm font-semibold text-ibi-ink-black">
        {count} selected
      </span>

      <div className="h-5 w-px bg-ibi-line" />

      {FORMAT_OPTIONS.map(({ format, label, icon: Icon }) => (
        <Button
          key={format}
          variant="ghost"
          size="sm"
          loading={exporting === format}
          disabled={exporting !== null && exporting !== format}
          iconLeft={<Icon className="h-3.5 w-3.5" />}
          onClick={(): void => {
            void handleBatchExport(format);
          }}
        >
          {label}
        </Button>
      ))}

      <div className="h-5 w-px bg-ibi-line" />

      <button
        type="button"
        onClick={onClear}
        className="flex h-7 w-7 items-center justify-center rounded-full text-ibi-ink-muted transition-colors hover:bg-ibi-bg-soft hover:text-ibi-ink-black"
        aria-label="Clear selection"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default BatchExportBar;
