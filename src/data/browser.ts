/** Test data for the Browser Interactions module. Verified against the live app (docs/APP-ANALYSIS.md). */

export const JS_DIALOGS = {
  alert: { message: 'This is an alert dialog', shown: 'Alert was displayed' },
  confirm: {
    message: 'Do you want to continue?',
    accepted: 'Confirm accepted',
    dismissed: 'Confirm dismissed',
  },
  prompt: {
    message: 'What is your name?',
    defaultValue: 'Guest',
    dismissed: 'Prompt dismissed',
    greeting: (name: string) => `Hello, ${name}`,
    /** Shown when the prompt is accepted with an empty string. */
    emptyGreeting: 'Hello, stranger',
  },
  files: ['report.pdf', 'budget.xlsx', 'notes.txt'],
  deleteFile: {
    message: (file: string) => `Delete ${file}? This cannot be undone.`,
    deleted: (file: string) => `${file} deleted`,
    kept: (file: string) => `Kept ${file}`,
  },
  deleteAccount: {
    confirmMessage: 'Delete your account?',
    promptMessage: 'Type DELETE to confirm.',
    confirmationWord: 'DELETE',
    deleted: 'Account deleted',
    keptMismatch: 'Account kept: confirmation did not match',
  },
  session: {
    message: 'Your session is about to expire. Stay signed in?',
    extended: 'Session extended',
    expired: 'Signed out: session expired',
  },
  notes: {
    draft: 'Remember to review the test plan',
    unsaved: 'Unsaved changes',
    saved: 'All changes saved',
  },
} as const;

export const MODALS = {
  rename: {
    initialName: 'Apollo',
    newName: 'Gemini',
    renamed: (name: string) => `Project renamed to ${name}`,
    cancelled: 'Rename cancelled',
  },
  invite: {
    email: 'ada@example.com',
    role: 'Editor',
    emptyEmailError: 'Enter an email address',
    sent: (email: string, role: string) => `Invite sent to ${email} as ${role}`,
    cancelledByEscape: 'Invite cancelled (Escape)',
    cancelledByClose: 'Invite cancelled (close button)',
  },
  post: {
    initialTitle: 'Hello world',
    newTitle: 'New title',
    saved: (title: string) => `Post saved: ${title}`,
    discarded: 'Changes discarded',
    closedWithoutChanges: 'Closed without changes',
  },
  shop: {
    products: ['Mechanical keyboard', 'USB-C hub', 'Desk lamp'],
    cartCount: (n: number) => `${n} items`,
  },
  /**
   * Upper bound to wait for the newsletter popup. The app schedules it once per page load,
   * 0.8–2 s after mounting (observed 2.6–5.4 s after navigation, including load time).
   */
  newsletterPopupMaxDelayMs: 15_000,
} as const;

export const WINDOWS = {
  helpArticle: { path: '/dialogs/new-tab-content', heading: 'Help article' },
  preview: { path: '/dialogs/new-window-content', heading: 'Preview' },
  acme: {
    email: 'ada@example.com',
    password: 'any-password',
    signedIn: (email: string) => `Signed in as ${email}`,
    /** Shown on the opener page while the popup is open. */
    waiting: 'Waiting for Acme ID…',
    denied: 'Access denied',
    cancelled: 'Sign-in cancelled',
  },
  reports: [
    { link: 'Sales report', heading: 'Sales report', metric: 'Revenue', value: '$12,400' },
    { link: 'Traffic report', heading: 'Traffic report', metric: 'Visitors', value: '8,950' },
    { link: 'Support report', heading: 'Support report', metric: 'Open tickets', value: '27' },
  ],
  initialUnread: '3',
} as const;

export const FRAMES = {
  embeddedForm: { title: 'Embedded Form', name: 'Ada', greeting: (name: string) => `Hello, ${name}` },
  newsletter: {
    title: 'Newsletter signup',
    src: '/embeds/newsletter/',
    email: 'ada@example.com',
    subscribed: (email: string) => `Subscribed ${email} to the weekly digest`,
  },
} as const;
