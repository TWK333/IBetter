/**
 * Thin logging facade for IBetter.
 *
 * - Development: everything goes to the console with an `[ibi]` prefix.
 * - Production: only errors are surfaced, warn/info/debug are dropped.
 * - Never log raw PII (tax numbers, full SSM, bank accounts). Callers should
 *   redact before passing values in; helpers are offered below.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const PREFIX = '[ibi]';

const isDev = process.env.NODE_ENV !== 'production';

const shouldEmit = (level: LogLevel): boolean => {
  if (level === 'error') return true;
  return isDev;
};

const emit = (level: LogLevel, message: string, meta?: unknown): void => {
  if (!shouldEmit(level)) return;

  const args: unknown[] = [PREFIX, message];
  if (meta !== undefined) {
    args.push(meta);
  }

  switch (level) {
    case 'error':
      console.error(...args);
      break;
    case 'warn':
      console.warn(...args);
      break;
    case 'info':
      console.info(...args);
      break;
    default:
      console.debug(...args);
  }
};

export const logger = {
  debug: (message: string, meta?: unknown): void => emit('debug', message, meta),
  info: (message: string, meta?: unknown): void => emit('info', message, meta),
  warn: (message: string, meta?: unknown): void => emit('warn', message, meta),
  error: (message: string, meta?: unknown): void => emit('error', message, meta),
};

/**
 * Redact sensitive strings for logging — keeps the first and last 2 characters
 * so you can still correlate entries.
 */
export const redact = (value: string | null | undefined): string => {
  if (!value) return '';
  if (value.length <= 4) return '••';
  return `${value.slice(0, 2)}••${value.slice(-2)}`;
};
