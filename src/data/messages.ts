/**
 * User-facing texts asserted by the tests, verified against the live app (see docs/APP-ANALYSIS.md).
 * One place to update if the application copy changes.
 */
export const AUTH_MESSAGES = {
  invalidCredentials: 'Invalid username or password',
  loginSuccessful: 'Login successful',
  usernameRequired: 'Username is required.',
  passwordRequired: 'Password is required.',
  tooManyAttempts: 'Too many failed attempts. Try again in 30 seconds.',
  attemptsLeft: (n: number) => `${n} attempt${n === 1 ? '' : 's'} left`,
  signedInAs: (username: string) => `Signed in as ${username}`,
} as const;
