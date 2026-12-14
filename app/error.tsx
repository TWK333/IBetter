'use client';

import { useEffect } from 'react';

import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

import { logger } from '@/lib/logger';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorBoundary = ({ error, reset }: ErrorBoundaryProps): JSX.Element => {
  useEffect(() => {
    logger.error('[error-boundary] caught unhandled error', {
      digest: error.digest,
      message: error.message,
    });
  }, [error]);

  return (
    <main className="error-container relative flex min-h-[70vh] items-center">
      <section className="container grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-ibi-fade-up">
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Something broke</p>
          <h1 className="mt-6 font-serif text-display-lg font-semibold text-ibi-ink-black">
            A stray exception <span className="ibi-text-gradient">slipped through.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ibi-ink-gray">
            The incident has been logged. You can try again, jump back to the Dashboard or retry the
            previous action.
          </p>

          {error.digest ? (
            <p className="ibi-tabular mt-4 text-xs uppercase tracking-[0.18em] text-ibi-ink-muted">
              Incident · {error.digest}
            </p>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={reset}
              className="group inline-flex items-center gap-2 rounded-full bg-ibi-gradient-primary px-6 py-3 text-sm font-semibold text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <Link href="/" className="ibi-underline-reveal text-sm font-medium text-ibi-ink-black">
              Back to Dashboard
            </Link>
          </div>
        </div>

        <aside
          className="animate-ibi-fade-up rounded-[28px] border border-ibi-line bg-ibi-bg-white p-10 shadow-ibi-card"
          style={{ animationDelay: '120ms' }}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ibi-bg-tint text-ibi-func-overdue">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-8 text-eyebrow uppercase text-ibi-ink-muted">What to do next</p>
          <ol className="mt-4 space-y-3 text-sm text-ibi-ink-gray">
            <li>
              <span className="font-serif font-semibold text-ibi-ink-black">1 · </span>
              Retry the action that triggered this page.
            </li>
            <li>
              <span className="font-serif font-semibold text-ibi-ink-black">2 · </span>
              If it recurs, note the incident id and share it with support.
            </li>
            <li>
              <span className="font-serif font-semibold text-ibi-ink-black">3 · </span>
              Drafts are preserved locally — your work is safe.
            </li>
          </ol>
        </aside>
      </section>
    </main>
  );
};

export default ErrorBoundary;
