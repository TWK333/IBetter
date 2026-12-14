'use client';

import { useDeferredValue } from 'react';

import { useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import type { InvoiceDraft } from '@/types/invoice';

export const useDeferredDraft = (): InvoiceDraft => {
  const draft = useInvoiceDraftStore((state) => state.draft);
  return useDeferredValue(draft);
};
