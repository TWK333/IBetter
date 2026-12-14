/**
 * Malaysia-specific constants for invoice issuance.
 *
 * Keep this file pure — no runtime side effects. Values here are referenced by
 * validators, formatters, form configs and PDF templates.
 */

export const CURRENCY_CODE_MYR = 'MYR' as const;
export const CURRENCY_SYMBOL_MYR = 'RM' as const;
export const COUNTRY_CODE_MY = 'MY' as const;

/** Payment term presets (days). */
export const PAYMENT_TERMS_DAYS = [0, 7, 14, 30, 45, 60] as const;
export type PaymentTermDays = (typeof PAYMENT_TERMS_DAYS)[number];

/** SST rate catalogue — current statutory options at time of writing. */
export const SST_RATES = [
  { value: 0, label: 'Exempt (0%)' },
  { value: 6, label: 'Standard (6%)' },
  { value: 8, label: 'Service (8%)' },
] as const;

export type SstRate = (typeof SST_RATES)[number]['value'];

/** Valid SST rate list (purely the numbers) — used by Zod validators. */
export const SST_RATE_VALUES = SST_RATES.map((rate) => rate.value) as readonly SstRate[];

/** Display labels keyed by rate. */
export const SST_RATE_LABEL_BY_VALUE: Readonly<Record<SstRate, string>> = Object.freeze({
  0: 'Exempt (0%)',
  6: 'Standard (6%)',
  8: 'Service (8%)',
});

/** Number of decimal places for monetary fields in MYR. */
export const CURRENCY_DECIMALS = 2 as const;

/**
 * Regex for SSM (Companies Commission of Malaysia) registration numbers.
 * Accepts both legacy format (e.g. 123456-X) and new 12-digit format.
 */
export const SSM_REGISTRATION_REGEX = /^(\d{6}-[A-Z]|\d{12})$/;

/**
 * SST registration number — typically "W10-1234-56789012" style. We keep
 * validation lenient and only enforce the alphanumeric / dash skeleton.
 */
export const SST_REGISTRATION_REGEX = /^[A-Z0-9][A-Z0-9-]{5,24}$/;

/** LHDN Tax Identification Number (TIN) — new format prefix "IG" or "C". */
export const TIN_REGEX = /^(C|IG|EI|PT|TA|TN|TR|CS)\d{6,13}$/i;
