/** Test data for the Forms module. Texts verified against the live app (docs/APP-ANALYSIS.md). */

export const INPUT_VALUES = {
  username: 'qa_engineer',
  email: 'qa.engineer@example.com',
  password: 'S3cret-pass',
  number: '42',
  /** `<input type="date">` takes ISO format regardless of the browser locale. */
  date: '2026-05-17',
  range: '75',
} as const;

export const INPUT_DEFAULTS = {
  emptySummary: 'N/A',
  range: '50',
  maskedPassword: /^•+$/,
} as const;

export const COUNTRIES = ['Poland', 'Germany', 'United Kingdom', 'United States'] as const;
export const SHIRT_SIZES = ['Small', 'Medium', 'Large'] as const;

export const BROWSERS = {
  enabled: ['Chrome', 'Firefox', 'Safari'],
  disabled: 'Internet Explorer',
} as const;

export const VALIDATION_MESSAGES = {
  emailRequired: 'Email address is required.',
  emailInvalid: 'Please enter a valid email address.',
  emailTaken: 'An account with this email already exists.',
  ageRequired: 'Age is required.',
  ageOutOfRange: 'You must be between 18 and 100 years old.',
  formSubmitted: 'Form submitted successfully',
  usernameTaken: (name: string) => `${name} is already taken.`,
  usernameAvailable: (name: string) => `${name} is available.`,
  welcome: (name: string) => `Welcome, ${name}!`,
  teamCreated: (name: string) => `Team ${name} created`,
} as const;

/** Age must be 18–100 inclusive: test both sides of both boundaries. */
export const AGE_BOUNDARIES = [
  { age: '17', accepted: false },
  { age: '18', accepted: true },
  { age: '100', accepted: true },
  { age: '101', accepted: false },
] as const;

export const REGISTRATION = {
  /** Pre-registered on the server — only the server knows. */
  takenEmail: 'taken@example.com',
  invalidEmail: 'not-an-email',
  validAge: '30',
} as const;

export const SIGN_UP = {
  takenUsername: 'admin',
  password: 'Abcdefg1',
  /** Password typed step by step, with the rules each step satisfies. */
  passwordProgression: [
    { value: 'abc', met: [] },
    { value: 'abcdefgh', met: ['At least 8 characters'] },
    { value: 'abcdefg1', met: ['At least 8 characters', 'A number'] },
    { value: 'Abcdefg1', met: ['At least 8 characters', 'A number', 'An uppercase letter'] },
  ],
  rules: ['At least 8 characters', 'A number', 'An uppercase letter'],
} as const;

export const TEAM = {
  valid: { name: 'QA Guild', size: '10', website: 'https://qa-guild.dev' },
  invalid: { name: 'QA', size: '1', website: 'not a url' },
} as const;
