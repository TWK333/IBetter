import type { ToastTone } from './type';

export const TOAST_DEFAULT_DURATION_MS = 4000 as const;
export const TOAST_MAX_VISIBLE = 4 as const;

export const TOAST_TONE_CLASS: Readonly<Record<ToastTone, string>> = {
  info: 'border-l-ibi-func-info',
  success: 'border-l-ibi-func-paid',
  warning: 'border-l-ibi-func-pending',
  error: 'border-l-ibi-func-overdue',
};

export const TOAST_TONE_ICON_CLASS: Readonly<Record<ToastTone, string>> = {
  info: 'text-ibi-func-info',
  success: 'text-ibi-func-paid',
  warning: 'text-ibi-func-pending',
  error: 'text-ibi-func-overdue',
};
