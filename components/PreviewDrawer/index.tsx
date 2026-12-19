'use client';

import { useRef } from 'react';
import { Eye, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { usePreviewDrawer } from './_hooks';
import type { PreviewDrawerProps } from './type';

export default function PreviewDrawer({ className, children }: PreviewDrawerProps) {
  const { isDesktop, open, close } = usePreviewDrawer();
  const dialog = useRef<HTMLDialogElement>(null);
  if (isDesktop) return <div className={cn('min-w-0', className)}>{children}</div>;
  return (
    <>
      <button
        type="button"
        aria-label="Open preview"
        onClick={() => {
          dialog.current?.showModal();
          open();
        }}
        className="fixed bottom-4 right-4 z-40 flex h-11 items-center gap-2 rounded-full bg-ibi-primary-deep px-4 text-sm font-bold text-white shadow-ibi-paper"
      >
        <Eye size={16} />
        Preview
      </button>
      <dialog
        aria-label="Invoice preview"
        ref={dialog}
        onClose={close}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className={cn(
          'fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-dvh w-full max-w-[520px] bg-ibi-bg-soft text-ibi-ink-black backdrop:bg-ibi-ink-black/40 open:flex open:flex-col',
          className,
        )}
      >
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-ibi-line bg-white px-5 font-bold">
          Preview
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => dialog.current?.close()}
            className="grid h-11 w-11 place-items-center rounded-full hover:bg-ibi-bg-tint"
          >
            <X size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain p-4">{children}</div>
      </dialog>
    </>
  );
}
