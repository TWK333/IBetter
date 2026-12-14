/** Accept only decimal-friendly inputs — digits, single dot, optional leading minus. */
export const sanitizeNumericInput = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  const match = trimmed.match(/^-?\d*(\.\d*)?/);
  return match ? match[0] : '';
};
