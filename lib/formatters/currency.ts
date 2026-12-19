import Decimal from 'decimal.js';

import {
  CURRENCY_CODE_MYR,
  CURRENCY_DECIMALS,
  CURRENCY_SYMBOL_MYR,
} from '@/lib/constants/malaysia';

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export type DecimalInput = Decimal.Value;

/**
 * Coerce any numeric-like value into a Decimal instance, gracefully handling
 * `null` / `undefined` / non-numeric strings without throwing.
 */
export const toDecimal = (input: DecimalInput | null | undefined): Decimal => {
  if (input === null || input === undefined || input === '') {
    return new Decimal(0);
  }
  if (typeof input === 'string' && !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(input.trim()))
    return new Decimal(0);
  const decimal = new Decimal(String(input));
  return decimal.isFinite() ? decimal : new Decimal(0);
};

/** Round a Decimal to invoice-standard precision (MYR → 2 dp). */
export const roundMyr = (value: DecimalInput): Decimal => {
  return toDecimal(value).toDecimalPlaces(CURRENCY_DECIMALS, Decimal.ROUND_HALF_UP);
};

/** Format a decimal amount as `"RM 1,234.50"` — symbol prefixed. */
export const formatMyr = (value: DecimalInput, options: { withSymbol?: boolean } = {}): string => {
  const { withSymbol = true } = options;
  const rounded = roundMyr(value);
  const formatted = new Intl.NumberFormat('en-MY', {
    minimumFractionDigits: CURRENCY_DECIMALS,
    maximumFractionDigits: CURRENCY_DECIMALS,
  }).format(rounded.toNumber());
  return withSymbol ? `${CURRENCY_SYMBOL_MYR} ${formatted}` : formatted;
};

/** ISO-style formatter for API payloads (`"1234.50"`, no grouping). */
export const serialiseMyr = (value: DecimalInput): string =>
  roundMyr(value).toFixed(CURRENCY_DECIMALS);

/** Currency code (useful for `<meta>` tags / analytics payloads). */
export const CURRENCY_CODE = CURRENCY_CODE_MYR;
