'use client';

import { Eye, X } from 'lucide-react';

import { cn } from '@/lib/cn';

import { DRAWER_TRANSITION_MS } from './_config';
import { usePreviewDrawer } from './_hooks';
import type { PreviewDrawerProps } from './type';

const PreviewDrawer = ({ className, children }: PreviewDrawerProps): JSX.Element => {
  const { isOpen, isDesktop, open, close } = usePreviewDrawer();

  /* Desktop: render inline, no drawer chrome. */
  if (isDesktop) {
    return <div className={cn('ibi-preview-drawer--inline', className)}>{children}</div>;
  }

  return (
    <>
      {/* Floating trigger — 44×44 minimum tap target */}
      <button
        type="button"
        aria-label="Open preview"
        onClick={open}
        className="ibi-preview-drawer__trigger fixed bottom-20 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-ibi-gradient-primary text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-0.5 hover:shadow-ibi-cta-hover active:scale-95"
      >
        <Eye className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={close}
        className={cn(
          'ibi-preview-drawer__backdrop fixed inset-0 z-50 bg-ibi-ink-black/30 backdrop-blur-sm transition-opacity',
          isOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0',
        )}
        style={{ transitionDuration: `${DRAWER_TRANSITION_MS}ms` }}
      />

      {/* Drawer panel — slides from right */}
      <aside
        role="dialog"
        aria-label="Invoice preview"
        aria-modal="true"
        className={cn(
          'ibi-preview-drawer fixed inset-y-0 right-0 z-50 flex w-[min(85vw,480px)] flex-col bg-ibi-bg-white shadow-ibi-paper transition-transform',
          isOpen ? 'translate-x-0' : 'translate-x-full',
          className,
        )}
        style={{
          transitionDuration: `${DRAWER_TRANSITION_MS}ms`,
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-ibi-line px-5">
          <span className="text-eyebrow uppercase text-ibi-ink-muted">Preview</span>
          <button
            type="button"
            aria-label="Close preview"
            onClick={close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ibi-ink-muted transition-colors duration-300 hover:bg-ibi-bg-soft hover:text-ibi-ink-black"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
      </aside>
    </>
  );
};

export default PreviewDrawer;
