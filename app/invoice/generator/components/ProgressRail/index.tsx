'use client';

import { cn } from '@/lib/cn';

import { PROGRESS_STAGES } from './_config';
import { progressPercent, stageIndex } from './_util';
import type { ProgressRailProps } from './type';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'] as const;

const ProgressRail = ({
  current,
  completed = [],
  onSelect,
  className,
}: ProgressRailProps): JSX.Element => {
  const currentIndex = stageIndex(current);
  const percent = progressPercent(current);

  return (
    <div className={cn('ibi-progress-rail w-full', className)}>
      <div className="ibi-progress-rail__track relative h-[2px] w-full overflow-hidden rounded-full bg-ibi-line">
        <span
          aria-hidden="true"
          className="ibi-progress-rail__fill absolute left-0 top-0 h-full bg-ibi-gradient-primary transition-[width] duration-700 ease-ibi-emphasized"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ol className="ibi-progress-rail__steps mt-5 flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0" role="list">
        {PROGRESS_STAGES.map((stage, index) => {
          const isCurrent = stage.id === current;
          const isComplete = completed.includes(stage.id) || index < currentIndex;
          const interactive = Boolean(onSelect);

          return (
            <li
              key={stage.id}
              className="ibi-progress-rail__step flex shrink-0 items-baseline gap-2 sm:shrink sm:gap-3"
            >
              <button
                type="button"
                disabled={!interactive}
                onClick={interactive ? (): void => onSelect?.(stage.id) : undefined}
                data-active={isCurrent || undefined}
                data-complete={isComplete || undefined}
                className={cn(
                  'ibi-progress-rail__numeral flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold sm:h-7 sm:w-7',
                  'transition-colors duration-300',
                  isCurrent &&
                    'border-ibi-primary bg-ibi-gradient-primary text-white shadow-ibi-cta',
                  !isCurrent && isComplete && 'border-ibi-primary text-ibi-primary',
                  !isCurrent && !isComplete && 'border-ibi-line text-ibi-ink-muted',
                  interactive && 'hover:border-ibi-primary hover:text-ibi-primary-deep',
                  !interactive && 'cursor-default',
                )}
              >
                {ROMAN_NUMERALS[index] ?? index + 1}
              </button>
              <span
                className={cn(
                  'ibi-progress-rail__label truncate font-serif text-sm',
                  isCurrent ? 'text-ibi-ink-black' : 'text-ibi-ink-muted',
                )}
              >
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ProgressRail;
