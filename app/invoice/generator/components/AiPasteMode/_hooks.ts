'use client';

import { useCallback, useState } from 'react';

import { logger } from '@/lib/logger';
import { useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import type { InvoiceDraft, LineItem } from '@/types/invoice';

import type { AiExtractedInvoice } from '@/lib/ai/schema';

type AiStatus = 'idle' | 'loading' | 'success' | 'error';

interface UseAiExtractResult {
  readonly status: AiStatus;
  readonly error: string | null;
  readonly extractFromText: (text: string) => Promise<void>;
  readonly extractFromImage: (file: File) => Promise<void>;
  readonly reset: () => void;
}

const mapExtractedToDraft = (extracted: AiExtractedInvoice): InvoiceDraft => {
  const draft: InvoiceDraft = {};

  if (extracted.company) {
    draft.company = {
      id: '',
      name: extracted.company.name ?? '',
      ssmRegistrationNo: extracted.company.ssmRegistrationNo ?? '',
      sstRegistrationNo: extracted.company.sstRegistrationNo ?? null,
      tin: null,
      addressLine1: extracted.company.addressLine1 ?? '',
      addressLine2: extracted.company.addressLine2 ?? null,
      city: extracted.company.city ?? '',
      postcode: extracted.company.postcode ?? '',
      state: extracted.company.state ?? '',
      country: 'Malaysia',
      email: extracted.company.email ?? null,
      phone: extracted.company.phone ?? null,
      bankName: null,
      bankAccountNo: null,
      bankAccountName: null,
      logoUrl: null,
    };
  }

  if (extracted.client) {
    draft.client = {
      id: '',
      name: extracted.client.name ?? '',
      tin: extracted.client.tin ?? null,
      addressLine1: extracted.client.addressLine1 ?? '',
      addressLine2: extracted.client.addressLine2 ?? null,
      city: extracted.client.city ?? '',
      postcode: extracted.client.postcode ?? '',
      state: extracted.client.state ?? '',
      country: 'Malaysia',
      email: extracted.client.email ?? null,
      phone: extracted.client.phone ?? null,
      note: null,
    };
  }

  if (extracted.invoiceNo) draft.invoiceNo = extracted.invoiceNo;
  if (extracted.issueDate) draft.issueDate = extracted.issueDate;
  if (extracted.dueDate) draft.dueDate = extracted.dueDate;
  if (extracted.paymentTermDays !== undefined) draft.paymentTermDays = extracted.paymentTermDays;
  if (extracted.notes !== undefined) draft.notes = extracted.notes;

  if (extracted.lineItems && extracted.lineItems.length > 0) {
    draft.lineItems = extracted.lineItems.map(
      (item, index): LineItem => ({
        id: `li_ai_${Date.now()}_${index}`,
        description: item.description,
        quantity: item.quantity ?? '1',
        unitPrice: item.unitPrice ?? '0',
        discount: item.discount ?? '0',
        sstRate: item.sstRate ?? 0,
        subtotal: '0.00',
        sstAmount: '0.00',
        total: '0.00',
      }),
    );
  }

  return draft;
};

export const useAiExtract = (): UseAiExtractResult => {
  const [status, setStatus] = useState<AiStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const patchDraft = useInvoiceDraftStore((state) => state.patchDraft);
  const setMode = useInvoiceDraftStore((state) => state.setMode);
  const setStage = useInvoiceDraftStore((state) => state.setStage);

  const extractFromText = useCallback(
    async (text: string): Promise<void> => {
      setStatus('loading');
      setError(null);

      try {
        const response = await fetch('/api/ai/extract-invoice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });

        const json = await response.json();

        if (!response.ok || !json.ok) {
          const message = json?.error?.message ?? 'Extraction failed';
          setError(message);
          setStatus('error');
          return;
        }

        const draft = mapExtractedToDraft(json.data as AiExtractedInvoice);
        patchDraft(draft);
        setMode('form');
        setStage('review');
        setStatus('success');
      } catch (err) {
        logger.error('[useAiExtract] text extraction failed', { err });
        setError('Network error — please check your connection.');
        setStatus('error');
      }
    },
    [patchDraft, setMode, setStage],
  );

  const extractFromImage = useCallback(
    async (file: File): Promise<void> => {
      setStatus('loading');
      setError(null);

      try {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch('/api/ai/ocr', {
          method: 'POST',
          body: formData,
        });

        const json = await response.json();

        if (!response.ok || !json.ok) {
          const message = json?.error?.message ?? 'OCR failed';
          setError(message);
          setStatus('error');
          return;
        }

        const draft = mapExtractedToDraft(json.data as AiExtractedInvoice);
        patchDraft(draft);
        setMode('form');
        setStage('review');
        setStatus('success');
      } catch (err) {
        logger.error('[useAiExtract] OCR extraction failed', { err });
        setError('Network error — please check your connection.');
        setStatus('error');
      }
    },
    [patchDraft, setMode, setStage],
  );

  const reset = useCallback((): void => {
    setStatus('idle');
    setError(null);
  }, []);

  return { status, error, extractFromText, extractFromImage, reset };
};
