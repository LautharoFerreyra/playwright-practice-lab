import { test, expect } from '@fixtures';
import { OpenedPage, WindowsPage } from '@pages/browser/WindowsPage';
import { WINDOWS as W } from '@data/browser';
import { getValidity } from '@utils/validity';

test.describe('Browser interactions — Tabs & windows', () => {
  test.beforeEach(async ({ windowsPage }) => {
    await windowsPage.goto();
  });

  test.describe('new tab and popup window', () => {
    test('the help article opens in a new tab and the original page stays put', async ({
      windowsPage,
      page,
    }) => {
      const originalUrl = page.url();

      const helpTab = new OpenedPage(await windowsPage.openPopup(windowsPage.helpArticleLink));

      await expect(helpTab.page).toHaveURL(new RegExp(`${W.helpArticle.path}$`));
      await expect(helpTab.heading).toHaveText(W.helpArticle.heading);
      expect(page.url()).toBe(originalUrl);
      await expect(windowsPage.heading).toHaveText('Tabs & Windows');
    });

    test('the preview window closes itself with its own button', async ({ windowsPage, context }) => {
      const preview = new OpenedPage(await windowsPage.openPopup(windowsPage.previewWindowButton));
      await expect(preview.page).toHaveURL(new RegExp(`${W.preview.path}$`));
      await expect(preview.heading).toHaveText(W.preview.heading);
      expect(context.pages()).toHaveLength(2);

      const closed = preview.page.waitForEvent('close');
      await preview.closeWindowButton.click();
      await closed;

      expect(context.pages()).toHaveLength(1);
    });
  });

  test.describe('sign-in popup (Acme ID)', () => {
    test('allowing access closes the popup and signs the user in', async ({ windowsPage }) => {
      const popup = await windowsPage.openAcmeSignIn();
      await popup.fillCredentials({ username: W.acme.email, password: W.acme.password });

      const closed = popup.waitForClose();
      await popup.allowButton.click();
      await closed;

      await expect(windowsPage.acmeStatus).toHaveText(W.acme.signedIn(W.acme.email));
      await expect(windowsPage.acmeSignOutButton).toBeVisible();
    });

    test('denying access closes the popup and reports it', async ({ windowsPage }) => {
      const popup = await windowsPage.openAcmeSignIn();

      const closed = popup.waitForClose();
      await popup.denyButton.click();
      await closed;

      await expect(windowsPage.acmeStatus).toHaveText(W.acme.denied);
    });

    test('closing the popup window cancels the sign-in', async ({ windowsPage }) => {
      const popup = await windowsPage.openAcmeSignIn();

      await popup.page.close();

      await expect(windowsPage.acmeStatus).toHaveText(W.acme.cancelled);
    });

    test('the popup stays open when "Allow" is clicked without credentials', async ({ windowsPage }) => {
      const popup = await windowsPage.openAcmeSignIn();

      await popup.allowButton.click();

      expect(popup.page.isClosed()).toBe(false);
      expect((await getValidity(popup.emailInput)).flags).toContain('valueMissing');
      await expect(windowsPage.acmeStatus).toHaveText(W.acme.waiting);
    });
  });

  test.describe('several tabs', () => {
    test('each report opens in its own tab with its own content', async ({ windowsPage, context }) => {
      for (const report of W.reports) {
        const tab = new OpenedPage(await windowsPage.openPopup(windowsPage.reportLink(report.link)));

        await expect(tab.heading).toHaveText(report.heading);
        await expect(tab.content).toContainText(report.metric);
        await expect(tab.content).toContainText(report.value);
      }

      // The opener plus one tab per report, all in the same browser context.
      expect(context.pages()).toHaveLength(1 + W.reports.length);
    });

    test('tabs of the same browser context stay in sync', async ({ windowsPage, context }) => {
      const secondTab = new WindowsPage(await context.newPage());
      await secondTab.goto();
      await expect(windowsPage.unreadCount).toHaveText(W.initialUnread);

      await secondTab.markAllReadButton.click();
      await expect(windowsPage.unreadCount).toHaveText('0');

      await windowsPage.newMessageButton.click();
      await expect(secondTab.unreadCount).toHaveText('1');
    });

    test('a separate browser context does not share that state', async ({ windowsPage, browser }) => {
      await windowsPage.markAllReadButton.click();
      await expect(windowsPage.unreadCount).toHaveText('0');

      const otherContext = await browser.newContext();
      const otherUser = new WindowsPage(await otherContext.newPage());
      await otherUser.goto();

      await expect(otherUser.unreadCount).toHaveText(W.initialUnread);
      await otherContext.close();
    });
  });
});
