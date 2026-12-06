import { test, expect } from '@fixtures';
import type { Response } from '@playwright/test';
import type { User } from '@api/UsersApi';
import { API } from '@data/advanced';
import { uniqueId } from '@utils/unique';

/**
 * Observing real traffic: wait for a request/response, then check what was sent, what came
 * back, and that the page shows exactly that. Nothing is mocked here.
 *
 * The API's data is shared by every client on the same network, so these tests never assume a
 * fixed number of users and only clean up what they created (`usersApi` fixture).
 */
test.describe('Advanced — Network interception (real API)', () => {
  test.beforeEach(async ({ apiPlaygroundPage }) => {
    await apiPlaygroundPage.goto();
  });

  const isUsersCall = (method: string) => (response: Response) =>
    response.request().method() === method && new URL(response.url()).pathname === '/api/users';

  test('the users table shows exactly what GET /api/users returned', async ({ apiPlaygroundPage, page }) => {
    const usersResponse = page.waitForResponse(isUsersCall('GET'));

    await apiPlaygroundPage.getUsersButton.click();

    const response = await usersResponse;
    expect(response.status()).toBe(200);
    const { users } = (await response.json()) as { users: User[] };
    await expect(apiPlaygroundPage.userRows).toHaveCount(users.length);
    for (const [index, user] of users.entries()) {
      await expect(apiPlaygroundPage.userRows.nth(index).getByRole('cell')).toHaveText([
        String(user.id),
        user.firstName,
        user.lastName,
        user.role,
      ]);
    }
    await expect(apiPlaygroundPage.responseStatus).toHaveText('HTTP Status: 200');
  });

  test('a missing user returns 404 and the page shows that response', async ({ apiPlaygroundPage, page }) => {
    const missingUser = page.waitForResponse(`**/api/users/${API.missingUserId}`);

    await apiPlaygroundPage.getMissingUserButton.click();

    const response = await missingUser;
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: API.missingUserError });
    await expect(apiPlaygroundPage.responseStatus).toHaveText('HTTP Status: 404');
    expect(await apiPlaygroundPage.renderedBody()).toEqual(await response.json());
  });

  test('creating a user sends the form as JSON with the default role', async ({
    apiPlaygroundPage,
    page,
    usersApi,
  }) => {
    const user = API.newUser(uniqueId());
    const createResponse = page.waitForResponse(isUsersCall('POST'));

    await apiPlaygroundPage.firstNameInput.fill(user.firstName);
    await apiPlaygroundPage.lastNameInput.fill(user.lastName);
    await apiPlaygroundPage.createUserButton.click();

    const response = await createResponse;
    const created = (await response.json()) as User;
    usersApi.track(created.id); // created through the UI, cleaned up by the fixture
    expect(response.request().postDataJSON()).toEqual({ ...user, role: API.defaultRole });
    expect(response.status()).toBe(201);
    expect(created).toMatchObject({ ...user, role: API.defaultRole });
    expect(created.id).toBeGreaterThan(0);
    await expect(apiPlaygroundPage.responseStatus).toHaveText('HTTP Status: 201');
  });

  test('creating a user with empty names is rejected with 400', async ({ apiPlaygroundPage, page }) => {
    const createResponse = page.waitForResponse(isUsersCall('POST'));

    await apiPlaygroundPage.createUserButton.click();

    const response = await createResponse;
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: API.emptyFirstNameError });
    await expect(apiPlaygroundPage.responseStatus).toHaveText('HTTP Status: 400');
  });

  test('a user created through the API appears in the UI', async ({ apiPlaygroundPage, usersApi }) => {
    // Arrange through the API (fast, precise), assert through the UI.
    const created = await usersApi.create({ ...API.newUser(uniqueId()), role: 'Manager' });

    await apiPlaygroundPage.getUsersButton.click();

    const row = apiPlaygroundPage.userRows.filter({ hasText: created.lastName });
    await expect(row.getByRole('cell')).toHaveText([
      String(created.id),
      created.firstName,
      created.lastName,
      'Manager',
    ]);
  });

  test('a slow request shows a loading state and disables the buttons until it finishes', async ({
    apiPlaygroundPage,
    page,
  }) => {
    // A function matcher: a glob such as '**/api/products' would not match the query string.
    const productsResponse = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/products');

    await apiPlaygroundPage.delayedProductsButton.click();

    await expect(apiPlaygroundPage.loading).toHaveText(API.loading);
    await expect(apiPlaygroundPage.getUsersButton).toBeDisabled();
    await expect(apiPlaygroundPage.createUserButton).toBeDisabled();

    expect((await productsResponse).status()).toBe(200);
    await expect(apiPlaygroundPage.loading).toBeHidden();
    await expect(apiPlaygroundPage.getUsersButton).toBeEnabled();
    await expect(apiPlaygroundPage.responseStatus).toHaveText('HTTP Status: 200');
  });

  for (const status of API.httpErrors) {
    test(`HTTP ${status} is surfaced with its status code`, async ({ apiPlaygroundPage, page }) => {
      const errorResponse = page.waitForResponse(`**/api/status/${status}`);

      await apiPlaygroundPage.httpErrorButton(status).click();

      expect((await errorResponse).status()).toBe(status);
      await expect(apiPlaygroundPage.responseStatus).toHaveText(`HTTP Status: ${status}`);
    });
  }
});
