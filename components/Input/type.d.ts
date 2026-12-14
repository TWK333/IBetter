import type { InputHTMLAttributes, ReactNode } from 'react';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputOwnProps {
  /** Optional label rendered above the field. */
  label?: ReactNode;
  /** Short helper text rendered below the field. */
  hint?: ReactNode;
  /** Error message — when present, renders in the overdue colour and replaces hint. */
  error?: ReactNode;
  /** Sizing. Defaults to `md`. */
  inputSize?: InputSize;
  /** Adornment rendered inside the control on the left. */
  leadingElement?: ReactNode;
  /** Adornment rendered inside the control on the right. */
  trailingElement?: ReactNode;
  /** Wrapper class override (outer <label>). */
  wrapperClassName?: string;
}

export type InputProps = InputOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof InputOwnProps | 'size'>;
