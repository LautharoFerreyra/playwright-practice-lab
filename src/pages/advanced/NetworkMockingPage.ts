import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/network/mocking` — products, search and notifications loaded from the API, ready to be intercepted. */
export class NetworkMockingPage extends BasePage {
  protected readonly path = '/network/mocking';

  readonly loadProductsButton: Locator;
  readonly productsTable: Locator;
  readonly productsMessage: Locator;

  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchResults: Locator;
  readonly searchMessage: Locator;

  readonly loadNotificationsButton: Locator;
  readonly notifications: Locator;
  readonly notificationsError: Locator;
  readonly retryButton: Locator;

  constructor(page: Page) {
    super(page);
    this.loadProductsButton = this.main.getByRole('button', { name: 'Load Products' });
    this.productsTable = this.main.getByRole('table', { name: 'Products returned by the API' });
    this.productsMessage = this.main.getByTestId('products-message');

    this.searchInput = this.main.getByLabel('Search products');
    this.searchButton = this.main.getByRole('button', { name: 'Search', exact: true });
    this.searchResults = this.main.getByRole('table', { name: 'Search results' });
    this.searchMessage = this.card('Product Search').getByText('No products found');

    this.loadNotificationsButton = this.main.getByRole('button', { name: 'Load notifications' });
    this.notifications = this.main.getByRole('list', { name: 'Notifications' }).getByRole('listitem');
    this.notificationsError = this.card('Notifications').getByRole('alert');
    this.retryButton = this.notificationsError.getByRole('button', { name: 'Retry' });
  }

  /** Data rows of a products table (header row excluded). */
  rows(table: Locator): Locator {
    return table.getByRole('row').filter({ has: this.page.getByRole('cell') });
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }
}
