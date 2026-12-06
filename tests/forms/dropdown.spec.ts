import { test, expect } from '@fixtures';
import { COUNTRIES, SHIRT_SIZES } from '@data/forms';
import { labelled } from '@utils/text';

test.describe('Forms — Dropdowns', () => {
  test.beforeEach(async ({ dropdownPage }) => {
    await dropdownPage.goto();
  });

  test.describe('native select', () => {
    test('starts on the placeholder and lists every country', async ({ dropdownPage }) => {
      await expect(dropdownPage.countrySelect).toHaveValue('');
      await expect(dropdownPage.countrySelect.getByRole('option')).toHaveText([
        'Select country',
        ...COUNTRIES,
      ]);
      await expect(dropdownPage.countryResult).toHaveText(labelled('Selected country', 'none'));
    });

    test('selects an option by its visible label', async ({ dropdownPage }) => {
      await dropdownPage.countrySelect.selectOption({ label: 'Germany' });

      await expect(dropdownPage.countrySelect).toHaveValue('Germany');
      await expect(dropdownPage.countryResult).toHaveText(labelled('Selected country', 'Germany'));
    });

    test('selects an option by its value', async ({ dropdownPage }) => {
      await dropdownPage.countrySelect.selectOption({ value: 'United States' });

      await expect(dropdownPage.countrySelect).toHaveValue('United States');
      await expect(dropdownPage.countryResult).toHaveText(labelled('Selected country', 'United States'));
    });
  });

  test.describe('native multi-select', () => {
    test('selects several options at once', async ({ dropdownPage }) => {
      await dropdownPage.languagesSelect.selectOption(['English', 'Spanish']);

      await expect(dropdownPage.languagesSelect).toHaveValues(['English', 'Spanish']);
      await expect(dropdownPage.languagesResult).toHaveText(
        labelled('Selected languages', 'English, Spanish'),
      );
    });

    test('a new selection replaces the previous one', async ({ dropdownPage }) => {
      await dropdownPage.languagesSelect.selectOption(['English', 'Spanish']);
      await dropdownPage.languagesSelect.selectOption(['Polish']);

      await expect(dropdownPage.languagesSelect).toHaveValues(['Polish']);
      await expect(dropdownPage.languagesResult).toHaveText(labelled('Selected languages', 'Polish'));
    });
  });

  test.describe('custom dropdown (button + listbox)', () => {
    test('opens a list with every size and picks one by clicking', async ({ dropdownPage }) => {
      await dropdownPage.shirtSizeButton.click();
      await expect(dropdownPage.shirtSizeButton).toHaveAttribute('aria-expanded', 'true');
      await expect(dropdownPage.shirtSizeList.getByRole('option')).toHaveText([...SHIRT_SIZES]);

      await dropdownPage.shirtSizeList.getByRole('option', { name: 'Large' }).click();

      await expect(dropdownPage.shirtSizeList).toBeHidden();
      await expect(dropdownPage.shirtSizeButton).toContainText('Large');
      await expect(dropdownPage.sizeResult).toHaveText(labelled('Selected size', 'Large'));
    });

    test('selectOption() cannot drive it because it is not a <select>', async ({ dropdownPage }) => {
      await expect(dropdownPage.shirtSizeButton.selectOption('Large', { timeout: 2_000 })).rejects.toThrow(
        'Element is not a <select> element',
      );
      await expect(dropdownPage.sizeResult).toHaveText(labelled('Selected size', 'none'));
    });

    test('the page object picks a size the way a user does', async ({ dropdownPage }) => {
      await dropdownPage.chooseShirtSize('Medium');

      await expect(dropdownPage.sizeResult).toHaveText(labelled('Selected size', 'Medium'));
    });
  });
});
