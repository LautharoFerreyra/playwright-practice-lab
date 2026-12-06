import { test, expect } from '@fixtures';
import { INPUT_DEFAULTS, INPUT_VALUES } from '@data/forms';
import { labelled } from '@utils/text';
import type { SummaryField } from '@pages/forms/InputsPage';

test.describe('Forms — Text inputs', () => {
  test.beforeEach(async ({ inputsPage }) => {
    await inputsPage.goto();
  });

  test('the summary starts empty with the default range value', async ({ inputsPage }) => {
    for (const field of ['email', 'password', 'number', 'date'] as const) {
      await expect(inputsPage.summaryValue(field)).toHaveText(INPUT_DEFAULTS.emptySummary);
    }
    await expect(inputsPage.summaryValue('range')).toHaveText(INPUT_DEFAULTS.range);
  });

  test('typing a username echoes it back', async ({ inputsPage }) => {
    // pressSequentially fires a key event per character, like a real user typing.
    await inputsPage.usernameInput.pressSequentially(INPUT_VALUES.username);

    await expect(inputsPage.usernameInput).toHaveValue(INPUT_VALUES.username);
    await expect(inputsPage.usernameEcho).toHaveText(labelled('You entered', INPUT_VALUES.username));
  });

  test('email, number and date values are reflected in the summary', async ({ inputsPage }) => {
    const entries: [SummaryField, string][] = [
      ['email', INPUT_VALUES.email],
      ['number', INPUT_VALUES.number],
      ['date', INPUT_VALUES.date],
    ];
    await inputsPage.emailInput.fill(INPUT_VALUES.email);
    await inputsPage.numberInput.fill(INPUT_VALUES.number);
    await inputsPage.dateInput.fill(INPUT_VALUES.date);

    for (const [field, value] of entries) {
      await expect(inputsPage.summaryValue(field)).toHaveText(value);
    }
  });

  test('the password is masked in the summary, never shown in plain text', async ({ inputsPage }) => {
    await inputsPage.passwordInput.fill(INPUT_VALUES.password);

    await expect(inputsPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(inputsPage.summaryValue('password')).toHaveText(INPUT_DEFAULTS.maskedPassword);
    await expect(inputsPage.summaryValue('password')).not.toContainText(INPUT_VALUES.password);
  });

  test('moving the range slider updates its label, badge and summary', async ({ inputsPage }) => {
    await inputsPage.rangeInput.fill(INPUT_VALUES.range);

    await expect(inputsPage.rangeInput).toHaveValue(INPUT_VALUES.range);
    await expect(inputsPage.rangeInput).toHaveAccessibleName(`Range (Value: ${INPUT_VALUES.range})`);
    await expect(inputsPage.rangeBadge).toHaveText(INPUT_VALUES.range);
    await expect(inputsPage.summaryValue('range')).toHaveText(INPUT_VALUES.range);
  });

  test('clearing a field restores the empty summary value', async ({ inputsPage }) => {
    await inputsPage.emailInput.fill(INPUT_VALUES.email);
    await expect(inputsPage.summaryValue('email')).toHaveText(INPUT_VALUES.email);

    await inputsPage.emailInput.clear();

    await expect(inputsPage.emailInput).toBeEmpty();
    await expect(inputsPage.summaryValue('email')).toHaveText(INPUT_DEFAULTS.emptySummary);
  });
});
