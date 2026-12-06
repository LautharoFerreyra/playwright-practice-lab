import { test, expect } from '@fixtures';
import { VALID_USER } from '@data/users';
import { AUTH_MESSAGES } from '@data/messages';
import { AUTH_STATE_PATH } from '@config/paths';

test.describe('Smoke', () => {
  test('practice application home page is reachable', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/QA Playground/);
  });

  test.describe('with the saved session', () => {
    test.use({ storageState: AUTH_STATE_PATH });

    test('restores the signed-in user without logging in again', async ({ signInPage }) => {
      await signInPage.goto();

      await expect(signInPage.accountHeading).toBeVisible();
      await expect(signInPage.statusMessage).toHaveText(AUTH_MESSAGES.signedInAs(VALID_USER.username));
    });
  });
});
