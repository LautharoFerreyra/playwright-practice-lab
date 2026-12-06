import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/network/api` — buttons that call a real API and render the raw response and a users table. */
export class ApiPlaygroundPage extends BasePage {
  protected readonly path = '/network/api';

  readonly getUsersButton: Locator;
  readonly getUserOneButton: Locator;
  readonly getMissingUserButton: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly roleSelect: Locator;
  readonly createUserButton: Locator;
  readonly delayedProductsButton: Locator;
  readonly loading: Locator;

  /** Last response, as the page renders it. */
  readonly responseStatus: Locator;
  readonly responseBody: Locator;

  readonly usersTable: Locator;
  /** Data rows only (the header row has column headers, not cells). */
  readonly userRows: Locator;

  constructor(page: Page) {
    super(page);
    this.getUsersButton = this.main.getByRole('button', { name: 'GET Users' });
    this.getUserOneButton = this.main.getByRole('button', { name: 'GET User 1' });
    this.getMissingUserButton = this.main.getByRole('button', { name: 'GET Missing User' });
    this.firstNameInput = this.main.getByLabel('First name');
    this.lastNameInput = this.main.getByLabel('Last name');
    this.roleSelect = this.main.getByLabel('Role');
    this.createUserButton = this.main.getByRole('button', { name: 'Create user' });
    this.delayedProductsButton = this.main.getByRole('button', { name: /^GET Products/ });
    this.loading = this.main.getByRole('status').filter({ hasText: 'Loading' });

    this.responseStatus = this.main.getByTestId('api-status');
    this.responseBody = this.main.getByTestId('api-response');

    this.usersTable = this.main.getByRole('table', { name: 'Users returned by the API' });
    this.userRows = this.usersTable.getByRole('row').filter({ has: page.getByRole('cell') });
  }

  httpErrorButton(status: number): Locator {
    return this.main.getByRole('button', { name: `HTTP ${status}` });
  }

  /** The rendered JSON body, parsed — to compare with what the API actually returned. */
  async renderedBody(): Promise<unknown> {
    return JSON.parse((await this.responseBody.textContent()) ?? 'null') as unknown;
  }
}
