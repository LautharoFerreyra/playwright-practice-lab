import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import type { Credentials } from '../../data/users';

/**
 * `/forms/login` — client-side validation only: required fields, error/success result,
 * a password visibility toggle and a lockout after three failed attempts. No session is created.
 */
export class LoginFormPage extends BasePage {
  protected readonly path = '/forms/login';

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly showPasswordButton: Locator;
  readonly loginButton: Locator;
  /** Shared result box: role=alert on failure, role=status on success. */
  readonly result: Locator;
  readonly attemptsLeft: Locator;
  /** Field-level "… is required." messages. */
  readonly fieldErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = this.main.getByLabel('Username');
    this.passwordInput = this.main.getByLabel('Password');
    this.showPasswordButton = this.main.getByRole('button', { name: 'Show password' });
    this.loginButton = this.main.getByRole('button', { name: 'Login' });
    this.result = this.main.getByTestId('login-result');
    this.attemptsLeft = this.main.getByTestId('attempts-left');
    this.fieldErrors = this.main.getByRole('alert').filter({ hasText: /is required/ });
  }

  async login(credentials: Credentials): Promise<void> {
    await this.usernameInput.fill(credentials.username);
    await this.passwordInput.fill(credentials.password);
    await this.loginButton.click();
  }
}
