'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/cn';

import type { EmptyStateProps } from './type';

const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>((props, ref) => {
  const { icon, eyebrow, title, description, action, secondaryAction, className, ...rest } = props;

  return (
    <div
      ref={ref}
      className={cn(
        'ibi-empty-state bg-ibi-bg-soft/60 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ibi-line px-8 py-14 text-center',
        className,
      )}
      {...rest}
    >
      {icon ? (
        <div className="ibi-empty-state__icon flex h-14 w-14 items-center justify-center rounded-2xl bg-ibi-bg-tint text-ibi-primary">
          {icon}
        </div>
      ) : null}

      {eyebrow ? (
        <p className="ibi-empty-state__eyebrow mt-8 text-eyebrow uppercase text-ibi-ink-muted">
          {eyebrow}
        </p>
      ) : null}

      <h3 className="ibi-empty-state__title mt-3 max-w-md font-serif text-2xl font-semibold text-ibi-ink-black">
        {title}
      </h3>

      {description ? (
        <p className="ibi-empty-state__description mt-3 max-w-md text-sm leading-relaxed text-ibi-ink-gray">
          {description}
        </p>
      ) : null}

      {action || secondaryAction ? (
        <div className="ibi-empty-state__actions mt-8 flex flex-wrap items-center justify-center gap-4">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
});

EmptyState.displayName = 'EmptyState';

export default EmptyState;
