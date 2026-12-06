/** Business rules of the practice app that tests depend on. */
export const LOGIN_FORM_RULES = {
  /** Failed attempts allowed before the form locks. */
  maxAttempts: 3,
  /** How long the form stays locked. */
  lockoutMs: 30_000,
} as const;

/** Where /auth/sign-in keeps the session, depending on "Remember me". */
export const SESSION_STORAGE = {
  rememberMe: { storage: 'localStorage', label: 'localStorage (remembered across tabs and restarts)' },
  thisTabOnly: { storage: 'sessionStorage', label: 'sessionStorage (this tab only)' },
} as const;

export type BrowserStorage = (typeof SESSION_STORAGE)[keyof typeof SESSION_STORAGE]['storage'];
