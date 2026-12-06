import { test, expect } from '@fixtures';
import type { Locator } from '@playwright/test';
import { MOCKING as M } from '@data/advanced';
import {
  INJECTED_PRODUCT,
  MOCK_NOTIFICATIONS,
  MOCK_PRODUCTS,
  MOCK_SEARCH_RESULT,
  type Product,
} from '@data/mocks/products';

/** Product rows rendered as cells: ID, Name, Price. */
async function expectProducts(rows: Locator, products: Product[]): Promise<void> {
  await expect(rows).toHaveCount(products.length);
  for (const [index, product] of products.entries()) {
    await expect(rows.nth(index).getByRole('cell')).toHaveText([
      String(product.id),
      product.name,
      String(product.price),
    ]);
  }
}

/**
 * Controlling the network with page.route(): the page talks to the real app, but chosen
 * requests are answered, failed, modified or redirected by the test. Routes are registered
 * before the action that triggers the request.
 */
test.describe('Advanced — API mocking', () => {
  test.beforeEach(async ({ networkMockingPage }) => {
    await networkMockingPage.goto();
  });

  test.describe('fulfill: answer instead of the server', () => {
    test('mocked products replace the real ones', async ({ networkMockingPage, page }) => {
      await page.route('**/api/products', (route) => route.fulfill({ json: { products: MOCK_PRODUCTS } }));

      await networkMockingPage.loadProductsButton.click();

      await expectProducts(networkMockingPage.rows(networkMockingPage.productsTable), MOCK_PRODUCTS);
    });

    test('a mocked server error is shown to the user', async ({ networkMockingPage, page }) => {
      await page.route('**/api/products', (route) => route.fulfill({ status: 500, json: { error: 'boom' } }));

      await networkMockingPage.loadProductsButton.click();

      await expect(networkMockingPage.productsMessage).toHaveText(M.productsError(500));
      await expect(networkMockingPage.productsTable).toBeHidden();
    });

    test('search sends the term as a query string and renders the mocked result', async ({
      networkMockingPage,
      page,
    }) => {
      const searchedFor: (string | null)[] = [];
      // A URL predicate, because a glob like '**/api/products' does not match query strings.
      await page.route(
        (url) => url.pathname === '/api/products' && url.searchParams.has('search'),
        async (route) => {
          searchedFor.push(new URL(route.request().url()).searchParams.get('search'));
          await route.fulfill({ json: { products: MOCK_SEARCH_RESULT } });
        },
      );

      await networkMockingPage.search('mo');

      await expectProducts(networkMockingPage.rows(networkMockingPage.searchResults), MOCK_SEARCH_RESULT);
      expect(searchedFor).toEqual(['mo']);
    });

    test('an empty search result shows "No products found"', async ({ networkMockingPage, page }) => {
      await page.route(
        (url) => url.pathname === '/api/products',
        (route) => route.fulfill({ json: { products: [] } }),
      );

      await networkMockingPage.search('zzz');

      await expect(networkMockingPage.searchMessage).toBeVisible();
      await expect(networkMockingPage.searchResults).toBeHidden();
    });
  });

  test.describe('abort: simulate a network failure', () => {
    test('a failed request shows an error, and Retry recovers once the network is back', async ({
      networkMockingPage,
      page,
    }) => {
      // `times: 1` — only the first request fails; the retry reaches the real server.
      await page.route('**/api/notifications', (route) => route.abort(), { times: 1 });

      await networkMockingPage.loadNotificationsButton.click();

      await expect(networkMockingPage.notificationsError).toContainText(
        M.notificationsError(M.networkFailure),
      );

      await networkMockingPage.retryButton.click();

      await expect(networkMockingPage.notificationsError).toBeHidden();
      await expect(networkMockingPage.notifications).not.toHaveCount(0);
    });

    test('a mocked 500 also shows the error with the status code', async ({ networkMockingPage, page }) => {
      await page.route('**/api/notifications', (route) => route.fulfill({ status: 500, json: {} }));

      await networkMockingPage.loadNotificationsButton.click();

      await expect(networkMockingPage.notificationsError).toContainText(
        M.notificationsError('Request failed with status 500'),
      );
      await expect(networkMockingPage.retryButton).toBeVisible();
    });

    test('mocked notifications are rendered as a list', async ({ networkMockingPage, page }) => {
      await page.route('**/api/notifications', (route) => route.fulfill({ json: MOCK_NOTIFICATIONS }));

      await networkMockingPage.loadNotificationsButton.click();

      await expect(networkMockingPage.notifications).toHaveText(
        MOCK_NOTIFICATIONS.notifications.map((n) => n.message),
      );
    });
  });

  test.describe('fetch & continue: work with the real traffic', () => {
    test('the real response can be modified before the page sees it', async ({
      networkMockingPage,
      page,
    }) => {
      let realProducts: Product[] = [];
      await page.route('**/api/products', async (route) => {
        const response = await route.fetch(); // real server call
        realProducts = ((await response.json()) as { products: Product[] }).products;
        await route.fulfill({ response, json: { products: [...realProducts, INJECTED_PRODUCT] } });
      });

      const productsResponse = page.waitForResponse('**/api/products');
      await networkMockingPage.loadProductsButton.click();
      await productsResponse; // the handler has captured the real products by now

      await expectProducts(networkMockingPage.rows(networkMockingPage.productsTable), [
        ...realProducts,
        INJECTED_PRODUCT,
      ]);
      expect(realProducts.length).toBeGreaterThan(0);
    });

    test('the outgoing request can be rewritten before it reaches the server', async ({
      networkMockingPage,
      page,
    }) => {
      await page.route(
        (url) => url.pathname === '/api/products' && url.searchParams.has('search'),
        async (route) => {
          const url = new URL(route.request().url());
          url.searchParams.set('search', 'laptop');
          await route.continue({ url: url.toString() });
        },
      );

      await networkMockingPage.search('mo'); // the user typed "mo"…

      // …but the server answered for "laptop".
      const rows = networkMockingPage.rows(networkMockingPage.searchResults);
      await expect(rows).toHaveCount(1);
      await expect(rows.first()).toContainText('Laptop');
    });
  });
});
