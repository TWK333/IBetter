import type { ReactNode, SelectHTMLAttributes } from 'react';

export interface SelectOption<TValue extends string | number = string> {
  value: TValue;
  label: string;
  disabled?: boolean;
}

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOwnProps<TValue extends string | number = string> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  options: readonly SelectOption<TValue>[];
  selectSize?: SelectSize;
  placeholder?: string;
  wrapperClassName?: string;
}

export type SelectProps<TValue extends string | number = string> = SelectOwnProps<TValue> &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, keyof SelectOwnProps<TValue> | 'size' | 'children'>;
