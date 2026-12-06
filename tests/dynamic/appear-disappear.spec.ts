import { test, expect } from '@fixtures';
import { APPEAR_DISAPPEAR as A, TIMINGS as T } from '@data/dynamic';

test.describe('Dynamic elements — Appear & disappear', () => {
  test.describe('real time', () => {
    test.beforeEach(async ({ appearDisappearPage }) => {
      await appearDisappearPage.goto();
    });

    test('a delayed element is awaited by the assertion itself, without a sleep', async ({
      appearDisappearPage,
    }) => {
      await expect(appearDisappearPage.delayedElement).toHaveCount(0);

      await appearDisappearPage.showElementButton.click();

      // ~3 s: within the default 5 s expect timeout, so no explicit timeout is needed.
      await expect(appearDisappearPage.delayedElement).toHaveText(A.delayed);
    });

    test('an element slower than the default timeout gets an explicit, bounded timeout', async ({
      appearDisappearPage,
    }) => {
      await appearDisappearPage.loadSlowlyButton.click();

      // ~7 s: longer than the 5 s default, so this one assertion gets its own timeout.
      await expect(appearDisappearPage.slowElement).toHaveText(A.slow, {
        timeout: T.slowElementMs + T.marginMs,
      });
    });

    test('a spinner is shown while loading and replaced by the result', async ({ appearDisappearPage }) => {
      await appearDisappearPage.startLoadingButton.click();

      await expect(appearDisappearPage.spinner).toHaveText(A.spinner);
      await expect(appearDisappearPage.spinner).toHaveRole('status');

      await expect(appearDisappearPage.spinner).toBeHidden();
      await expect(appearDisappearPage.loadingResult).toHaveText(A.loaded);
    });

    test('a toast appears and goes away by itself', async ({ appearDisappearPage }) => {
      await appearDisappearPage.saveDraftButton.click();

      await expect(appearDisappearPage.toast).toHaveText(A.toast);
      await expect(appearDisappearPage.toast).toBeHidden({ timeout: T.toastLifetimeMs + T.marginMs });
    });

    test('a removed element leaves the DOM, a hidden one stays in it', async ({ appearDisappearPage }) => {
      await appearDisappearPage.removeElementButton.click();
      await appearDisappearPage.hideElementButton.click();

      // Both are invisible to the user...
      await expect(appearDisappearPage.removableElement).toBeHidden();
      await expect(appearDisappearPage.hideableElement).toBeHidden();
      // ...but only one is gone from the page.
      await expect(appearDisappearPage.removableElement).not.toBeAttached();
      await expect(appearDisappearPage.hideableElement).toBeAttached();
      await expect(appearDisappearPage.removeElementButton).toBeDisabled();
    });

    test('"Reset both" brings back the removed and the hidden element', async ({ appearDisappearPage }) => {
      await appearDisappearPage.removeElementButton.click();
      await appearDisappearPage.hideElementButton.click();

      await appearDisappearPage.resetButton.click();

      await expect(appearDisappearPage.removableElement).toHaveText(A.toBeRemoved);
      await expect(appearDisappearPage.hideableElement).toHaveText(A.toBeHidden);
      await expect(appearDisappearPage.hideableElement).toBeVisible();
      await expect(appearDisappearPage.removeElementButton).toBeEnabled();
    });
  });

  test.describe('controlled time (page.clock)', () => {
    test('clicking again restarts the delay', async ({ appearDisappearPage, page }) => {
      // Fake timers: time only moves when the test says so, so "it is NOT there yet" is provable.
      await page.clock.install();
      await appearDisappearPage.goto();
      await page.clock.pauseAt(Date.now() + 1_000);

      await appearDisappearPage.showElementButton.click();
      await page.clock.runFor(T.delayedElementMs - 1_000);
      await appearDisappearPage.showElementButton.click(); // restart

      // Past the original deadline: it would be visible now if the click had not restarted the timer.
      await page.clock.runFor(T.delayedElementMs - 1_000);
      await expect(appearDisappearPage.delayedElement).toHaveCount(0);

      // Full delay since the second click.
      await page.clock.runFor(1_000);
      await expect(appearDisappearPage.delayedElement).toHaveText(A.delayed);
    });
  });
});
