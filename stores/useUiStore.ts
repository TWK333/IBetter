'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { STORAGE_KEYS } from '@/lib/storage';
import { STORAGE_PREFIX, STORAGE_SUFFIX } from '@/lib/constants/app';
import { logger } from '@/lib/logger';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type ListView = 'table' | 'card';

interface PersistedPrefs {
  invoiceListView: ListView;
}

interface UiState {
  /** Global overlay spinner — use sparingly, prefer local loading. */
  globalLoading: boolean;
  /** Open drawer id, or null when none. */
  openDrawer: string | null;
  /** Open modal id, or null when none. */
  openModal: string | null;
  prefs: PersistedPrefs;
}

interface UiActions {
  setGlobalLoading: (loading: boolean) => void;
  openDrawerById: (id: string) => void;
  closeDrawer: () => void;
  openModalById: (id: string) => void;
  closeModal: () => void;
  setInvoiceListView: (view: ListView) => void;
}

export type UiStore = UiState & UiActions;

/* -------------------------------------------------------------------------- */
/* Defaults                                                                   */
/* -------------------------------------------------------------------------- */

const INITIAL_STATE: UiState = {
  globalLoading: false,
  openDrawer: null,
  openModal: null,
  prefs: {
    invoiceListView: 'table',
  },
};

const namespacedKey = (rawKey: string): string => `${STORAGE_PREFIX}${rawKey}${STORAGE_SUFFIX}`;

type PersistedUiSlice = Pick<UiStore, 'prefs'>;

/** SSR-safe no-op storage used when `window` is undefined. */
const noopStorage: Storage = {
  length: 0,
  clear: (): void => undefined,
  getItem: (): string | null => null,
  key: (): string | null => null,
  removeItem: (): void => undefined,
  setItem: (): void => undefined,
};

const persistStorage = createJSONStorage<PersistedUiSlice>(() =>
  typeof window === 'undefined' ? noopStorage : window.localStorage,
);

/* -------------------------------------------------------------------------- */
/* Store                                                                      */
/* -------------------------------------------------------------------------- */

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setGlobalLoading: (globalLoading) => set({ globalLoading }),
      openDrawerById: (openDrawer) => set({ openDrawer }),
      closeDrawer: () => set({ openDrawer: null }),
      openModalById: (openModal) => set({ openModal }),
      closeModal: () => set({ openModal: null }),
      setInvoiceListView: (view) => {
        if (view !== 'table' && view !== 'card') {
          logger.warn('[ui-store] invalid list view', view);
          return;
        }
        set((state) => ({ prefs: { ...state.prefs, invoiceListView: view } }));
      },
    }),
    {
      name: namespacedKey(STORAGE_KEYS.USER_PREF),
      storage: persistStorage,
      version: 1,
      /** Only user preferences survive reloads — transient state stays local. */
      partialize: (state): PersistedUiSlice => ({ prefs: state.prefs }),
    },
  ),
);

/* -------------------------------------------------------------------------- */
/* Selectors                                                                  */
/* -------------------------------------------------------------------------- */

export const selectInvoiceListView = (state: UiStore): ListView => state.prefs.invoiceListView;
export const selectGlobalLoading = (state: UiStore): boolean => state.globalLoading;
