import { test, expect } from '@fixtures';
import { MODALS as M } from '@data/browser';

test.describe('Browser interactions — Modals', () => {
  test.describe('page modals', () => {
    test.beforeEach(async ({ modalsPage }) => {
      await modalsPage.goto();
      // Settle the page first: the random popup would otherwise steal focus mid-test.
      await modalsPage.dismissNewsletterPopup(M.newsletterPopupMaxDelayMs);
    });

    test.describe('native <dialog>', () => {
      test('opens with focus on the input and Escape cancels without changes', async ({
        modalsPage,
        page,
      }) => {
        await modalsPage.renameButton.click();
        await expect(modalsPage.renameDialog).toBeVisible();
        await expect(modalsPage.projectNameInput).toBeFocused();
        await expect(modalsPage.projectNameInput).toHaveValue(M.rename.initialName);

        await page.keyboard.press('Escape');

        await expect(modalsPage.renameDialog).toBeHidden();
        await expect(modalsPage.renameStatus).toHaveText(M.rename.cancelled);
        await expect(modalsPage.projectName).toHaveText(M.rename.initialName);
      });

      test('saving renames the project', async ({ modalsPage }) => {
        await modalsPage.renameButton.click();
        await modalsPage.projectNameInput.fill(M.rename.newName);
        await modalsPage.renameSaveButton.click();

        await expect(modalsPage.renameDialog).toBeHidden();
        await expect(modalsPage.projectName).toHaveText(M.rename.newName);
        await expect(modalsPage.renameStatus).toHaveText(M.rename.renamed(M.rename.newName));
      });

      test('blocks interaction with the page behind it', async ({ modalsPage }) => {
        await modalsPage.renameButton.click();

        // A trial click runs every actionability check without clicking.
        await expect(modalsPage.inviteButton.click({ trial: true, timeout: 1_000 })).rejects.toThrow(
          /intercepts pointer events/,
        );
      });
    });

    test.describe('custom modal', () => {
      test.beforeEach(async ({ modalsPage }) => {
        await modalsPage.inviteButton.click();
        await expect(modalsPage.inviteDialog).toBeVisible();
      });

      test('submitting without an email shows an error and keeps the modal open', async ({ modalsPage }) => {
        await modalsPage.sendInviteButton.click();

        await expect(modalsPage.inviteError).toHaveText(M.invite.emptyEmailError);
        await expect(modalsPage.inviteEmailInput).toHaveAttribute('aria-invalid', 'true');
        await expect(modalsPage.inviteDialog).toBeVisible();
      });

      test('both buttons are disabled while the invite is sent, then the modal closes', async ({
        modalsPage,
      }) => {
        await modalsPage.inviteEmailInput.fill(M.invite.email);
        await modalsPage.inviteRoleSelect.selectOption(M.invite.role);
        await modalsPage.sendInviteButton.click();

        await expect(modalsPage.sendInviteButton).toBeDisabled();
        await expect(modalsPage.inviteCancelButton).toBeDisabled();

        await expect(modalsPage.inviteDialog).toBeHidden();
        await expect(modalsPage.inviteStatus).toHaveText(M.invite.sent(M.invite.email, M.invite.role));
      });

      test('keyboard focus is trapped inside and returns to the trigger on close', async ({
        modalsPage,
        page,
      }) => {
        const focusCycle = [
          modalsPage.inviteRoleSelect,
          modalsPage.sendInviteButton,
          modalsPage.inviteCancelButton,
          modalsPage.inviteCloseButton,
          modalsPage.inviteEmailInput, // wrapped around
        ];
        await expect(modalsPage.inviteEmailInput).toBeFocused();

        for (const expected of focusCycle) {
          await page.keyboard.press('Tab');
          await expect(expected).toBeFocused();
        }

        await modalsPage.inviteCloseButton.click();
        await expect(modalsPage.inviteDialog).toBeHidden();
        await expect(modalsPage.inviteButton).toBeFocused();
        await expect(modalsPage.inviteStatus).toHaveText(M.invite.cancelledByClose);
      });

      test('Escape closes the modal', async ({ modalsPage, page }) => {
        await page.keyboard.press('Escape');

        await expect(modalsPage.inviteDialog).toBeHidden();
        await expect(modalsPage.inviteStatus).toHaveText(M.invite.cancelledByEscape);
      });
    });

    test.describe('modal over a modal', () => {
      test.beforeEach(async ({ modalsPage }) => {
        await modalsPage.editPostButton.click();
        await expect(modalsPage.editPostDialog).toBeVisible();
      });

      test('cancelling without changes closes right away', async ({ modalsPage }) => {
        await modalsPage.editCancelButton.click();

        await expect(modalsPage.editPostDialog).toBeHidden();
        await expect(modalsPage.discardDialog).toBeHidden();
        await expect(modalsPage.postStatus).toHaveText(M.post.closedWithoutChanges);
      });

      test('cancelling with changes asks first; "Keep editing" returns to the edit', async ({
        modalsPage,
      }) => {
        await modalsPage.postTitleInput.fill(M.post.newTitle);
        await modalsPage.editCancelButton.click();
        await expect(modalsPage.discardDialog).toBeVisible();

        await modalsPage.keepEditingButton.click();

        await expect(modalsPage.discardDialog).toBeHidden();
        await expect(modalsPage.editPostDialog).toBeVisible();
        await expect(modalsPage.postTitleInput).toHaveValue(M.post.newTitle);
      });

      test('"Discard" closes both modals and keeps the original title', async ({ modalsPage }) => {
        await modalsPage.postTitleInput.fill(M.post.newTitle);
        await modalsPage.editCancelButton.click();

        await modalsPage.discardButton.click();

        await expect(modalsPage.discardDialog).toBeHidden();
        await expect(modalsPage.editPostDialog).toBeHidden();
        await expect(modalsPage.postTitle).toHaveText(M.post.initialTitle);
        await expect(modalsPage.postStatus).toHaveText(M.post.discarded);
      });

      test('saving updates the post', async ({ modalsPage }) => {
        await modalsPage.postTitleInput.fill(M.post.newTitle);
        await modalsPage.editSaveButton.click();

        await expect(modalsPage.editPostDialog).toBeHidden();
        await expect(modalsPage.postTitle).toHaveText(M.post.newTitle);
        await expect(modalsPage.postStatus).toHaveText(M.post.saved(M.post.newTitle));
      });
    });
  });

  test.describe('random newsletter popup', () => {
    test('a locator handler dismisses it whenever it interrupts adding products', async ({ modalsPage }) => {
      const [first, second] = M.shop.products;
      await modalsPage.autoDismissNewsletterPopup();
      await modalsPage.goto();

      await modalsPage.addToCartButton(first).click();
      await modalsPage.addToCartButton(second).click();

      await expect(modalsPage.cartCount).toHaveText(M.shop.cartCount(2));
    });

    test('shows up on its own and can be dismissed', async ({ modalsPage }) => {
      await modalsPage.goto();

      // Its timing is random by design: wait for it with a bounded timeout instead of a sleep.
      await expect(modalsPage.newsletterPopup).toBeVisible({ timeout: M.newsletterPopupMaxDelayMs });
      await modalsPage.noThanksButton.click();

      await expect(modalsPage.newsletterPopup).toBeHidden();
    });
  });
});
