import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/dynamic/progress-bar` — an ARIA progressbar that moves 5 % every 200 ms. */
export class ProgressBarPage extends BasePage {
  protected readonly path = '/dynamic/progress-bar';

  readonly progressBar: Locator;
  readonly progressValue: Locator;
  readonly result: Locator;
  readonly startButton: Locator;
  readonly stopButton: Locator;

  constructor(page: Page) {
    super(page);
    this.progressBar = this.main.getByRole('progressbar', { name: 'Upload progress' });
    this.progressValue = this.main.getByTestId('progress-value');
    this.result = this.main.getByTestId('progress-result');
    this.startButton = this.main.getByRole('button', { name: 'Begin progress' });
    this.stopButton = this.main.getByRole('button', { name: 'Stop' });
  }

  /** Current value as a number, read from `aria-valuenow` (what assistive tech announces). */
  async currentValue(): Promise<number> {
    return Number(await this.progressBar.getAttribute('aria-valuenow'));
  }
}
