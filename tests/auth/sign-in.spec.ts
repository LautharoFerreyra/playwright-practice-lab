import { test, expect } from '@fixtures';
import { SignInPage } from '@pages/auth/SignInPage';
import { INVALID_USERS, VALID_USER } from '@data/users';
import { AUTH_MESSAGES } from '@data/messages';
import { SESSION_STORAGE } from '@data/rules';
import { AUTH_STATE_PATH } from '@config/paths';

test.describe('Authentication — Sign in & sessions', () => {
  test.describe('signed out', () => {
    test.beforeEach(async ({ signInPage }) => {
      await signInPage.goto();
    });

    test('valid credentials sign the user in and show the account view', async ({ signInPage }) => {
      await signInPage.signIn(VALID_USER);

      await expect(signInPage.accountHeading).toBeVisible();
      await expect(signInPage.statusMessage).toHaveText(AUTH_MESSAGES.signedInAs(VALID_USER.username));
      await expect(signInPage.signOutButton).toBeVisible();
      await expect(signInPage.signInHeading).toBeHidden();
    });

    const rejectedLogins = [
      { title: 'a wrong password', credentials: INVALID_USERS.wrongPassword },
      { title: 'an unknown username', credentials: INVALID_USERS.unknownUser },
      { title: 'empty credentials', credentials: INVALID_USERS.empty },
    ];

    for (const { title, credentials } of rejectedLogins) {
      test(`signing in with ${title} is rejected and the user stays signed out`, async ({ signInPage }) => {
        await signInPage.signIn(credentials);

        await expect(signInPage.errorAlert).toHaveText(AUTH_MESSAGES.invalidCredentials);
        await expect(signInPage.signInHeading).toBeVisible();
        await expect(signInPage.accountHeading).toBeHidden();
      });
    }

    test('the session survives a page reload', async ({ signInPage, page }) => {
      await signInPage.signIn(VALID_USER);
      await expect(signInPage.accountHeading).toBeVisible();

      await page.reload();

      await expect(signInPage.accountHeading).toBeVisible();
      await expect(signInPage.statusMessage).toHaveText(AUTH_MESSAGES.signedInAs(VALID_USER.username));
    });

    const rememberMeCases = [
      {
        title: 'with "Remember me" the session is stored in localStorage and shared with new tabs',
        rememberMe: true,
        expected: SESSION_STORAGE.rememberMe,
        signedInInNewTab: true,
      },
      {
        title: 'without "Remember me" the session is stored in sessionStorage and stays in this tab',
        rememberMe: false,
        expected: SESSION_STORAGE.thisTabOnly,
        signedInInNewTab: false,
      },
    ];

    for (const { title, rememberMe, expected, signedInInNewTab } of rememberMeCases) {
      test(title, async ({ signInPage, context }) => {
        await signInPage.signIn(VALID_USER, { rememberMe });

        await expect(signInPage.sessionStorageInfo).toHaveText(expected.label);
        expect(await signInPage.hasStoredSession(expected.storage)).toBe(true);

        const newTab = new SignInPage(await context.newPage());
        await newTab.goto();

        await expect(signedInInNewTab ? newTab.accountHeading : newTab.signInHeading).toBeVisible();
      });
    }
  });

  test.describe('signed in (saved session)', () => {
    test.use({ storageState: AUTH_STATE_PATH });

    test('signing out returns to the sign-in form and clears the stored session', async ({ signInPage }) => {
      await signInPage.goto();
      await expect(signInPage.accountHeading).toBeVisible();

      await signInPage.signOut();

      await expect(signInPage.signInHeading).toBeVisible();
      await expect(signInPage.accountHeading).toBeHidden();
      expect(await signInPage.hasStoredSession(SESSION_STORAGE.rememberMe.storage)).toBe(false);
    });
  });
});
