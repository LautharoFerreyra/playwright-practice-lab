import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import type { Credentials } from '../../data/users';

export interface SignInOptions {
  /** "Remember me" stores the session in localStorage instead of sessionStorage. */
  readonly rememberMe?: boolean;
}

/** `/auth/sign-in` — a real (browser-stored) session with an account view and sign-out. */
export class SignInPage extends BasePage {
  protected readonly path = '/auth/sign-in';

  /** localStorage / sessionStorage key the app keeps the session under. */
  static readonly SESSION_STORAGE_KEY = 'qa-playground-session';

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
}
