import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/dynamic/appear-disappear` — elements that appear late, vanish on their own, or are removed vs hidden. */
export class AppearDisappearPage extends BasePage {
  protected readonly path = '/dynamic/appear-disappear';

  readonly showElementButton: Locator;
  readonly loadSlowlyButton: Locator;
  readonly delayedElement: Locator;
  readonly slowElement: Locator;

  readonly startLoadingButton: Locator;
  readonly spinner: Locator;
  readonly loadingResult: Locator;

  readonly saveDraftButton: Locator;
  readonly toast: Locator;

  readonly removeElementButton: Locator;
  readonly hideElementButton: Locator;
  readonly resetButton: Locator;
  readonly removableElement: Locator;
  readonly hideableElement: Locator;

  constructor(page: Page) {
    super(page);
    this.showElementButton = this.main.getByRole('button', { name: 'Show element' });
    this.loadSlowlyButton = this.main.getByRole('button', { name: 'Load slowly' });
    this.delayedElement = this.main.getByTestId('delayed-element');
    this.slowElement = this.main.getByTestId('slow-element');

    this.startLoadingButton = this.main.getByRole('button', { name: 'Start loading' });
    this.spinner = this.main.getByTestId('loading-spinner');
    this.loadingResult = this.main.getByTestId('loading-result');

    this.saveDraftButton = this.main.getByRole('button', { name: 'Save draft' });
    this.toast = this.main.getByTestId('toast');

    this.removeElementButton = this.main.getByRole('button', { name: 'Remove element' });
    this.hideElementButton = this.main.getByRole('button', { name: 'Hide element' });
    this.resetButton = this.main.getByRole('button', { name: 'Reset both' });
    this.removableElement = this.main.getByTestId('disappearing-element');
    this.hideableElement = this.main.getByTestId('hidden-element');
  }
}
