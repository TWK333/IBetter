'use client';

import { cn } from '@/lib/cn';

import { MODE_OPTIONS } from './_config';
import { useModeSwitcher } from './_hooks';
import type { ModeSwitcherProps } from './type';

const ModeSwitcher = ({ className }: ModeSwitcherProps): JSX.Element => {
  const { mode, switchTo } = useModeSwitcher();

  return (
    <div
      role="group"
      aria-label="Generator mode"
      className={cn(
        'ibi-mode-switcher relative grid w-full grid-cols-2 gap-1 rounded-xl border border-ibi-line bg-ibi-bg-white p-1 shadow-[0_1px_0_rgba(15,23,42,0.02)] sm:w-auto',
        className,
      )}
    >
      {MODE_OPTIONS.map((option) => {
        const isActive = option.value === mode;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            data-button-id={option.buttonId}
            onClick={() => switchTo(option.value, option.buttonId)}
            className={cn(
              'ibi-mode-switcher__option relative z-10 flex min-h-[44px] flex-col items-center gap-0.5 rounded-xl px-5 py-2.5 text-left transition-colors duration-500 ease-ibi-emphasized',
              isActive ? 'bg-ibi-primary text-white' : 'text-ibi-ink-gray hover:text-ibi-ink-black',
            )}
          >
            <span className="my-auto text-sm font-semibold">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ModeSwitcher;
