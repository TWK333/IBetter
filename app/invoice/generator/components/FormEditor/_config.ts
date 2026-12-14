import { PAYMENT_TERMS_DAYS } from '@/lib/constants/malaysia';

import type { SelectOption } from '@/components/Select/type';

export const PAYMENT_TERM_OPTIONS: readonly SelectOption<number>[] = PAYMENT_TERMS_DAYS.map(
  (days) => ({
    value: days,
    label: days === 0 ? 'Due on receipt' : `Net ${days}`,
  }),
);
