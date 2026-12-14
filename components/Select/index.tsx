'use client';

import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/cn';

import { SELECT_SIZE_CLASS } from './_util';
import type { SelectProps } from './type';

const SelectInner = <TValue extends string | number>(
  props: SelectProps<TValue>,
  ref: React.Ref<HTMLSelectElement>,
): JSX.Element => {
  const {
    label,
    hint,
    error,
    options,
    placeholder,
    selectSize = 'md',
    wrapperClassName,
    className,
    id,
    disabled,
    required,
    ...rest
  } = props;

  const autoId = useId();
  const fieldId = id ?? `ibi-select-${autoId}`;
  const hasError = Boolean(error);
  const describedById = hasError ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <label
      htmlFor={fieldId}
      className={cn('ibi-select-field flex flex-col gap-2', wrapperClassName)}
    >
      {label ? (
        <span className="ibi-select-field__label text-eyebrow uppercase text-ibi-ink-muted">
          {label}
          {required ? <span className="ml-1 text-ibi-func-overdue">*</span> : null}
        </span>
      ) : null}

      <span
        data-error={hasError || undefined}
        data-disabled={disabled || undefined}
        className={cn(
          'ibi-select-field__control group relative flex items-center rounded-xl border bg-ibi-bg-white px-4',
          'border-ibi-line shadow-[0_1px_0_rgba(15,23,42,0.02)]',
          'transition-all duration-300 ease-ibi-emphasized',
          'focus-within:border-ibi-primary focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.10)]',
          'hover:border-ibi-line-strong',
          hasError &&
            'border-ibi-func-overdue focus-within:!border-ibi-func-overdue focus-within:!shadow-[0_0_0_4px_rgba(220,38,38,0.10)]',
          disabled && 'cursor-not-allowed bg-ibi-bg-soft opacity-70',
          SELECT_SIZE_CLASS[selectSize],
        )}
      >
        <select
          ref={ref}
          id={fieldId}
          disabled={disabled}
          required={required}
          aria-invalid={hasError || undefined}
          aria-describedby={describedById}
          className={cn(
            'ibi-select-field__input h-full w-full min-w-0 appearance-none bg-transparent text-ibi-ink-black',
            'cursor-pointer outline-none focus:outline-none',
            'disabled:cursor-not-allowed',
            className,
          )}
          {...rest}
        >
          {placeholder ? (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={String(option.value)} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>

        <span
          aria-hidden="true"
          className="ibi-select-field__chevron pointer-events-none absolute right-4 flex h-4 w-4 items-center justify-center text-ibi-ink-muted transition-transform duration-300 group-focus-within:text-ibi-primary"
        >
          <ChevronDown className="h-4 w-4" />
        </span>
      </span>

      {hasError ? (
        <span
          id={`${fieldId}-error`}
          className="ibi-select-field__error text-xs text-ibi-func-overdue"
        >
          {error}
        </span>
      ) : hint ? (
        <span id={`${fieldId}-hint`} className="ibi-select-field__hint text-xs text-ibi-ink-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );
};

const Select = forwardRef(SelectInner) as <TValue extends string | number = string>(
  props: SelectProps<TValue> & { ref?: React.Ref<HTMLSelectElement> },
) => JSX.Element;

export default Select;
