import { expect, test } from '@playwright/test';
import { resolveCredentials } from '../../config/credentials';

const trustedOrigin = 'https://www.saucedemo.com';

test.describe('credential resolution utility', { tag: '@unit' }, () => {
  test('CRED_001 - Standard profile uses public demo defaults', () => {
    expect(
      resolveCredentials(trustedOrigin, 'standard', undefined, undefined),
    ).toEqual({
      username: 'standard_user',
      password: 'secret_sauce',
    });
  });

  test('CRED_002 - Locked-out profile uses public demo defaults', () => {
    expect(
      resolveCredentials(trustedOrigin, 'lockedOut', undefined, undefined),
    ).toEqual({
      username: 'locked_out_user',
      password: 'secret_sauce',
    });
  });

  test('CRED_003 - Standard profile uses configured credentials', () => {
    expect(
      resolveCredentials(
        trustedOrigin,
        'standard',
        'fictional-standard-user',
        'fictional-standard-password',
      ),
    ).toEqual({
      username: 'fictional-standard-user',
      password: 'fictional-standard-password',
    });
  });

  test('CRED_004 - Locked-out profile uses configured credentials', () => {
    expect(
      resolveCredentials(
        trustedOrigin,
        'lockedOut',
        'fictional-locked-user',
        'fictional-locked-password',
      ),
    ).toEqual({
      username: 'fictional-locked-user',
      password: 'fictional-locked-password',
    });
  });

  test('CRED_005 - Rejects username supplied without password', () => {
    expect(() =>
      resolveCredentials(trustedOrigin, 'standard', 'fictional-user', undefined),
    ).toThrow(/must be supplied as a complete pair/);
  });

  test('CRED_006 - Rejects password supplied without username', () => {
    expect(() =>
      resolveCredentials(
        trustedOrigin,
        'standard',
        undefined,
        'fictional-password',
      ),
    ).toThrow(/must be supplied as a complete pair/);
  });

  test('CRED_007 - Rejects an empty username', () => {
    expect(() =>
      resolveCredentials(trustedOrigin, 'standard', '', 'fictional-password'),
    ).toThrow(/username.*must not be empty or whitespace-only/);
  });

  test('CRED_008 - Rejects a whitespace-only username', () => {
    expect(() =>
      resolveCredentials(trustedOrigin, 'standard', ' \t ', 'fictional-password'),
    ).toThrow(/username.*must not be empty or whitespace-only/);
  });

  test('CRED_009 - Rejects a username with leading whitespace', () => {
    expect(() =>
      resolveCredentials(
        trustedOrigin,
        'standard',
        ' fictional-user',
        'fictional-password',
      ),
    ).toThrow(/username.*leading or trailing whitespace/);
  });

  test('CRED_010 - Rejects a username with trailing whitespace', () => {
    expect(() =>
      resolveCredentials(
        trustedOrigin,
        'standard',
        'fictional-user ',
        'fictional-password',
      ),
    ).toThrow(/username.*leading or trailing whitespace/);
  });

  test('CRED_011 - Rejects an empty password', () => {
    expect(() =>
      resolveCredentials(trustedOrigin, 'standard', 'fictional-user', ''),
    ).toThrow(/password.*must not be empty or whitespace-only/);
  });

  test('CRED_012 - Rejects a whitespace-only password', () => {
    expect(() =>
      resolveCredentials(trustedOrigin, 'standard', 'fictional-user', ' \t '),
    ).toThrow(/password.*must not be empty or whitespace-only/);
  });

  test('CRED_013 - Preserves meaningful password whitespace', () => {
    expect(
      resolveCredentials(
        trustedOrigin,
        'standard',
        'fictional-user',
        '  fictional pass word  ',
      ),
    ).toEqual({
      username: 'fictional-user',
      password: '  fictional pass word  ',
    });
  });

  test('CRED_014 - Rejects an untrusted origin with default credentials', () => {
    expect(() =>
      resolveCredentials(
        'https://untrusted.example',
        'standard',
        undefined,
        undefined,
      ),
    ).toThrow(/trusted SauceDemo origin/);
  });

  test('CRED_015 - Rejects an untrusted origin with configured credentials', () => {
    expect(() =>
      resolveCredentials(
        'https://untrusted.example',
        'standard',
        'fictional-user',
        'fictional-password',
      ),
    ).toThrow(/trusted SauceDemo origin/);
  });

  test('CRED_016 - Rejects the HTTP SauceDemo origin', () => {
    expect(() =>
      resolveCredentials(
        'http://www.saucedemo.com',
        'standard',
        undefined,
        undefined,
      ),
    ).toThrow(/trusted SauceDemo origin/);
  });

  test('CRED_017 - Rejects a deceptive SauceDemo hostname', () => {
    expect(() =>
      resolveCredentials(
        'https://www.saucedemo.com.example.com',
        'standard',
        undefined,
        undefined,
      ),
    ).toThrow(/trusted SauceDemo origin/);
  });

  test('CRED_018 - Rejects SauceDemo with a non-default port', () => {
    expect(() =>
      resolveCredentials(
        'https://www.saucedemo.com:8443',
        'standard',
        undefined,
        undefined,
      ),
    ).toThrow(/trusted SauceDemo origin/);
  });

  test('CRED_019 - Rejects both configured credential values being empty', () => {
    expect(() =>
      resolveCredentials(trustedOrigin, 'standard', '', ''),
    ).toThrow(/username.*must not be empty or whitespace-only/);
  });

  test('CRED_020 - Validation errors do not expose supplied sensitive values', () => {
    const cases = [
      {
        baseURL: 'https://sensitive-target.example',
        username: 'fictional-origin-user',
        password: 'fictional-origin-password',
        expectedMessage: 'trusted SauceDemo origin',
      },
      {
        baseURL: trustedOrigin,
        username: ' fictional-sensitive-user',
        password: 'fictional-username-password',
        expectedMessage: 'leading or trailing whitespace',
      },
      {
        baseURL: trustedOrigin,
        username: 'fictional-password-user',
        password: ' \t ',
        expectedMessage: 'password',
      },
    ];

    for (const { baseURL, username, password, expectedMessage } of cases) {
      let didThrow = false;
      let thrownMessage = '';

      try {
        resolveCredentials(baseURL, 'standard', username, password);
      } catch (error) {
        didThrow = true;
        thrownMessage = error instanceof Error ? error.message : String(error);
      }

      expect(didThrow).toBe(true);
      expect(thrownMessage).toContain(expectedMessage);
      expect(thrownMessage).not.toContain(baseURL);
      expect(thrownMessage).not.toContain(username);
      expect(thrownMessage).not.toContain(password);
    }
  });
});
