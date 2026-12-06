import { test as base, type Page } from '@playwright/test';
import { SignInPage } from '../pages/auth/SignInPage';
import { LoginFormPage } from '../pages/auth/LoginFormPage';

/**
 * Page objects available to every test as fixtures:
 *
 *   test('…', async ({ signInPage }) => { await signInPage.goto(); … });
 *
 * Each test gets its own browser context (Playwright default), so page objects never
 * share state between tests. Fixtures are lazy: a page object is only built if a test asks for it.
 */
interface PageObjects {
  signInPage: SignInPage;
  loginFormPage: LoginFormPage;
}

/** Builds a fixture that wraps the test's `page` in the given page object. */
const pageObject =
  <T>(PageObject: new (page: Page) => T) =>
  async ({ page }: { page: Page }, use: (po: T) => Promise<void>) => {
    await use(new PageObject(page));
  };

export const test = base.extend<PageObjects>({
  signInPage: pageObject(SignInPage),
  loginFormPage: pageObject(LoginFormPage),
});

export { expect } from '@playwright/test';
