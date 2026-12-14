import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'solid' | 'soft' | 'outline';

export interface CardOwnProps {
  variant?: CardVariant;
  /** Adds hover lift + shadow transition. */
  interactive?: boolean;
  /** Optional left accent bar (e.g. active section). */
  accent?: boolean;
  /** Editorial eyebrow rendered above title. */
  eyebrow?: ReactNode;
  /** Serif heading. */
  title?: ReactNode;
  /** Sans supporting copy. */
  description?: ReactNode;
  /** Slot rendered inside the footer, below children. */
  footer?: ReactNode;
}

export type CardProps = CardOwnProps & HTMLAttributes<HTMLElement>;
