import { cn } from '@/lib/cn';

import {
  BUTTON_BASE_CLASS,
  BUTTON_LINK_SIZE_CLASS,
  BUTTON_SIZE_CLASS,
  BUTTON_VARIANT_CLASS,
} from './_config';
import type { ButtonSize, ButtonVariant } from './type';

interface ResolveParams {
  variant: ButtonVariant;
  size: ButtonSize;
  block: boolean;
  className?: string;
}

export const resolveButtonClass = ({ variant, size, block, className }: ResolveParams): string => {
  const sizeClass = variant === 'link' ? BUTTON_LINK_SIZE_CLASS[size] : BUTTON_SIZE_CLASS[size];
  return cn(
    BUTTON_BASE_CLASS,
    sizeClass,
    BUTTON_VARIANT_CLASS[variant],
    block && 'w-full',
    className,
  );
};
