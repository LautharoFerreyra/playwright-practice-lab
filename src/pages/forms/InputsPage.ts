import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export type SummaryField = 'email' | 'password' | 'number' | 'date' | 'range';

/** `/basic/inputs` — several input types echoed into a live summary. */
export class InputsPage extends BasePage {
  protected readonly path = '/basic/inputs';

  readonly usernameInput: Locator;
  readonly usernameEcho: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly numberInput: Locator;
  readonly dateInput: Locator;
  /** The label includes the current value ("Range (Value: 50)"), so match it by pattern. */
  readonly rangeInput: Locator;
  readonly rangeBadge: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = this.main.getByLabel('Username');
    this.usernameEcho = this.main.getByTestId('username-result');
    this.emailInput = this.main.getByLabel('Email');
    this.passwordInput = this.main.getByLabel('Password');
    this.numberInput = this.main.getByLabel('Number');
    this.dateInput = this.main.getByLabel('Date');
    this.rangeInput = this.main.getByLabel(/^Range/);
    this.rangeBadge = this.main.getByTestId('range-badge');
  }

  /** Value shown for a field in the "Summary" list. */
  summaryValue(field: SummaryField): Locator {
    return this.main.getByTestId(`result-${field}`);
  }
}
