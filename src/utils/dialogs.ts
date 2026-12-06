import type { Dialog, Page } from '@playwright/test';

/** How to answer one native dialog (alert / confirm / prompt / beforeunload). */
export type DialogResponse =
  | { readonly action: 'dismiss' }
  | {
      readonly action: 'accept';
      /** Text typed into a prompt. Omitted → Playwright submits an empty string. */
      readonly promptText?: string;
      /** Submit the prompt's pre-filled default value instead (`dialog.defaultValue()`). */
      readonly useDefaultValue?: boolean;
    };

/** What the dialog looked like, for assertions after it has been answered. */
export interface DialogRecord {
  readonly type: string;
  readonly message: string;
  readonly defaultValue: string;
}

/**
 * Answers the next `responses.length` native dialogs, in order, and resolves with what they said.
 *
 * Native dialogs are not part of the DOM, so they are handled through the `dialog` event,
 * not locators. The listener must be registered *before* the action that opens the dialog:
 *
 *   const dialogs = answerDialogs(page, [{ action: 'accept' }, { action: 'accept', promptText: 'DELETE' }]);
 *   await deleteAccountButton.click();
 *   expect(await dialogs).toEqual([...]);
 *
 * Dialogs beyond the expected number fall back to Playwright's default: auto-dismiss.
 */
export function answerDialogs(page: Page, responses: readonly DialogResponse[]): Promise<DialogRecord[]> {
  return new Promise((resolve, reject) => {
    const records: DialogRecord[] = [];

    const onDialog = (dialog: Dialog): void => {
      const response = responses[records.length];
      if (!response) return;
      records.push({ type: dialog.type(), message: dialog.message(), defaultValue: dialog.defaultValue() });

      const isLast = records.length === responses.length;
      if (isLast) page.off('dialog', onDialog);

      const answered =
        response.action === 'accept'
          ? dialog.accept(response.useDefaultValue ? dialog.defaultValue() : response.promptText)
          : dialog.dismiss();

      answered.then(() => {
        if (isLast) resolve(records);
      }, reject);
    };

    page.on('dialog', onDialog);
  });
}

/** Single-dialog convenience over {@link answerDialogs}. */
export async function answerNextDialog(page: Page, response: DialogResponse): Promise<DialogRecord> {
  const [record] = await answerDialogs(page, [response]);
  if (!record) throw new Error('No dialog was recorded');
  return record;
}
