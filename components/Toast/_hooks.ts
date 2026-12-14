'use client';

import { create } from 'zustand';

import { TOAST_DEFAULT_DURATION_MS, TOAST_MAX_VISIBLE } from './_config';
import type { ToastInput, ToastItem, ToastTone } from './type';

interface ToastStore {
  toasts: ToastItem[];
  push: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `toast_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

const timers: Map<string, ReturnType<typeof setTimeout>> = new Map();

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  push: (input) => {
    const id = generateId();
    const item: ToastItem = {
      id,
      tone: input.tone ?? 'info',
      title: input.title,
      description: input.description,
      duration: input.duration ?? TOAST_DEFAULT_DURATION_MS,
    };

    set((state) => ({
      toasts: [...state.toasts, item].slice(-TOAST_MAX_VISIBLE),
    }));

    if (item.duration > 0) {
      const handle = setTimeout(() => {
        get().dismiss(id);
      }, item.duration);
      timers.set(id, handle);
    }

    return id;
  },
  dismiss: (id) => {
    const handle = timers.get(id);
    if (handle) {
      clearTimeout(handle);
      timers.delete(id);
    }
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
  },
  clear: () => {
    timers.forEach((handle) => clearTimeout(handle));
    timers.clear();
    set({ toasts: [] });
  },
}));

/** Imperative API for callers — `toast({ tone, title, ... })`. */
export const toast = (input: ToastInput): string => useToastStore.getState().push(input);

/** Curried helpers. */
toast.info = (title: string, description?: string): string =>
  useToastStore.getState().push({ tone: 'info', title, description });
toast.success = (title: string, description?: string): string =>
  useToastStore.getState().push({ tone: 'success', title, description });
toast.warning = (title: string, description?: string): string =>
  useToastStore.getState().push({ tone: 'warning', title, description });
toast.error = (title: string, description?: string): string =>
  useToastStore.getState().push({ tone: 'error', title, description });

interface UseToastApi {
  push: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

export const useToast = (): UseToastApi => {
  const push = useToastStore((state) => state.push);
  const dismiss = useToastStore((state) => state.dismiss);
  const clear = useToastStore((state) => state.clear);
  return { push, dismiss, clear };
};

export type { ToastTone };
