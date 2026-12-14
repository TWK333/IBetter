import Decimal from 'decimal.js';

import { toDecimal } from './currency';

/**
 * Convert an MYR monetary value into its English word representation, used by
 * Malaysian invoices as the "Amount in Words" line, e.g.
 *   `1234.50` → `"One Thousand Two Hundred Thirty Four Ringgit and Fifty Sen Only"`
 *
 * Deliberately ASCII, capitalised per word, no punctuation. Handles up to
 * 999,999,999,999 (trillion boundary) which is sufficient for invoice totals.
 */

const UNITS: readonly string[] = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS: readonly string[] = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const SCALES: readonly { readonly value: number; readonly label: string }[] = [
  { value: 1_000_000_000, label: 'Billion' },
  { value: 1_000_000, label: 'Million' },
  { value: 1_000, label: 'Thousand' },
  { value: 100, label: 'Hundred' },
];

const convertUnder100 = (num: number): string => {
  if (num < 20) return UNITS[num];
  const tens = Math.floor(num / 10);
  const remainder = num % 10;
  return remainder === 0 ? TENS[tens] : `${TENS[tens]} ${UNITS[remainder]}`;
};

const convertIntegerPart = (input: number): string => {
  if (input === 0) return UNITS[0];

  let remaining = input;
  const parts: string[] = [];

  for (const { value, label } of SCALES) {
    if (remaining >= value) {
      const quotient = Math.floor(remaining / value);
      remaining = remaining % value;
      const prefix = value === 100 ? UNITS[quotient] : convertIntegerPart(quotient);
      parts.push(`${prefix} ${label}`);
    }
  }

  if (remaining > 0) {
    parts.push(convertUnder100(remaining));
  }

  return parts.join(' ').trim();
};

export const numberToWordsMyr = (input: Decimal.Value): string => {
  const decimal = toDecimal(input).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const integerPart = decimal.floor().toNumber();
  const fractional = decimal.minus(decimal.floor()).times(100).round().toNumber();

  const ringgitWords = convertIntegerPart(integerPart);
  const senWords = fractional > 0 ? convertUnder100(fractional) : '';

  const ringgit = `${ringgitWords} Ringgit`;
  const sen = senWords ? ` and ${senWords} Sen` : '';
  return `${ringgit}${sen} Only`;
};
