import { expect, test } from '@playwright/test';
import { resolveBaseURL } from '../../config/environment';

test.describe('environment base URL utility', { tag: '@unit' }, () => {
  test('uses the SauceDemo default URL when input is undefined', () => {
    expect(resolveBaseURL(undefined)).toBe('https://www.saucedemo.com');
  });

  test('accepts a valid HTTPS URL', () => {
    expect(resolveBaseURL('https://example.com')).toBe('https://example.com');
  });

  test('accepts a valid HTTP URL', () => {
    expect(resolveBaseURL('http://example.com')).toBe('http://example.com');
  });

  test('normalizes a trailing slash', () => {
    expect(resolveBaseURL('https://example.com/')).toBe(
      'https://example.com',
    );
  });

  test('accepts an alternative hostname override', () => {
    expect(resolveBaseURL('https://automation.example.test')).toBe(
      'https://automation.example.test',
    );
  });

  test('accepts a localhost URL with a port', () => {
    expect(resolveBaseURL('http://localhost:8080')).toBe(
      'http://localhost:8080',
    );
  });

  test('rejects an empty string', () => {
    expect(() => resolveBaseURL('')).toThrow(
      /must not be empty or whitespace-only/,
    );
  });

  test('rejects a whitespace-only string', () => {
    expect(() => resolveBaseURL('   ')).toThrow(
      /must not be empty or whitespace-only/,
    );
  });

  test('rejects a malformed URL', () => {
    expect(() => resolveBaseURL('not-a-url')).toThrow(
      /valid absolute HTTP or HTTPS origin/,
    );
  });

  test('rejects an unsupported protocol', () => {
    expect(() => resolveBaseURL('ftp://example.com')).toThrow(
      /only HTTP and HTTPS URLs are supported/,
    );
  });

  test('rejects an embedded username', () => {
    expect(() => resolveBaseURL('https://user@example.com')).toThrow(
      /embedded usernames and passwords are not allowed/,
    );
  });

  test('rejects an embedded password', () => {
    expect(() => resolveBaseURL('https://user:password@example.com')).toThrow(
      /embedded usernames and passwords are not allowed/,
    );
  });

  test('rejects a query string', () => {
    expect(() => resolveBaseURL('https://example.com?region=eu')).toThrow(
      /query strings and fragments are not allowed/,
    );
  });

  test('rejects an empty query delimiter', () => {
    expect(() => resolveBaseURL('https://example.com?')).toThrow(
      /query strings and fragments are not allowed/,
    );
  });

  test('rejects a fragment', () => {
    expect(() => resolveBaseURL('https://example.com#section')).toThrow(
      /query strings and fragments are not allowed/,
    );
  });

  test('rejects an empty fragment delimiter', () => {
    expect(() => resolveBaseURL('https://example.com#')).toThrow(
      /query strings and fragments are not allowed/,
    );
  });

  test('rejects a non-root path', () => {
    expect(() => resolveBaseURL('https://example.com/app')).toThrow(
      /only the root path is allowed/,
    );
  });

  test('validation errors do not expose supplied credentials', () => {
    for (const value of [
      'https://private-user@example.com',
      'https://private-user:private-password@example.com',
    ]) {
      let thrownMessage = '';

      try {
        resolveBaseURL(value);
      } catch (error) {
        thrownMessage = error instanceof Error ? error.message : String(error);
      }

      expect(thrownMessage).toContain(
        'embedded usernames and passwords are not allowed',
      );
      expect(thrownMessage).not.toContain('private-user');
      expect(thrownMessage).not.toContain('private-password');
    }
  });
});
