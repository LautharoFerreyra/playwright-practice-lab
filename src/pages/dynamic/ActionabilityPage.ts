import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * `/dynamic/actionability` — buttons that exist but are not clickable yet:
 * disabled, covered by an overlay, still moving, or scrolled out of view.
 */
export class ActionabilityPage extends BasePage {
  protected readonly path = '/dynamic/actionability';

  readonly prepareOrderButton: Locator;
  readonly submitOrderButton: Locator;
  readonly submitResult: Locator;

  readonly refreshDataButton: Locator;
  readonly exportButton: Locator;
  readonly exportResult: Locator;

  readonly showOfferButton: Locator;
  readonly claimOfferButton: Locator;
  readonly offerResult: Locator;

  readonly termsBox: Locator;
  readonly acceptTermsButton: Locator;
  readonly termsResult: Locator;

  constructor(page: Page) {
    super(page);
    this.prepareOrderButton = this.main.getByRole('button', { name: 'Prepare order' });
    this.submitOrderButton = this.main.getByRole('button', { name: 'Submit order' });
    this.submitResult = this.main.getByTestId('submit-result');

    this.refreshDataButton = this.main.getByRole('button', { name: 'Refresh data' });
    this.exportButton = this.main.getByRole('button', { name: 'Export' });
    this.exportResult = this.main.getByTestId('export-result');

    this.showOfferButton = this.main.getByRole('button', { name: 'Show offer' });
    this.claimOfferButton = this.main.getByRole('button', { name: 'Claim offer' });
    this.offerResult = this.main.getByTestId('offer-result');

    this.termsBox = this.main.getByRole('region', { name: 'Terms and conditions' });
    this.acceptTermsButton = this.termsBox.getByRole('button', { name: 'Accept terms' });
    this.termsResult = this.main.getByTestId('scroll-result');
  }
}
