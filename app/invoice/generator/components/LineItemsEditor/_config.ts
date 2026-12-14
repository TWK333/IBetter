import { SST_RATES } from '@/lib/constants/malaysia';

import type { SelectOption } from '@/components/Select/type';

export const SST_SELECT_OPTIONS: readonly SelectOption<number>[] = SST_RATES.map((rate) => ({
  value: rate.value,
  label: rate.label,
}));

/** Max columns used when the compact prop is false. */
export const LINE_ITEM_GRID_CLASS =
  'grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.5fr)_minmax(0,0.6fr)_minmax(0,0.5fr)_minmax(0,0.5fr)_minmax(0,0.7fr)_auto] gap-3 items-end';
