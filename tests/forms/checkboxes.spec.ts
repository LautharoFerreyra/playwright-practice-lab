import { test, expect } from '@fixtures';
import { labelled } from '@utils/text';

test.describe('Forms — Checkboxes', () => {
  test.beforeEach(async ({ checkboxesPage }) => {
    await checkboxesPage.goto();
  });

  test('both checkboxes start unchecked', async ({ checkboxesPage }) => {
    await expect(checkboxesPage.newsletterCheckbox).not.toBeChecked();
    await expect(checkboxesPage.termsCheckbox).not.toBeChecked();
    await expect(checkboxesPage.newsletterState).toHaveText(labelled('Newsletter', 'unchecked'));
    await expect(checkboxesPage.termsState).toHaveText(labelled('Terms', 'unchecked'));
  });

  test('checking both updates the checkboxes and the state card', async ({ checkboxesPage }) => {
    await checkboxesPage.newsletterCheckbox.check();
    await checkboxesPage.termsCheckbox.check();

    await expect(checkboxesPage.newsletterCheckbox).toBeChecked();
    await expect(checkboxesPage.termsCheckbox).toBeChecked();
    await expect(checkboxesPage.newsletterState).toHaveText(labelled('Newsletter', 'checked'));
    await expect(checkboxesPage.termsState).toHaveText(labelled('Terms', 'checked'));
  });

  test('check() is idempotent while click() toggles', async ({ checkboxesPage }) => {
    await checkboxesPage.newsletterCheckbox.check();
    await checkboxesPage.newsletterCheckbox.check();
    await expect(checkboxesPage.newsletterCheckbox).toBeChecked();

    await checkboxesPage.newsletterCheckbox.click();
    await expect(checkboxesPage.newsletterCheckbox).not.toBeChecked();
  });

  test('unchecking one checkbox leaves the other unchanged', async ({ checkboxesPage }) => {
    await checkboxesPage.newsletterCheckbox.check();
    await checkboxesPage.termsCheckbox.check();

    await checkboxesPage.newsletterCheckbox.uncheck();

    await expect(checkboxesPage.newsletterState).toHaveText(labelled('Newsletter', 'unchecked'));
    await expect(checkboxesPage.termsState).toHaveText(labelled('Terms', 'checked'));
  });

  for (const checked of [true, false]) {
    test(`setChecked(${checked}) sets the state directly`, async ({ checkboxesPage }) => {
      await checkboxesPage.termsCheckbox.setChecked(!checked);
      await checkboxesPage.termsCheckbox.setChecked(checked);

      await expect(checkboxesPage.termsCheckbox).toBeChecked({ checked });
      await expect(checkboxesPage.termsState).toHaveText(
        labelled('Terms', checked ? 'checked' : 'unchecked'),
      );
    });
  }
});
