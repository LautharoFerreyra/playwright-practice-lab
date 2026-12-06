import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/basic/radio-buttons` — a single-choice group with one disabled option. */
export class RadioButtonsPage extends BasePage {
  protected readonly path = '/basic/radio-buttons';

  readonly radios: Locator;
  readonly selectedBrowser: Locator;

  constructor(page: Page) {
    super(page);
    this.radios = this.main.getByRole('radio');
    this.selectedBrowser = this.main.getByText(/Selected browser:/);
  }

  radio(browser: string): Locator {
    return this.main.getByRole('radio', { name: browser });
  }
}
