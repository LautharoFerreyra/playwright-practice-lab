import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * `/dialogs/modal` — modals built into the page (unlike native JS dialogs, these ARE in the DOM):
 * a native `<dialog>`, a custom ARIA modal, a modal stacked on a modal, and a random newsletter popup.
 */
export class ModalsPage extends BasePage {
  protected readonly path = '/dialogs/modal';

  // Native <dialog>
  readonly renameButton: Locator;
  readonly projectName: Locator;
  readonly renameDialog: Locator;
  readonly projectNameInput: Locator;
  readonly renameSaveButton: Locator;
  readonly renameStatus: Locator;

  // Custom modal (role=dialog, aria-modal)
  readonly inviteButton: Locator;
  readonly inviteDialog: Locator;
  readonly inviteEmailInput: Locator;
  readonly inviteRoleSelect: Locator;
  readonly sendInviteButton: Locator;
  readonly inviteCancelButton: Locator;
  readonly inviteCloseButton: Locator;
  readonly inviteError: Locator;
  readonly inviteStatus: Locator;

  // Modal over a modal
  readonly editPostButton: Locator;
  readonly postTitle: Locator;
  readonly editPostDialog: Locator;
  readonly postTitleInput: Locator;
  readonly editSaveButton: Locator;
  readonly editCancelButton: Locator;
  readonly discardDialog: Locator;
  readonly keepEditingButton: Locator;
  readonly discardButton: Locator;
  readonly postStatus: Locator;

  // Shop + random popup
  readonly products: Locator;
  readonly cartCount: Locator;
  readonly newsletterPopup: Locator;
  readonly noThanksButton: Locator;

  constructor(page: Page) {
    super(page);
    this.renameButton = this.main.getByRole('button', { name: 'Rename project' });
    this.projectName = this.main.getByTestId('project-name');
    this.renameDialog = page.getByRole('dialog', { name: 'Rename project' });
    this.projectNameInput = this.renameDialog.getByLabel('Project name');
    this.renameSaveButton = this.renameDialog.getByRole('button', { name: 'Save' });
    this.renameStatus = this.card('Native dialog').getByRole('status');

    this.inviteButton = this.main.getByRole('button', { name: 'Invite teammate' });
    this.inviteDialog = page.getByRole('dialog', { name: 'Invite teammate' });
    this.inviteEmailInput = this.inviteDialog.getByLabel('Email');
    this.inviteRoleSelect = this.inviteDialog.getByLabel('Role');
    // The label changes to "Sending…" while the invite is in flight.
    this.sendInviteButton = this.inviteDialog.getByRole('button', { name: /^Send/ });
    this.inviteCancelButton = this.inviteDialog.getByRole('button', { name: 'Cancel' });
    this.inviteCloseButton = this.inviteDialog.getByRole('button', { name: 'Close' });
    this.inviteError = this.inviteDialog.getByRole('alert');
    this.inviteStatus = this.card('Custom modal').getByRole('status');

    this.editPostButton = this.main.getByRole('button', { name: 'Edit post' });
    this.postTitle = this.main.getByTestId('post-title');
    this.editPostDialog = page.getByRole('dialog', { name: 'Edit post' });
    this.postTitleInput = this.editPostDialog.getByLabel('Title');
    this.editSaveButton = this.editPostDialog.getByRole('button', { name: 'Save' });
    this.editCancelButton = this.editPostDialog.getByRole('button', { name: 'Cancel' });
    this.discardDialog = page.getByRole('dialog', { name: 'Discard changes?' });
    this.keepEditingButton = this.discardDialog.getByRole('button', { name: 'Keep editing' });
    this.discardButton = this.discardDialog.getByRole('button', { name: 'Discard' });
    this.postStatus = this.card('Modal over a modal').getByRole('status');

    this.products = this.main.getByRole('list', { name: 'Products' }).getByRole('listitem');
    this.cartCount = this.main.getByTestId('cart-count');
    this.newsletterPopup = page.getByRole('dialog', { name: 'Join our newsletter' });
    this.noThanksButton = this.newsletterPopup.getByRole('button', { name: 'No thanks' });
  }

  /**
   * The app schedules the newsletter popup once per page load, at a random moment
   * (0.8–2 s after it mounts). Two ways to deal with it:
   */

  /**
   * Strategy 1 — settle the page first: wait for the popup and dismiss it, like a user would.
   * It never comes back during that page load, so everything afterwards is deterministic.
   * Use for focus- or timing-sensitive flows, where a popup stealing focus would break the test.
   */
  async dismissNewsletterPopup(timeout: number): Promise<void> {
    await this.newsletterPopup.waitFor({ state: 'visible', timeout });
    await this.noThanksButton.click();
    await this.newsletterPopup.waitFor({ state: 'hidden' });
  }

  /**
   * Strategy 2 — handle it whenever it interrupts: a locator handler dismisses the popup
   * if it is in the way right before Playwright performs an action.
   * Use where an interruption is harmless apart from blocking clicks.
   */
  async autoDismissNewsletterPopup(): Promise<void> {
    await this.page.addLocatorHandler(this.newsletterPopup, async () => {
      await this.noThanksButton.click();
    });
  }

  addToCartButton(product: string): Locator {
    return this.products.filter({ hasText: product }).getByRole('button', { name: 'Add to cart' });
  }
}
