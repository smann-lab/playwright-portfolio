import path from 'node:path';
import { resolveCredentials } from './credentials';
import type { UserCredentials } from './credentials';

const DEFAULT_BASE_URL = 'https://www.saucedemo.com';

export function resolveBaseURL(value: string | undefined): string {
  if (value === undefined) {
    return DEFAULT_BASE_URL;
  }

  if (value.trim().length === 0) {
    throw new Error(
      'Invalid BASE_URL: the value must not be empty or whitespace-only.',
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      'Invalid BASE_URL: provide a valid absolute HTTP or HTTPS origin without credentials, a path, a query, or a fragment.',
    );
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Invalid BASE_URL: only HTTP and HTTPS URLs are supported.');
  }

  if (url.username.length > 0 || url.password.length > 0) {
    throw new Error(
      'Invalid BASE_URL: embedded usernames and passwords are not allowed.',
    );
  }

  if (url.search.length > 0 || url.hash.length > 0 || /[?#]/.test(value)) {
    throw new Error(
      'Invalid BASE_URL: query strings and fragments are not allowed.',
    );
  }

  if (url.pathname !== '/') {
    throw new Error('Invalid BASE_URL: only the root path is allowed.');
  }

  return url.origin;
}

export function loadLocalEnvironment(): void {
  const envFilePath = path.resolve(__dirname, '../.env');

  try {
    process.loadEnvFile(envFilePath);
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return;
    }

    throw error;
  }
}

loadLocalEnvironment();

const baseURL = resolveBaseURL(process.env.BASE_URL);

export const environment = {
  baseURL,
  users: {
    get standard(): UserCredentials {
      return resolveCredentials(
        baseURL,
        'standard',
        process.env.STANDARD_USER_USERNAME,
        process.env.STANDARD_USER_PASSWORD,
      );
    },
    get lockedOut(): UserCredentials {
      return resolveCredentials(
        baseURL,
        'lockedOut',
        process.env.LOCKED_OUT_USER_USERNAME,
        process.env.LOCKED_OUT_USER_PASSWORD,
      );
    },
  },
} as const;
