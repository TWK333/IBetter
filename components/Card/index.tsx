'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/cn';

import type { CardProps, CardVariant } from './type';

const VARIANT_CLASS: Readonly<Record<CardVariant, string>> = {
  solid: 'bg-ibi-bg-white border border-ibi-line',
  soft: 'bg-ibi-bg-soft border border-transparent',
  outline: 'bg-transparent border border-ibi-line',
};

const Card = forwardRef<HTMLElement, CardProps>((props, ref) => {
  const {
    variant = 'solid',
    interactive = false,
    accent = false,
    eyebrow,
    title,
    description,
    footer,
    className,
    children,
    ...rest
  } = props;

  return (
    <article
      ref={ref}
      data-accent={accent || undefined}
      className={cn(
        'ibi-card relative overflow-hidden rounded-3xl p-7 shadow-ibi-card',
        'transition-all duration-500 ease-ibi-emphasized',
        VARIANT_CLASS[variant],
        interactive && 'hover:-translate-y-[2px] hover:shadow-ibi-card-hover',
        className,
      )}
      {...rest}
    >
      {accent ? (
        <span
          aria-hidden="true"
          className="ibi-card__accent pointer-events-none absolute left-0 top-6 h-10 w-[3px] rounded-r-full bg-ibi-gradient-primary"
        />
      ) : null}

      {(eyebrow || title || description) && (
        <header className="ibi-card__header mb-5">
          {eyebrow ? (
            <p className="ibi-card__eyebrow text-eyebrow uppercase text-ibi-ink-muted">{eyebrow}</p>
          ) : null}
          {title ? (
            <h3 className="ibi-card__title mt-2 font-serif text-2xl font-semibold text-ibi-ink-black">
              {title}
            </h3>
          ) : null}
          {description ? (
            <p className="ibi-card__description mt-2 text-sm leading-relaxed text-ibi-ink-gray">
              {description}
            </p>
          ) : null}
        </header>
      )}

      {children ? <div className="ibi-card__body">{children}</div> : null}

      {footer ? (
        <footer className="ibi-card__footer mt-6 border-t border-ibi-line pt-5">{footer}</footer>
      ) : null}
    </article>
  );
});

Card.displayName = 'Card';

export default Card;
