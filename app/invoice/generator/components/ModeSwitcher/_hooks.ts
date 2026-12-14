'use client';

import { useCallback } from 'react';

import { PAGE_IDS, useAnalytics } from '@/lib/analytics';
import {
  selectMode,
  useInvoiceDraftStore,
  type GeneratorMode,
} from '@/stores/useInvoiceDraftStore';

interface UseModeSwitcherResult {
  readonly mode: GeneratorMode;
  readonly switchTo: (mode: GeneratorMode, buttonId: string) => void;
}

export const useModeSwitcher = (): UseModeSwitcherResult => {
  const mode = useInvoiceDraftStore(selectMode);
  const setMode = useInvoiceDraftStore((state) => state.setMode);
  const { trackClick } = useAnalytics(PAGE_IDS.INVOICE_GENERATOR_CONVERSATION);

  const switchTo = useCallback<UseModeSwitcherResult['switchTo']>(
    (next, buttonId) => {
      if (next === mode) return;
      setMode(next);
      trackClick(buttonId, { next });
    },
    [mode, setMode, trackClick],
  );

  return { mode, switchTo };
};
