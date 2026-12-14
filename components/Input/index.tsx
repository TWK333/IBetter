'use client';

import { forwardRef, useId } from 'react';

import { cn } from '@/lib/cn';

import { INPUT_SIZE_CLASS } from './_util';
import type { InputProps } from './type';

const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  const {
    label,
    hint,
    error,
    inputSize = 'md',
    leadingElement,
    trailingElement,
    wrapperClassName,
    className,
    id,
    disabled,
    required,
    ...rest
  } = props;

  const autoId = useId();
  const fieldId = id ?? `ibi-input-${autoId}`;
  const hasError = Boolean(error);
  const describedById = hasError ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <label
      htmlFor={fieldId}
      className={cn('ibi-input-field flex flex-col gap-2', wrapperClassName)}
    >
      {label ? (
        <span className="ibi-input-field__label text-eyebrow uppercase text-ibi-ink-muted">
          {label}
          {required ? <span className="ml-1 text-ibi-func-overdue">*</span> : null}
        </span>
      ) : null}

      <span
        data-error={hasError || undefined}
        data-disabled={disabled || undefined}
        className={cn(
          'ibi-input-field__control group relative flex items-center gap-2 rounded-xl border bg-ibi-bg-white px-4',
          'border-ibi-line shadow-[0_1px_0_rgba(15,23,42,0.02)]',
          'transition-all duration-300 ease-ibi-emphasized',
          'focus-within:border-ibi-primary focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.10)]',
          'hover:border-ibi-line-strong',
          hasError &&
            'border-ibi-func-overdue focus-within:!border-ibi-func-overdue focus-within:!shadow-[0_0_0_4px_rgba(220,38,38,0.10)]',
          disabled && 'cursor-not-allowed bg-ibi-bg-soft opacity-70',
          INPUT_SIZE_CLASS[inputSize],
        )}
      >
        {leadingElement ? (
          <span className="ibi-input-field__leading flex items-center text-ibi-ink-muted">
            {leadingElement}
          </span>
        ) : null}

        <input
          ref={ref}
          id={fieldId}
          disabled={disabled}
          required={required}
          aria-invalid={hasError || undefined}
          aria-describedby={describedById}
          className={cn(
            'ibi-input-field__input h-full min-w-0 flex-1 bg-transparent text-ibi-ink-black placeholder:text-ibi-ink-muted',
            'outline-none ring-0 focus:outline-none focus:ring-0',
            'disabled:cursor-not-allowed',
            className,
          )}
          {...rest}
        />

        {trailingElement ? (
          <span className="ibi-input-field__trailing flex items-center text-ibi-ink-muted">
            {trailingElement}
          </span>
        ) : null}
      </span>

      {hasError ? (
        <span
          id={`${fieldId}-error`}
          className="ibi-input-field__error text-xs text-ibi-func-overdue"
        >
          {error}
        </span>
      ) : hint ? (
        <span id={`${fieldId}-hint`} className="ibi-input-field__hint text-xs text-ibi-ink-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );
});

Input.displayName = 'Input';

export default Input;
