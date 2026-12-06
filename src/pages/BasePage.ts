import type { Locator, Page } from '@playwright/test';

/**
 * Minimal shared behaviour for every exercise page.
 *
 * Deliberately thin: navigation + a `main` scope. Every exercise page also renders a sidebar
 * (navigation, "Exercise brief", "Solution", "Mark as solved"), so page objects build their
 * locators from `this.main` to avoid accidental matches outside the exercise itself.
 *
 * Page objects expose locators and user actions. Assertions stay in the tests.
 */
export abstract class BasePage {
  /** Path relative to `baseURL`, e.g. `/auth/sign-in`. */
  protected abstract readonly path: string;

  readonly main: Locator;
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.main = page.getByRole('main');
    this.heading = this.main.getByRole('heading', { level: 1 });
  }

  /**
   * Navigation is explicit (not done by the fixture) so a test can prepare the page first —
   * e.g. `page.clock.install()` or `page.route()` must happen *before* the page loads.
   */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
