'use client';

import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

import { resolveButtonClass } from './_util';
import type { ButtonProps } from './type';

const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const {
    variant = 'primary',
    size = 'md',
    block = false,
    loading = false,
    iconLeft,
    iconRight,
    buttonId,
    className,
    disabled,
    children,
    type = 'button',
    ...rest
  } = props;

  const resolvedClass = resolveButtonClass({ variant, size, block, className });

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      data-button-id={buttonId}
      data-loading={loading || undefined}
      className={resolvedClass}
      {...rest}
    >
      {iconLeft && !loading ? (
        <span
          className="ibi-button__icon-left flex h-4 w-4 items-center justify-center"
          aria-hidden="true"
        >
          {iconLeft}
        </span>
      ) : null}

      <span className="ibi-button__label inline-flex items-center">{children}</span>

      {loading ? (
        <Loader2
          className="ibi-button__spinner h-4 w-4 animate-spin"
          aria-label="Loading"
          aria-hidden="false"
        />
      ) : iconRight ? (
        <span
          className="ibi-button__icon-right flex h-4 w-4 items-center justify-center"
          aria-hidden="true"
        >
          {iconRight}
        </span>
      ) : null}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
