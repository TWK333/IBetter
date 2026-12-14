import { APP_LOCALE_DEFAULT } from '@/lib/constants/app';

export type DateInput = Date | string | number | null | undefined;

/** Coerce any date-like input into a `Date`, returning `null` on failure. */
export const toDate = (input: DateInput): Date | null => {
  if (input === null || input === undefined || input === '') return null;
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Display-friendly date, e.g. `"02 May 2026"`. */
export const formatDateLong = (input: DateInput, locale = APP_LOCALE_DEFAULT): string => {
  const date = toDate(input);
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

/** Compact date, e.g. `"02/05/2026"`. */
export const formatDateShort = (input: DateInput, locale = APP_LOCALE_DEFAULT): string => {
  const date = toDate(input);
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

/** ISO date (YYYY-MM-DD), suitable for Prisma/API payloads. */
export const toIsoDate = (input: DateInput): string | null => {
  const date = toDate(input);
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Compute a due date from an issue date + payment-term days. */
export const computeDueDate = (issueDate: DateInput, paymentTermDays: number): Date | null => {
  const base = toDate(issueDate);
  if (!base) return null;
  const due = new Date(base);
  due.setDate(due.getDate() + paymentTermDays);
  return due;
};
