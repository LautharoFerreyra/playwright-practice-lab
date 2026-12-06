export interface Credentials {
  readonly username: string;
  readonly password: string;
}

/**
 * Demo account published on the practice site itself (shown on /auth/sign-in and /forms/login).
 * Not a secret — but it can still be overridden from the environment, so the suite can point
 * at another environment or account without a code change.
 */
export const VALID_USER: Credentials = {
  username: process.env.DEMO_USERNAME ?? 'TedBuckland',
  password: process.env.DEMO_PASSWORD ?? 'Alligator3',
};

/** Negative-path credentials, derived from the valid user so they stay consistent with it. */
export const INVALID_USERS = {
  wrongPassword: { username: VALID_USER.username, password: 'WrongPassword1' },
  unknownUser: { username: 'no_such_user_42', password: VALID_USER.password },
  empty: { username: '', password: '' },
} as const satisfies Record<string, Credentials>;
