import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/basic/checkboxes` — two checkboxes and a "Current state" card that mirrors them. */
export class CheckboxesPage extends BasePage {
  protected readonly path = '/basic/checkboxes';

  readonly newsletterCheckbox: Locator;
  readonly termsCheckbox: Locator;
  readonly newsletterState: Locator;
  readonly termsState: Locator;

  constructor(page: Page) {
    super(page);
    this.newsletterCheckbox = this.main.getByLabel('Subscribe to newsletter');
    this.termsCheckbox = this.main.getByLabel('Accept terms and conditions');
    this.newsletterState = this.main.getByText(/^Newsletter:/);
    this.termsState = this.main.getByText(/^Terms:/);
  }
}
