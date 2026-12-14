import type { HTMLAttributes, ReactNode } from 'react';

export interface EmptyStateOwnProps {
  icon?: ReactNode;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Primary CTA slot. */
  action?: ReactNode;
  /** Secondary/neutral slot, typically a ghost button. */
  secondaryAction?: ReactNode;
}

export type EmptyStateProps = EmptyStateOwnProps & HTMLAttributes<HTMLDivElement>;
