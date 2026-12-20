import { environment } from '../config/environment';
import type { UserCredentials } from '../config/credentials';

export const users = {
  get standard(): UserCredentials {
    return environment.users.standard;
  },
  get lockedOut(): UserCredentials {
    return environment.users.lockedOut;
  },
} as const;
