import type { ReactNode } from 'react';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  tone: ToastTone;
  title: ReactNode;
  description?: ReactNode;
  /** Auto-dismiss after `duration` ms. 0 = sticky. */
  duration: number;
}

export interface ToastInput {
  tone?: ToastTone;
  title: ReactNode;
  description?: ReactNode;
  duration?: number;
}

export interface ToastProviderProps {
  children: ReactNode;
}

export interface ToastHostProps {
  className?: string;
}
