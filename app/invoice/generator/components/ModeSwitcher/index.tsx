'use client';

import { cn } from '@/lib/cn';

import { MODE_OPTIONS } from './_config';
import { useModeSwitcher } from './_hooks';
import type { ModeSwitcherProps } from './type';

const ModeSwitcher = ({ className }: ModeSwitcherProps): JSX.Element => {
  const { mode, switchTo } = useModeSwitcher();

  return (
    <div
      role="tablist"
      aria-label="Generator mode"
      className={cn(
        'ibi-mode-switcher relative grid w-full grid-cols-2 gap-1 rounded-full border border-ibi-line bg-ibi-bg-white p-1 shadow-[0_1px_0_rgba(15,23,42,0.02)] sm:w-auto',
        className,
      )}
    >
      {MODE_OPTIONS.map((option) => {
        const isActive = option.value === mode;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-button-id={option.buttonId}
            onClick={() => switchTo(option.value, option.buttonId)}
            className={cn(
              'ibi-mode-switcher__option relative z-10 flex min-h-[44px] flex-col items-start gap-0.5 rounded-full px-5 py-2.5 text-left transition-colors duration-500 ease-ibi-emphasized',
              isActive ? 'text-white' : 'text-ibi-ink-gray hover:text-ibi-ink-black',
            )}
          >
            {isActive ? (
              <span
                aria-hidden="true"
                className="ibi-mode-switcher__indicator absolute inset-0 -z-10 rounded-full bg-ibi-gradient-primary shadow-ibi-cta"
              />
            ) : null}
            <span className="font-serif text-sm font-semibold leading-none">{option.label}</span>
            <span
              className={cn(
                'text-[11px] leading-tight',
                isActive ? 'text-white/85' : 'text-ibi-ink-muted',
              )}
            >
              {option.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default ModeSwitcher;
