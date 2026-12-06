import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import type { Credentials } from '../../data/users';

/** `/dialogs/windows` — new tabs, popup windows, an OAuth-style sign-in popup and tabs in sync. */
export class WindowsPage extends BasePage {
  protected readonly path = '/dialogs/windows';

  readonly helpArticleLink: Locator;
  readonly previewWindowButton: Locator;
  readonly acmeSignInButton: Locator;
  readonly acmeStatus: Locator;
  readonly acmeSignOutButton: Locator;
  readonly unreadCount: Locator;
  readonly markAllReadButton: Locator;
  readonly newMessageButton: Locator;

  constructor(page: Page) {
    super(page);
    this.helpArticleLink = this.main.getByRole('link', { name: 'Open help article' });
    this.previewWindowButton = this.main.getByRole('button', { name: 'Open preview window' });
    const provider = this.card('Sign in with a provider');
    this.acmeSignInButton = provider.getByRole('button', { name: 'Sign in with Acme ID' });
    this.acmeStatus = provider.getByRole('status');
    this.acmeSignOutButton = provider.getByRole('button', { name: 'Sign out' });
    this.unreadCount = this.main.getByTestId('unread-count');
    this.markAllReadButton = this.main.getByRole('button', { name: 'Mark all as read' });
    this.newMessageButton = this.main.getByRole('button', { name: 'New message' });
  }

  reportLink(name: string): Locator {
    return this.main.getByRole('link', { name });
  }

  /**
   * Clicks something that opens a new page and returns that page.
   * The `popup` listener is registered before the click, so the event cannot be missed.
   */
  async openPopup(trigger: Locator): Promise<Page> {
    const popup = this.page.waitForEvent('popup');
    await trigger.click();
    const newPage = await popup;
    await newPage.waitForLoadState();
    return newPage;
  }

  async openAcmeSignIn(): Promise<AcmeSignInPopup> {
    return new AcmeSignInPopup(await this.openPopup(this.acmeSignInButton));
  }
}

/** Any of the simple pages opened in a new tab or window (help article, preview, reports). */
export class OpenedPage {
  readonly heading: Locator;
  readonly content: Locator;
  readonly closeWindowButton: Locator;

  constructor(readonly page: Page) {
    this.content = page.getByRole('main');
    this.heading = this.content.getByRole('heading', { level: 1 });
    this.closeWindowButton = this.content.getByRole('button', { name: 'Close window' });
  }
}

/** The Acme ID sign-in popup. It reports back to the opener page and closes itself. */
export class AcmeSignInPopup {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly allowButton: Locator;
  readonly denyButton: Locator;

  constructor(readonly page: Page) {
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.allowButton = page.getByRole('button', { name: 'Allow' });
    this.denyButton = page.getByRole('button', { name: 'Deny' });
  }

  /** Resolves when the popup window has closed itself. Register before the closing action. */
  waitForClose(): Promise<Page> {
    return this.page.waitForEvent('close');
  }

  async fillCredentials({ username, password }: Credentials): Promise<void> {
    await this.emailInput.fill(username);
    await this.passwordInput.fill(password);
  }
}
