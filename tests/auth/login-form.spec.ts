import { test, expect } from '@fixtures';
import { INVALID_USERS, VALID_USER } from '@data/users';
import { AUTH_MESSAGES } from '@data/messages';
import { LOGIN_FORM_RULES } from '@data/rules';

test.describe('Authentication — Login form validation', () => {
  test.describe('form behaviour', () => {
    test.beforeEach(async ({ loginFormPage }) => {
      await loginFormPage.goto();
    });

    const emptyFieldCases = [
      {
        title: 'both fields empty',
        credentials: INVALID_USERS.empty,
        expectedErrors: [AUTH_MESSAGES.usernameRequired, AUTH_MESSAGES.passwordRequired],
        usernameInvalid: true,
        passwordInvalid: true,
      },
      {
        title: 'username empty',
        credentials: { username: '', password: VALID_USER.password },
        expectedErrors: [AUTH_MESSAGES.usernameRequired],
        usernameInvalid: true,
        passwordInvalid: false,
      },
      {
        title: 'password empty',
        credentials: { username: VALID_USER.username, password: '' },
        expectedErrors: [AUTH_MESSAGES.passwordRequired],
        usernameInvalid: false,
        passwordInvalid: true,
      },
    ];

    for (const { title, credentials, expectedErrors, usernameInvalid, passwordInvalid } of emptyFieldCases) {
      test(`submitting with ${title} shows required-field errors`, async ({ loginFormPage }) => {
        await loginFormPage.login(credentials);

        await expect(loginFormPage.fieldErrors).toHaveText(expectedErrors);
        await expect(loginFormPage.usernameInput).toHaveAttribute('aria-invalid', String(usernameInvalid));
        await expect(loginFormPage.passwordInput).toHaveAttribute('aria-invalid', String(passwordInvalid));
        await expect(loginFormPage.result).toBeHidden();
      });
    }

    test('a wrong password shows an error and the remaining attempts', async ({ loginFormPage }) => {
      await loginFormPage.login(INVALID_USERS.wrongPassword);

      await expect(loginFormPage.result).toHaveText(AUTH_MESSAGES.invalidCredentials);
      await expect(loginFormPage.result).toHaveRole('alert');
      await expect(loginFormPage.attemptsLeft).toHaveText(
        AUTH_MESSAGES.attemptsLeft(LOGIN_FORM_RULES.maxAttempts - 1),
      );
    });

    test('valid credentials show a success message', async ({ loginFormPage }) => {
      await loginFormPage.login(VALID_USER);

      await expect(loginFormPage.result).toHaveText(AUTH_MESSAGES.loginSuccessful);
      await expect(loginFormPage.result).toHaveRole('status');
      await expect(loginFormPage.fieldErrors).toHaveCount(0);
    });

    test('"Show password" toggles password visibility', async ({ loginFormPage }) => {
      await loginFormPage.passwordInput.fill(VALID_USER.password);
      await expect(loginFormPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(loginFormPage.showPasswordButton).toHaveAttribute('aria-pressed', 'false');

      await loginFormPage.showPasswordButton.click();
      await expect(loginFormPage.passwordInput).toHaveAttribute('type', 'text');
      await expect(loginFormPage.showPasswordButton).toHaveAttribute('aria-pressed', 'true');

      await loginFormPage.showPasswordButton.click();
      await expect(loginFormPage.passwordInput).toHaveAttribute('type', 'password');
    });
  });

  test.describe('lockout', () => {
    test(`locks the form after ${LOGIN_FORM_RULES.maxAttempts} failed attempts and unlocks after the lockout period`, async ({
      loginFormPage,
      page,
    }) => {
      // Control time instead of waiting 30 real seconds. Must be installed before the page loads.
      await page.clock.install();
      await loginFormPage.goto();

      for (let left = LOGIN_FORM_RULES.maxAttempts - 1; left > 0; left--) {
        await loginFormPage.login(INVALID_USERS.wrongPassword);
        await expect(loginFormPage.attemptsLeft).toHaveText(AUTH_MESSAGES.attemptsLeft(left));
      }
      await loginFormPage.login(INVALID_USERS.wrongPassword);

      await expect(loginFormPage.result).toHaveText(AUTH_MESSAGES.tooManyAttempts);
      await expect(loginFormPage.attemptsLeft).toBeHidden();
      await expect(loginFormPage.usernameInput).toBeDisabled();
      await expect(loginFormPage.passwordInput).toBeDisabled();
      await expect(loginFormPage.loginButton).toBeDisabled();

      await page.clock.fastForward(LOGIN_FORM_RULES.lockoutMs + 1_000);

      await expect(loginFormPage.loginButton).toBeEnabled();
      await loginFormPage.login(VALID_USER);
      await expect(loginFormPage.result).toHaveText(AUTH_MESSAGES.loginSuccessful);
    });
  });
});
