import { test, expect } from '@fixtures';
import { AGE_BOUNDARIES, REGISTRATION, SIGN_UP, TEAM, VALIDATION_MESSAGES as MSG } from '@data/forms';
import { uniqueEmail, uniqueUsername } from '@utils/unique';
import { getValidity, type ValidityFlag } from '@utils/validity';

test.describe('Forms — Validation', () => {
  test.beforeEach(async ({ validationPage }) => {
    await validationPage.goto();
  });

  test.describe('registration (client and server rules)', () => {
    test('submitting empty shows a required error for every field', async ({ validationPage }) => {
      const { registration } = validationPage;

      await registration.submitButton.click();

      await expect(registration.errors).toHaveText([MSG.emailRequired, MSG.ageRequired]);
      await expect(registration.emailInput).toHaveAttribute('aria-invalid', 'true');
      await expect(registration.ageInput).toHaveAttribute('aria-invalid', 'true');
      await expect(registration.result).toBeHidden();
    });

    for (const { age } of AGE_BOUNDARIES.filter((b) => b.accepted)) {
      test(`boundary age ${age} is accepted`, async ({ validationPage }) => {
        const { registration } = validationPage;

        await registration.submit({ email: uniqueEmail(), age });

        await expect(registration.result).toHaveText(MSG.formSubmitted);
        await expect(registration.errors).toHaveCount(0);
      });
    }

    for (const { age } of AGE_BOUNDARIES.filter((b) => !b.accepted)) {
      test(`out-of-range age ${age} is rejected`, async ({ validationPage }) => {
        const { registration } = validationPage;

        await registration.submit({ email: uniqueEmail(), age });

        await expect(registration.errors).toHaveText([MSG.ageOutOfRange]);
        await expect(registration.ageInput).toHaveAttribute('aria-invalid', 'true');
        await expect(registration.result).toBeHidden();
      });
    }

    test('a malformed email is rejected', async ({ validationPage }) => {
      const { registration } = validationPage;

      await registration.submit({ email: REGISTRATION.invalidEmail, age: REGISTRATION.validAge });

      await expect(registration.errors).toHaveText([MSG.emailInvalid]);
      await expect(registration.emailInput).toHaveAttribute('aria-invalid', 'true');
    });

    test('an already registered email is rejected by the server', async ({ validationPage, page }) => {
      const { registration } = validationPage;
      const registerResponse = page.waitForResponse('**/api/register');

      await registration.submit({ email: REGISTRATION.takenEmail, age: REGISTRATION.validAge });

      expect((await registerResponse).status()).toBe(409);
      await expect(registration.errors).toHaveText([MSG.emailTaken]);
      await expect(registration.emailInput).toHaveAttribute('aria-invalid', 'true');
      await expect(registration.result).toBeHidden();
    });

    test('field errors clear after a valid resubmission', async ({ validationPage }) => {
      const { registration } = validationPage;
      await registration.submit({ email: REGISTRATION.invalidEmail, age: REGISTRATION.validAge });
      await expect(registration.emailInput).toHaveAttribute('aria-invalid', 'true');

      await registration.submit({ email: uniqueEmail(), age: REGISTRATION.validAge });

      await expect(registration.result).toHaveText(MSG.formSubmitted);
      await expect(registration.errors).toHaveCount(0);
      await expect(registration.emailInput).toHaveAttribute('aria-invalid', 'false');
    });
  });

  test.describe('sign-up (live checks)', () => {
    test('password rules turn to "met" as the password is typed', async ({ validationPage }) => {
      const { signUp } = validationPage;

      for (const step of SIGN_UP.passwordProgression) {
        await signUp.passwordInput.fill(step.value);

        for (const rule of SIGN_UP.rules) {
          const met = (step.met as readonly string[]).includes(rule);
          await expect(signUp.passwordRule(rule), `"${rule}" after typing "${step.value}"`).toHaveText(
            met ? /^\W*Met:/ : /^\W*Not met:/,
          );
        }
      }
    });

    test('a taken username is reported when leaving the field', async ({ validationPage }) => {
      const { signUp } = validationPage;

      await signUp.enterUsername(SIGN_UP.takenUsername);

      await expect(signUp.usernameHint).toHaveText(MSG.usernameTaken(SIGN_UP.takenUsername));
      await expect(signUp.usernameInput).toHaveAttribute('aria-invalid', 'true');
    });

    test('a free username is reported as available', async ({ validationPage }) => {
      const { signUp } = validationPage;
      const username = uniqueUsername();

      await signUp.enterUsername(username);

      await expect(signUp.usernameHint).toHaveText(MSG.usernameAvailable(username));
    });

    test('a mocked availability check makes any username available', async ({ validationPage, page }) => {
      // Intercept the server check and answer "available" for whatever name was requested.
      await page.route('**/api/usernames/*', async (route) => {
        const requested = decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop() ?? '');
        await route.fulfill({ json: { username: requested, available: true } });
      });

      await validationPage.signUp.enterUsername(SIGN_UP.takenUsername);

      await expect(validationPage.signUp.usernameHint).toHaveText(
        MSG.usernameAvailable(SIGN_UP.takenUsername),
      );
    });

    test('sign-up is enabled only when the passwords match', async ({ validationPage }) => {
      const { signUp } = validationPage;
      const username = uniqueUsername();
      await signUp.enterUsername(username);
      await expect(signUp.usernameHint).toHaveText(MSG.usernameAvailable(username));
      await signUp.passwordInput.fill(SIGN_UP.password);

      await signUp.confirmPasswordInput.fill(`${SIGN_UP.password}x`);
      await expect(signUp.submitButton).toBeDisabled();

      await signUp.confirmPasswordInput.fill(SIGN_UP.password);
      await expect(signUp.submitButton).toBeEnabled();

      await signUp.submitButton.click();
      await expect(signUp.welcomeMessage).toHaveText(MSG.welcome(username));
    });
  });

  test.describe('browser (native) validation', () => {
    test('an empty submit is blocked by the required fields only', async ({ validationPage }) => {
      const { team } = validationPage;

      await team.submitButton.click();

      expect(await getValidity(team.nameInput)).toEqual({ valid: false, flags: ['valueMissing'] });
      expect(await getValidity(team.sizeInput)).toEqual({ valid: false, flags: ['valueMissing'] });
      expect(await getValidity(team.websiteInput)).toEqual({ valid: true, flags: [] });
      await expect(team.result).toBeHidden();
    });

    const invalidFields: {
      field: 'nameInput' | 'sizeInput' | 'websiteInput';
      value: string;
      flag: ValidityFlag;
    }[] = [
      { field: 'nameInput', value: TEAM.invalid.name, flag: 'tooShort' },
      { field: 'sizeInput', value: TEAM.invalid.size, flag: 'rangeUnderflow' },
      { field: 'websiteInput', value: TEAM.invalid.website, flag: 'typeMismatch' },
    ];

    for (const { field, value, flag } of invalidFields) {
      test(`"${value}" in ${field} fails with ${flag}`, async ({ validationPage }) => {
        const input = validationPage.team[field];

        await input.fill(value);

        expect(await getValidity(input)).toEqual({ valid: false, flags: [flag] });
      });
    }

    test('valid values create the team', async ({ validationPage }) => {
      const { team } = validationPage;

      await team.nameInput.fill(TEAM.valid.name);
      await team.sizeInput.fill(TEAM.valid.size);
      await team.websiteInput.fill(TEAM.valid.website);
      await team.submitButton.click();

      await expect(team.result).toHaveText(MSG.teamCreated(TEAM.valid.name));
    });
  });
});
