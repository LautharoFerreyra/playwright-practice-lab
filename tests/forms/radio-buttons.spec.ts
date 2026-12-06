import { test, expect } from '@fixtures';
import { BROWSERS } from '@data/forms';
import { labelled } from '@utils/text';

test.describe('Forms — Radio buttons', () => {
  test.beforeEach(async ({ radioButtonsPage }) => {
    await radioButtonsPage.goto();
  });

  test('no browser is selected initially', async ({ radioButtonsPage }) => {
    for (const browser of [...BROWSERS.enabled, BROWSERS.disabled]) {
      await expect(radioButtonsPage.radio(browser)).not.toBeChecked();
    }
    await expect(radioButtonsPage.selectedBrowser).toHaveText(labelled('Selected browser', 'none'));
  });

  for (const browser of BROWSERS.enabled) {
    test(`selecting ${browser} checks only that option`, async ({ radioButtonsPage }) => {
      await radioButtonsPage.radio(browser).check();

      await expect(radioButtonsPage.radio(browser)).toBeChecked();
      for (const other of BROWSERS.enabled.filter((b) => b !== browser)) {
        await expect(radioButtonsPage.radio(other)).not.toBeChecked();
      }
      await expect(radioButtonsPage.selectedBrowser).toHaveText(labelled('Selected browser', browser));
    });
  }

  test('selecting another option moves the selection', async ({ radioButtonsPage }) => {
    await radioButtonsPage.radio('Firefox').check();
    await radioButtonsPage.radio('Safari').check();

    await expect(radioButtonsPage.radio('Safari')).toBeChecked();
    await expect(radioButtonsPage.radio('Firefox')).not.toBeChecked();
  });

  test(`${BROWSERS.disabled} is disabled and the others are enabled`, async ({ radioButtonsPage }) => {
    await expect(radioButtonsPage.radio(BROWSERS.disabled)).toBeDisabled();
    for (const browser of BROWSERS.enabled) {
      await expect(radioButtonsPage.radio(browser)).toBeEnabled();
    }
  });

  test('a radio cannot be unchecked directly', async ({ radioButtonsPage }) => {
    await radioButtonsPage.radio('Chrome').check();

    await expect(radioButtonsPage.radio('Chrome').uncheck()).rejects.toThrow('Cannot uncheck radio button');
    await expect(radioButtonsPage.radio('Chrome')).toBeChecked();
  });
});
