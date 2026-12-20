import { expect, test } from '@playwright/test';
import {
  centsToDollars,
  dollarsToCents,
  parseCurrencyToCents,
} from '../../utils/money';

test.describe('money utility', { tag: '@unit' }, () => {
  test('parses valid dollar currency amounts to cents', () => {
    expect(parseCurrencyToCents('$12.34')).toBe(1234);
    expect(parseCurrencyToCents('$0.05')).toBe(5);
    expect(parseCurrencyToCents('$123.00')).toBe(12300);
  });

  test('accepts zero and surrounding whitespace', () => {
    expect(parseCurrencyToCents('$0.00')).toBe(0);
    expect(parseCurrencyToCents(' \t$12.34\n')).toBe(1234);
  });

  test('rejects malformed or unsupported currency formats', () => {
    for (const value of [
      '$12',
      '$12.345',
      '$1,234.56',
      '-$1.00',
      '$-1.00',
      '€1.00',
      '$1.00 USD',
    ]) {
      expect(() => parseCurrencyToCents(value)).toThrow(/Invalid currency amount/);
    }
  });

  test('requires a dollar symbol', () => {
    expect(() => parseCurrencyToCents('12.34')).toThrow(/Invalid currency amount/);
  });

  test('requires exactly two decimal places', () => {
    for (const value of ['$1', '$1.2', '$1.234']) {
      expect(() => parseCurrencyToCents(value)).toThrow(/Invalid currency amount/);
    }
  });

  test('rejects empty currency values', () => {
    expect(() => parseCurrencyToCents('')).toThrow(/Invalid currency amount/);
    expect(() => parseCurrencyToCents('  ')).toThrow(/Invalid currency amount/);
  });

  test('rejects currency values that exceed safe integer precision', () => {
    expect(() => parseCurrencyToCents('$90071992547410.00')).toThrow(
      /safe integer precision/,
    );
  });

  test('handles currency values at the safe integer boundary', () => {
    expect(parseCurrencyToCents('$90071992547409.90')).toBe(
      Number.MAX_SAFE_INTEGER - 1,
    );
    expect(parseCurrencyToCents('$90071992547409.91')).toBe(
      Number.MAX_SAFE_INTEGER,
    );
    expect(() => parseCurrencyToCents('$90071992547409.92')).toThrow(
      /safe integer precision/,
    );
  });

  test('converts dollars to cents, rounding to the nearest cent', () => {
    expect(dollarsToCents(12.34)).toBe(1234);
    expect(dollarsToCents(1.235)).toBe(124);
    expect(dollarsToCents(0)).toBe(0);
  });

  test('rejects non-finite numeric amounts', () => {
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(() => dollarsToCents(value)).toThrow(/must be finite/);
      expect(() => centsToDollars(value)).toThrow(/must be finite/);
    }
  });

  test('rejects unsafe dollar-to-cent results', () => {
    expect(() => dollarsToCents(90071992547410)).toThrow(
      /safe integer precision/,
    );
  });

  test('converts integer cents to dollars', () => {
    expect(centsToDollars(1234)).toBe(12.34);
    expect(centsToDollars(5)).toBe(0.05);
    expect(centsToDollars(0)).toBe(0);
  });

  test('rejects non-integer cents', () => {
    expect(() => centsToDollars(1.5)).toThrow(/must be an integer/);
  });

  test('rejects unsafe cents and negative amounts', () => {
    expect(() => centsToDollars(Number.MAX_SAFE_INTEGER + 1)).toThrow(
      /safe integer precision/,
    );
    expect(() => dollarsToCents(-0.01)).toThrow(/must not be negative/);
    expect(() => centsToDollars(-1)).toThrow(/must not be negative/);
  });
});
