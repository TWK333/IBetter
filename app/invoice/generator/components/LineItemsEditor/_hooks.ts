'use client';

import { useCallback, useMemo } from 'react';

import { MAX_LINE_ITEMS } from '@/lib/constants/app';
import type { SstRate } from '@/lib/constants/malaysia';
import { logger } from '@/lib/logger';
import { useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import type { LineItem } from '@/types/invoice';

type PatchableField = Exclude<keyof LineItem, 'id' | 'subtotal' | 'sstAmount' | 'total'>;

const generateLineItemId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `li_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  }
  return `li_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
};

const createEmptyItem = (): LineItem => ({
  id: generateLineItemId(),
  description: '',
  quantity: '1',
  unitPrice: '0',
  discount: '0',
  sstRate: 0,
  subtotal: '0.00',
  sstAmount: '0.00',
  total: '0.00',
});

interface UseLineItemsResult {
  readonly items: LineItem[];
  readonly canAdd: boolean;
  readonly addItem: () => void;
  readonly updateItem: <K extends PatchableField>(id: string, field: K, value: LineItem[K]) => void;
  readonly removeItem: (id: string) => void;
  readonly totals: {
    subtotal: string;
    sstAmount: string;
    grandTotal: string;
    amountInWords: string;
  };
}

export const useLineItems = (): UseLineItemsResult => {
  const draft = useInvoiceDraftStore((state) => state.draft);
  const setLineItems = useInvoiceDraftStore((state) => state.setLineItems);

  const items = useMemo<LineItem[]>(() => draft.lineItems ?? [], [draft.lineItems]);
  const canAdd = items.length < MAX_LINE_ITEMS;

  const addItem = useCallback((): void => {
    if (!canAdd) {
      logger.warn(`[line-items] cannot add more than ${MAX_LINE_ITEMS} items`);
      return;
    }
    setLineItems([...items, createEmptyItem()]);
  }, [canAdd, items, setLineItems]);

  const updateItem = useCallback(
    <K extends PatchableField>(id: string, field: K, value: LineItem[K]): void => {
      const next = items.map((item) => (item.id === id ? { ...item, [field]: value } : item));
      setLineItems(next);
    },
    [items, setLineItems],
  );

  const removeItem = useCallback(
    (id: string): void => {
      setLineItems(items.filter((item) => item.id !== id));
    },
    [items, setLineItems],
  );

  const totals = {
    subtotal: draft.totals?.subtotal ?? '0.00',
    sstAmount: draft.totals?.sstAmount ?? '0.00',
    grandTotal: draft.totals?.grandTotal ?? '0.00',
    amountInWords: draft.totals?.amountInWords ?? '',
  };

  return { items, canAdd, addItem, updateItem, removeItem, totals };
};

export type { SstRate };
