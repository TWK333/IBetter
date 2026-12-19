'use client';

import { cn } from '@/lib/cn';
import { PROGRESS_STAGES } from './_config';
import type { ProgressRailProps } from './type';

export default function ProgressRail({ current, onSelect, className }: ProgressRailProps) {
  return (
    <nav aria-label="Invoice sections" className={className}>
      <ol className="grid grid-cols-5">
        {PROGRESS_STAGES.map(({ id, label }, index) => {
          const active = id === current;
          return (
            <li key={id}>
              <button
                type="button"
                disabled={!onSelect}
                onClick={() => onSelect?.(id)}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'flex w-full flex-col items-center gap-2 rounded-lg py-1 text-xs font-medium hover:bg-ibi-bg-soft sm:flex-row sm:justify-center sm:gap-3 sm:text-sm',
                  active ? 'text-ibi-primary' : 'text-ibi-ink-muted',
                )}
              >
                <span
                  className={cn(
                    'grid h-7 w-7 place-items-center rounded-full border text-xs font-bold',
                    active
                      ? 'border-ibi-primary bg-ibi-primary text-white'
                      : 'border-ibi-line-strong',
                  )}
                >
                  {index + 1}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
