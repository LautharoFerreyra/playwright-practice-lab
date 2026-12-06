import { test, expect } from '@fixtures';
import { PROGRESS as P } from '@data/dynamic';

test.describe('Dynamic elements — Progress bar', () => {
  test.beforeEach(async ({ progressBarPage }) => {
    await progressBarPage.goto();
  });

  test('starts at 0 % with only "Start" available', async ({ progressBarPage }) => {
    await expect(progressBarPage.progressBar).toHaveAttribute('aria-valuenow', '0');
    await expect(progressBarPage.progressValue).toHaveText('0%');
    await expect(progressBarPage.startButton).toBeEnabled();
    await expect(progressBarPage.stopButton).toBeDisabled();
  });

  test('runs to 100 % and reports completion', async ({ progressBarPage }) => {
    await progressBarPage.startButton.click();
    await expect(progressBarPage.startButton).toBeDisabled();
    await expect(progressBarPage.stopButton).toBeEnabled();

    // 20 steps × 200 ms ≈ 4 s: a web-first assertion simply keeps retrying until it is true.
    await expect(progressBarPage.progressBar).toHaveAttribute('aria-valuenow', '100', { timeout: 10_000 });

    await expect(progressBarPage.progressValue).toHaveText('100%');
    await expect(progressBarPage.result).toHaveText(P.completed);
    await expect(progressBarPage.startButton).toBeEnabled();
    await expect(progressBarPage.stopButton).toBeDisabled();
  });

  test(`can be stopped once it reaches ${P.stopFrom} %`, async ({ progressBarPage }) => {
    await progressBarPage.startButton.click();

    // expect.poll retries any async function — here, reading a number — until the matcher passes.
    // A short interval matters: the value jumps 5 % every 200 ms.
    await expect
      .poll(() => progressBarPage.currentValue(), { intervals: [50], timeout: 10_000 })
      .toBeGreaterThanOrEqual(P.stopFrom);
    await progressBarPage.stopButton.click();
    // Let the UI settle on its final value before reading it.
    await expect(progressBarPage.result).toHaveText(/^Stopped at \d+%$/);

    const stoppedAt = await progressBarPage.currentValue();
    expect(stoppedAt).toBeGreaterThanOrEqual(P.stopFrom);
    expect(stoppedAt).toBeLessThanOrEqual(P.stopBy);
    await expect(progressBarPage.result).toHaveText(P.stoppedAt(stoppedAt));
    await expect(progressBarPage.progressValue).toHaveText(`${stoppedAt}%`);
    await expect(progressBarPage.startButton).toBeEnabled();
  });
});
