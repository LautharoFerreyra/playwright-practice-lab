import { test as setup, expect } from '@fixtures';
import { VALID_USER } from '@data/users';
import { AUTH_MESSAGES } from '@data/messages';
import { AUTH_STATE_PATH } from '@config/paths';

/**
 * Signs in once and saves the browser state, so tests that only need "a signed-in user"
 * can start from it (`test.use({ storageState: AUTH_STATE_PATH })`) instead of repeating the UI login.
 *
 * "Remember me" matters: without it the app keeps the session in sessionStorage,
 * which `storageState()` does not capture.
 */
setup('authenticate as the demo user', async ({ signInPage, page }) => {
  await signInPage.goto();
  await signInPage.signIn(VALID_USER, { rememberMe: true });

  await expect(signInPage.statusMessage).toHaveText(AUTH_MESSAGES.signedInAs(VALID_USER.username));

  await page.context().storageState({ path: AUTH_STATE_PATH });
});
