import { test, expect } from '@fixtures';
import { FRAMES as F } from '@data/browser';

test.describe('Browser interactions — Iframes', () => {
  test.beforeEach(async ({ iframePage }) => {
    await iframePage.goto();
  });

  test('a form inside an inline (srcdoc) iframe can be filled and submitted', async ({ iframePage }) => {
    await iframePage.embeddedNameInput.fill(F.embeddedForm.name);
    await iframePage.embeddedSubmitButton.click();

    await expect(iframePage.embeddedResult).toHaveText(F.embeddedForm.greeting(F.embeddedForm.name));
  });

  test('iframe content is not reachable from the parent page without entering the frame', async ({
    iframePage,
  }) => {
    await expect(iframePage.embeddedNameInput).toBeVisible();

    await expect(iframePage.main.getByLabel('Name')).toHaveCount(0);
  });

  test('a widget iframe loaded by URL can be used like a page', async ({ iframePage }) => {
    await expect(iframePage.newsletterFrameElement).toHaveAttribute('src', F.newsletter.src);

    await iframePage.newsletterEmailInput.fill(F.newsletter.email);
    await iframePage.weeklyDigestCheckbox.check();
    await iframePage.subscribeButton.click();

    await expect(iframePage.newsletterConfirmation).toHaveText(F.newsletter.subscribed(F.newsletter.email));
  });
});
