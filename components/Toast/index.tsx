'use client';

import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

import { cn } from '@/lib/cn';

import { TOAST_TONE_CLASS, TOAST_TONE_ICON_CLASS } from './_config';
import { useToastStore } from './_hooks';
import type { ToastHostProps, ToastTone } from './type';

const TONE_ICON: Readonly<Record<ToastTone, typeof Info>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};

const ToastHost = ({ className }: ToastHostProps): JSX.Element => {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div
      role="region"
      aria-label="Notifications"
      className={cn(
        'ibi-toast-host pointer-events-none fixed bottom-6 right-6 z-50 flex w-full max-w-sm flex-col gap-3',
        className,
      )}
    >
      {toasts.map((toast) => {
        const ToneIcon = TONE_ICON[toast.tone];
        return (
          <article
            key={toast.id}
            role="status"
            aria-live="polite"
            className={cn(
              'ibi-toast pointer-events-auto flex items-start gap-3 rounded-2xl border border-ibi-line bg-ibi-bg-white p-4 pr-3 shadow-ibi-card',
              'animate-ibi-fade-up border-l-4',
              TOAST_TONE_CLASS[toast.tone],
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'ibi-toast__icon mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center',
                TOAST_TONE_ICON_CLASS[toast.tone],
              )}
            >
              <ToneIcon className="h-5 w-5" />
            </span>

            <div className="ibi-toast__body min-w-0 flex-1">
              <p className="ibi-toast__title font-serif text-base font-semibold text-ibi-ink-black">
                {toast.title}
              </p>
              {toast.description ? (
                <p className="ibi-toast__description mt-1 text-sm leading-relaxed text-ibi-ink-gray">
                  {toast.description}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="ibi-toast__close -mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ibi-ink-muted transition-colors duration-200 hover:bg-ibi-bg-soft hover:text-ibi-ink-black"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </article>
        );
      })}
    </div>
  );
};

export default ToastHost;
