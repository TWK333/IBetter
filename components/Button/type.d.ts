import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'ghost' | 'link' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonOwnProps {
  /** Visual variant. Defaults to `primary` (Royal Blue gradient CTA). */
  variant?: ButtonVariant;
  /** Sizing. Defaults to `md`. */
  size?: ButtonSize;
  /** Full-width stretch. */
  block?: boolean;
  /** Loading state (swaps right icon for spinner, disables click). */
  loading?: boolean;
  /** Inline leading icon. */
  iconLeft?: ReactNode;
  /** Inline trailing icon. */
  iconRight?: ReactNode;
  /** Analytics buttonId (data attribute). */
  buttonId?: string;
}

export type ButtonProps = ButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps>;
