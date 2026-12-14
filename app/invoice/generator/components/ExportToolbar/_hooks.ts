'use client';

import { useCallback, useState } from 'react';

import { toast } from '@/components/Toast/_hooks';
import { PAGE_IDS, useAnalytics } from '@/lib/analytics';
import { logger } from '@/lib/logger';
import { invoiceService, triggerBlobDownload } from '@/services/invoiceService';
import { useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import type { ExportFormat } from '@/types/api';

interface UseExportResult {
  readonly isExporting: boolean;
  readonly exportAs: (format: ExportFormat, buttonId: string) => Promise<void>;
}

export const useExport = (): UseExportResult => {
  const draft = useInvoiceDraftStore((state) => state.draft);
  const { trackClick } = useAnalytics(PAGE_IDS.INVOICE_PREVIEW);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const exportAs = useCallback<UseExportResult['exportAs']>(
    async (format, buttonId) => {
      trackClick(buttonId, { format });

      if (!draft.lineItems || draft.lineItems.length === 0) {
        toast.warning(
          'Add at least one line item',
          'An invoice needs at least one billable line before it can be exported.',
        );
        return;
      }

      setIsExporting(true);

      const created = await invoiceService.create({ draft });
      if (!created.ok) {
        setIsExporting(false);
        toast.error('Could not save the invoice', created.error.message);
        return;
      }

      const exported = await invoiceService.export(created.data.id, format);
      setIsExporting(false);

      if (!exported.ok) {
        logger.warn('[export-toolbar] export failed', exported.error);
        toast.error('Export failed', exported.error.message);
        return;
      }

      triggerBlobDownload(exported.blob, exported.filename);
      toast.success('Invoice ready', `${exported.filename} is downloading now.`);
    },
    [draft, trackClick],
  );

  return { isExporting, exportAs };
};
