import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import type { Credentials } from '../../data/users';
import type { BrowserStorage } from '../../data/rules';

export interface SignInOptions {
  /** "Remember me" stores the session in localStorage instead of sessionStorage. */
  readonly rememberMe?: boolean;
}

/** `/auth/sign-in` — a real (browser-stored) session with an account view and sign-out. */
export class SignInPage extends BasePage {
  protected readonly path = '/auth/sign-in';

  /** Key the app keeps the session under, in localStorage or sessionStorage. */
  static readonly SESSION_KEY = 'qa-playground-session';

  // Signed-out view
  readonly signInHeading: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly signInButton: Locator;
  readonly errorAlert: Locator;

  // Signed-in view
  readonly accountHeading: Locator;
  readonly statusMessage: Locator;
  readonly sessionStorageInfo: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.signInHeading = this.main.getByRole('heading', { name: 'Sign in to your account' });
    this.usernameInput = this.main.getByLabel('Username');
    this.passwordInput = this.main.getByLabel('Password');
    this.rememberMeCheckbox = this.main.getByLabel('Remember me');
    this.signInButton = this.main.getByRole('button', { name: 'Sign in' });
    this.errorAlert = this.main.getByRole('alert');

    this.accountHeading = this.main.getByRole('heading', { name: 'My Account' });
    this.statusMessage = this.main.getByRole('status');
    this.sessionStorageInfo = this.main.getByTestId('session-storage');
    this.signOutButton = this.main.getByRole('button', { name: 'Sign out' });
  }

  async signIn(credentials: Credentials, { rememberMe = false }: SignInOptions = {}): Promise<void> {
    await this.usernameInput.fill(credentials.username);
    await this.passwordInput.fill(credentials.password);
    await this.rememberMeCheckbox.setChecked(rememberMe);
    await this.signInButton.click();
  }

  async signOut(): Promise<void> {
    await this.signOutButton.click();
  }

  /** Whether the session entry exists in the given browser storage of this tab. */
  async hasStoredSession(storage: BrowserStorage): Promise<boolean> {
    return this.page.evaluate(([storageName, key]) => window[storageName].getItem(key) !== null, [
      storage,
      SignInPage.SESSION_KEY,
    ] as const);
  }
}
