import { test, expect } from '@fixtures';
import { ACTIONABILITY as A } from '@data/dynamic';

/**
 * Before acting, Playwright waits until the element is visible, stable, enabled and able to
 * receive the click. These tests show each check doing the waiting for us — and what happens
 * when a test opts out of it.
 */
test.describe('Dynamic elements — Actionability', () => {
  test.beforeEach(async ({ actionabilityPage }) => {
    await actionabilityPage.goto();
  });

  test.describe('enabled check', () => {
    test('a disabled button cannot be clicked: the action times out', async ({ actionabilityPage }) => {
      await expect(actionabilityPage.submitOrderButton).toBeDisabled();

      await expect(actionabilityPage.submitOrderButton.click({ timeout: 1_000 })).rejects.toThrow(
        /not enabled/,
      );
      await expect(actionabilityPage.submitResult).toBeHidden();
    });

    test('click waits for the button to become enabled', async ({ actionabilityPage }) => {
      await actionabilityPage.prepareOrderButton.click();
      await expect(actionabilityPage.submitOrderButton).toBeDisabled();

      // No toBeEnabled() first: the click's own actionability check waits ~2 s.
      await actionabilityPage.submitOrderButton.click();

      await expect(actionabilityPage.submitResult).toHaveText(A.orderSubmitted);
    });
  });

  test.describe('receives-events check', () => {
    test('click waits until a loading overlay stops covering the button', async ({ actionabilityPage }) => {
      await actionabilityPage.refreshDataButton.click();
      await expect(actionabilityPage.refreshDataButton).toBeDisabled();

      await actionabilityPage.exportButton.click();

      await expect(actionabilityPage.exportResult).toHaveText(A.reportExported);
    });

    test('a forced click skips the checks and lands on the overlay, so nothing happens', async ({
      actionabilityPage,
    }) => {
      await actionabilityPage.refreshDataButton.click();

      // Deliberate: shows why `force` hides real problems. The rest of the suite bans it via ESLint.
      // eslint-disable-next-line playwright/no-force-option
      await actionabilityPage.exportButton.click({ force: true });

      await expect(actionabilityPage.exportResult).toBeHidden();
      await expect(actionabilityPage.refreshDataButton).toBeEnabled(); // overlay gone
      await expect(actionabilityPage.exportResult).toBeHidden(); // the forced click really did nothing
    });
  });

  test.describe('stable check', () => {
    test('click waits for a sliding button to stop moving', async ({ actionabilityPage }) => {
      await actionabilityPage.showOfferButton.click();

      await actionabilityPage.claimOfferButton.click();

      await expect(actionabilityPage.offerResult).toHaveText(A.offerClaimed);
    });
  });

  test.describe('visible / in view', () => {
    test('click scrolls a button inside a scrollable box into view', async ({ actionabilityPage }) => {
      await expect(actionabilityPage.acceptTermsButton).not.toBeInViewport();

      await actionabilityPage.acceptTermsButton.click();

      await expect(actionabilityPage.acceptTermsButton).toBeInViewport();
      await expect(actionabilityPage.termsResult).toHaveText(A.termsAccepted);
    });
  });
});
