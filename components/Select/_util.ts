import type { SelectSize } from './type';

export const SELECT_SIZE_CLASS: Readonly<Record<SelectSize, string>> = {
  sm: 'h-9 pr-9 text-xs',
  md: 'h-11 pr-10 text-sm',
  lg: 'h-12 pr-11 text-base',
};
