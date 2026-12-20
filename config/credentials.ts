export interface UserCredentials {
  readonly username: string;
  readonly password: string;
}

const TRUSTED_SAUCEDEMO_ORIGIN = 'https://www.saucedemo.com';

type UserProfile = 'standard' | 'lockedOut';

export function resolveCredentials(
  baseURL: string,
  profile: UserProfile,
  configuredUsername: string | undefined,
  configuredPassword: string | undefined,
): UserCredentials {
  if (baseURL !== TRUSTED_SAUCEDEMO_ORIGIN) {
    throw new Error(
      `Credentials for the "${profile}" profile require the trusted SauceDemo origin.`,
    );
  }

  if (configuredUsername === undefined && configuredPassword === undefined) {
    return {
      username: profile === 'standard' ? 'standard_user' : 'locked_out_user',
      password: 'secret_sauce',
    };
  }

  if (configuredUsername === undefined || configuredPassword === undefined) {
    throw new Error(
      `Credentials for the "${profile}" profile must be supplied as a complete pair.`,
    );
  }

  if (configuredUsername.trim().length === 0) {
    throw new Error(
      `The username for the "${profile}" profile must not be empty or whitespace-only.`,
    );
  }

  if (configuredUsername !== configuredUsername.trim()) {
    throw new Error(
      `The username for the "${profile}" profile must not have leading or trailing whitespace.`,
    );
  }

  if (configuredPassword.trim().length === 0) {
    throw new Error(
      `The password for the "${profile}" profile must not be empty or whitespace-only.`,
    );
  }

  return {
    username: configuredUsername,
    password: configuredPassword,
  };
}
