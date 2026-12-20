/**
 * Parses non-negative dollar amounts formatted as "$<whole dollars>.<two digits>".
 * Surrounding whitespace is allowed; separators, other currencies, and negatives are not.
 */
export function parseCurrencyToCents(value: string): number {
  const match = /^\$(\d+)\.(\d{2})$/.exec(value.trim());
  if (!match) {
    throw new Error(
      `Invalid currency amount: "${value}". Expected "$<whole dollars>.<two digits>", for example "$12.34".`,
    );
  }

  const wholeDollars = Number(match[1]);
  const fractionalCents = Number(match[2]);
  const totalCents = wholeDollars * 100 + fractionalCents;
  if (!Number.isSafeInteger(totalCents)) {
    throw new Error(`Currency amount exceeds safe integer precision: "${value}"`);
  }

  return totalCents;
}

/**
 * Converts a non-negative dollar amount to cents using Math.round(value * 100).
 * Math.round rounds the resulting binary floating-point number; it does not
 * guarantee mathematically exact decimal half-up rounding. For example, 1.005
 * may be represented so that multiplying by 100 yields a value just below 100.5,
 * producing 100 cents. Use parseCurrencyToCents for exact decimal-text parsing.
 */
export function dollarsToCents(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Dollar amount must be finite: ${value}`);
  }
  if (value < 0) {
    throw new Error(`Dollar amount must not be negative: ${value}`);
  }

  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new Error(
      `Dollar amount exceeds safe integer precision when converted to cents: ${value}`,
    );
  }

  return cents;
}

/**
 * Converts a non-negative, safe integer number of cents to dollars.
 * The returned JavaScript number may not represent the decimal fraction exactly.
 */
export function centsToDollars(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Cent amount must be finite: ${value}`);
  }
  if (!Number.isInteger(value)) {
    throw new Error(`Cent amount must be an integer: ${value}`);
  }
  if (!Number.isSafeInteger(value)) {
    throw new Error(`Cent amount exceeds safe integer precision: ${value}`);
  }
  if (value < 0) {
    throw new Error(`Cent amount must not be negative: ${value}`);
  }

  return value / 100;
}
