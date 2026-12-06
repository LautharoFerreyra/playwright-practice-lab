import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * `/dialogs/javascript` — native alert / confirm / prompt / beforeunload.
 * The dialogs themselves are answered with `answerDialogs()` (src/utils/dialogs.ts);
 * this page object only exposes the triggers and the results they leave on the page.
 */
export class JavaScriptDialogsPage extends BasePage {
  protected readonly path = '/dialogs/javascript';

  readonly alertButton: Locator;
  readonly confirmButton: Locator;
  readonly promptButton: Locator;
  readonly basicsStatus: Locator;

  readonly documents: Locator;
  readonly deleteStatus: Locator;

  readonly deleteAccountButton: Locator;
  readonly accountStatus: Locator;

  readonly startSessionButton: Locator;
  readonly sessionStatus: Locator;

  readonly notesInput: Locator;
  readonly saveNotesButton: Locator;
  readonly saveState: Locator;

  constructor(page: Page) {
    super(page);
    const basics = this.card('Alert, confirm and prompt');
    this.alertButton = basics.getByRole('button', { name: 'Alert', exact: true });
    this.confirmButton = basics.getByRole('button', { name: 'Confirm', exact: true });
    this.promptButton = basics.getByRole('button', { name: 'Prompt', exact: true });
    this.basicsStatus = basics.getByRole('status');

    this.documents = this.main.getByRole('list', { name: 'Documents' }).getByRole('listitem');
    this.deleteStatus = this.card('Delete a file').getByRole('status');

    const account = this.card('Two dialogs in a row');
    this.deleteAccountButton = account.getByRole('button', { name: 'Delete account' });
    this.accountStatus = account.getByRole('status');

    const session = this.card('A dialog on a delay');
    this.startSessionButton = session.getByRole('button', { name: 'Start session' });
    this.sessionStatus = session.getByRole('status');

    this.notesInput = this.main.getByLabel('Notes');
    this.saveNotesButton = this.main.getByRole('button', { name: 'Save notes' });
    this.saveState = this.main.getByTestId('save-state');
  }

  document(file: string): Locator {
    return this.documents.filter({ hasText: file });
  }

  deleteButton(file: string): Locator {
    return this.document(file).getByRole('button', { name: 'Delete' });
  }
}
