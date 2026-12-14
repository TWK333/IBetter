import type { ButtonSize, ButtonVariant } from './type';

export const BUTTON_BASE_CLASS =
  'ibi-button relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-500 ease-ibi-emphasized focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ibi-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-ibi-bg-white disabled:cursor-not-allowed disabled:opacity-50';

export const BUTTON_VARIANT_CLASS: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'bg-ibi-gradient-primary text-white shadow-ibi-cta hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover',
  ghost:
    'border border-ibi-line bg-ibi-bg-white text-ibi-ink-black hover:border-ibi-primary hover:text-ibi-primary-deep hover:shadow-ibi-card',
  link: 'ibi-underline-reveal !rounded-none bg-transparent px-0 py-0 font-medium text-ibi-ink-black shadow-none',
  danger:
    'bg-ibi-func-overdue text-white shadow-[0_8px_20px_rgba(220,38,38,0.28)] hover:-translate-y-[1px] hover:shadow-[0_10px_28px_rgba(220,38,38,0.38)]',
};

export const BUTTON_SIZE_CLASS: Readonly<Record<ButtonSize, string>> = {
  sm: 'h-9 px-4 text-xs tracking-wide',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-[15px]',
};

/** Size-specific overrides when variant is `link` (no height/padding). */
export const BUTTON_LINK_SIZE_CLASS: Readonly<Record<ButtonSize, string>> = {
  sm: 'h-auto text-xs',
  md: 'h-auto text-sm',
  lg: 'h-auto text-base',
};
