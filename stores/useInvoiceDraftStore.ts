'use client';

import { create } from 'zustand';

import { localStore, STORAGE_KEYS } from '@/lib/storage';

import { recalcInvoice } from '@/lib/invoice/computeTotals';
import { logger } from '@/lib/logger';
import type { InvoiceDraft, InvoiceStatus, LineItem } from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type GeneratorMode = 'conversation' | 'form';

/**
 * Named checkpoints in the conversation flow. The form editor mirrors them as
 * accordion sections so the two modes stay referentially aligned.
 */
export type GeneratorStage = 'seller' | 'buyer' | 'items' | 'tax' | 'review';

export interface InvoiceDraftState {
  mode: GeneratorMode;
  stage: GeneratorStage;
  /** Conversation-mode cursor into the `_config.ts` question tree. */
  conversationStep: number;
  /** Hydrated flag — `false` until persist middleware finishes restoring. */
  hydrated: boolean;
  /** The actual draft payload. Every field is optional (deep partial). */
  draft: InvoiceDraft;
}

export interface InvoiceDraftActions {
  setMode: (mode: GeneratorMode) => void;
  setStage: (stage: GeneratorStage) => void;
  setConversationStep: (step: number) => void;
  advanceConversation: () => void;
  rewindConversation: () => void;

  patchDraft: (patch: InvoiceDraft) => void;
  setLineItems: (items: LineItem[]) => void;
  setStatus: (status: InvoiceStatus) => void;

  resetDraft: () => void;
  /** Convenience: hydrate from a fetched invoice (e.g. "Edit existing"). */
  loadDraft: (draft: InvoiceDraft) => void;
}

export type InvoiceDraftStore = InvoiceDraftState & InvoiceDraftActions;

/* -------------------------------------------------------------------------- */
/* Defaults                                                                   */
/* -------------------------------------------------------------------------- */

const INITIAL_STATE: InvoiceDraftState = {
  mode: 'conversation',
  stage: 'seller',
  conversationStep: 0,
  hydrated: false,
  draft: {
    status: 'draft',
    currency: 'MYR',
    paymentTermDays: 30,
    lineItems: [],
  },
};

export const useInvoiceDraftStore = create<InvoiceDraftStore>()((set, get) => ({
  ...INITIAL_STATE,

  setMode: (mode) => {
    set({ mode });
  },
  setStage: (stage) => {
    set({ stage });
  },
  setConversationStep: (conversationStep) => {
    if (!Number.isInteger(conversationStep) || conversationStep < 0) {
      logger.warn('[draft-store] rejected invalid conversationStep', conversationStep);
      return;
    }
    set({ conversationStep });
  },
  advanceConversation: () => {
    set((state) => ({ conversationStep: state.conversationStep + 1 }));
  },
  rewindConversation: () => {
    set((state) => ({
      conversationStep: Math.max(0, state.conversationStep - 1),
    }));
  },

  patchDraft: (patch) => {
    const nextDraft: InvoiceDraft = { ...get().draft, ...patch };

    // If the caller mutated lineItems, auto-recompute totals so the preview
    // and summary never lag behind inputs.
    if (patch.lineItems) {
      const { lineItems, totals } = recalcInvoice(patch.lineItems);
      nextDraft.lineItems = lineItems;
      nextDraft.totals = totals;
    }

    set({ draft: nextDraft });
  },
  setLineItems: (items) => {
    const { totals } = recalcInvoice(items);
    set((state) => ({
      draft: { ...state.draft, lineItems: items, totals },
    }));
  },
  setStatus: (status) => {
    set((state) => ({ draft: { ...state.draft, status } }));
  },

  resetDraft: () => {
    set({ ...INITIAL_STATE, hydrated: true });
  },
  loadDraft: (draft) => {
    const base = { ...INITIAL_STATE.draft, ...draft };
    if (base.lineItems && base.lineItems.length > 0) {
      const { lineItems, totals } = recalcInvoice(base.lineItems);
      base.lineItems = lineItems;
      base.totals = totals;
    }
    set({
      ...INITIAL_STATE,
      hydrated: true,
      draft: base,
    });
  },
}));

/** Restore only this account's unsaved work. A saved invoice is authoritative on open. */
export function openDraft(userId: string, invoice: InvoiceDraft | null) {
  const key = STORAGE_KEYS.DRAFT_INVOICE + ':' + userId;
  const store = useInvoiceDraftStore;
  if (invoice) {
    store.getState().loadDraft(invoice);
    store.getState().setMode('form');
    return;
  }
  let saved: InvoiceDraftState | null = null;
  try {
    saved = localStore.get<InvoiceDraftState | null>(key, null);
  } catch {
    logger.warn('Local draft unavailable');
  }
  store.setState({
    ...INITIAL_STATE,
    draft: saved?.draft ?? INITIAL_STATE.draft,
    mode: saved?.mode ?? INITIAL_STATE.mode,
    stage: saved?.stage ?? INITIAL_STATE.stage,
    conversationStep: saved?.conversationStep ?? 0,
    hydrated: true,
  });
  return store.subscribe(({ draft, mode, stage, conversationStep }) => {
    try {
      localStore.set(key, { draft, mode, stage, conversationStep });
    } catch {
      logger.warn('Could not store local draft');
    }
  });
}

export function clearSavedDraft(userId: string) {
  try {
    localStore.remove(STORAGE_KEYS.DRAFT_INVOICE + ':' + userId);
  } catch {
    logger.warn('Could not clear local draft');
  }
}

/* -------------------------------------------------------------------------- */
/* Selectors                                                                  */
/* -------------------------------------------------------------------------- */

export const selectDraft = (state: InvoiceDraftStore): InvoiceDraft => state.draft;
export const selectMode = (state: InvoiceDraftStore): GeneratorMode => state.mode;
export const selectStage = (state: InvoiceDraftStore): GeneratorStage => state.stage;
export const selectConversationStep = (state: InvoiceDraftStore): number => state.conversationStep;
export const selectHydrated = (state: InvoiceDraftStore): boolean => state.hydrated;
