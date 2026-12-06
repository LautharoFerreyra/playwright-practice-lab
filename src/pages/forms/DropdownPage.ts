import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * `/basic/dropdown` — a native <select>, a native multi-select, and a custom
 * dropdown built from a button + listbox (which `selectOption()` cannot drive).
 */
export class DropdownPage extends BasePage {
  protected readonly path = '/basic/dropdown';

  readonly countrySelect: Locator;
  readonly countryResult: Locator;
  readonly languagesSelect: Locator;
  readonly languagesResult: Locator;
  readonly shirtSizeButton: Locator;
  readonly shirtSizeList: Locator;
  readonly sizeResult: Locator;

  constructor(page: Page) {
    super(page);
    this.countrySelect = this.main.getByLabel('Select a country');
    this.countryResult = this.main.getByText(/^Selected country:/);
    // A multi-select also has role "listbox", so name it explicitly.
    this.languagesSelect = this.main.getByRole('listbox', { name: 'Languages you speak' });
    this.languagesResult = this.main.getByTestId('languages-result');
    this.shirtSizeButton = this.main.getByRole('button', { name: /^Shirt size/ });
    this.shirtSizeList = this.main.getByRole('listbox', { name: 'Shirt size' });
    this.sizeResult = this.main.getByTestId('size-result');
  }

  /** Custom dropdown: open it, then click the option — the way a user does. */
  async chooseShirtSize(size: string): Promise<void> {
    await this.shirtSizeButton.click();
    await this.shirtSizeList.getByRole('option', { name: size }).click();
  }
}
