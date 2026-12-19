'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/components/Toast/_hooks';
import { PAGE_IDS, useAnalytics } from '@/lib/analytics';
import { invoiceDraftSchema } from '@/lib/validators/invoice';
import { recalcInvoice } from '@/lib/invoice/computeTotals';
import { invoiceService, triggerBlobDownload } from '@/services/invoiceService';
import { clearSavedDraft, useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import type { ExportFormat } from '@/types/api';

export function useExport(userId: string, invoiceId?: string) {
  const { trackClick } = useAnalytics(PAGE_IDS.INVOICE_PREVIEW);
  const [busy, setBusy] = useState<ExportFormat | 'save' | null>(null);
  const id = useRef(invoiceId);
  const router = useRouter();

  async function save(format?: ExportFormat, buttonId?: string) {
    if (busy) return;
    if (buttonId) trackClick(buttonId, { format });
    const { draft, setMode } = useInvoiceDraftStore.getState();
    if (!draft.company || !draft.client) {
      setMode('form');
      toast.warning('Complete your business and client details');
      return;
    }
    if (!draft.lineItems?.length) {
      toast.warning('Add at least one line item');
      return;
    }
    const parsed = invoiceDraftSchema.safeParse({ ...draft, ...recalcInvoice(draft.lineItems) });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setMode('form');
      toast.warning('Check the invoice form', issue.path.join(' · ') + ' — ' + issue.message);
      return;
    }
    setBusy(format ?? 'save');
    try {
      const payload = { draft: parsed.data };
      const result = id.current
        ? await invoiceService.update(id.current, payload)
        : await invoiceService.create(payload);
      if (!result.ok) {
        toast.error('Could not save invoice', result.error.message);
        return;
      }
      if (!id.current) {
        id.current = result.data.id;
        clearSavedDraft(userId);
        router.replace(`/invoice/generator?id=${encodeURIComponent(result.data.id)}`, {
          scroll: false,
        });
      }
      if (!format) {
        toast.success('Invoice saved');
        return;
      }
      const exported = await invoiceService.export(result.data.id, format);
      if (!exported.ok) {
        toast.error('Invoice saved, download failed', exported.error.message);
        return;
      }
      triggerBlobDownload(exported.blob, exported.filename);
      toast.success('Invoice saved', exported.filename);
    } catch {
      toast.error('Connection failed', 'Check your connection and try again.');
    } finally {
      setBusy(null);
    }
  }
  return { busy, save };
}
