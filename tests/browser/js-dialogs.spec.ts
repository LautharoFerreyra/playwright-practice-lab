import { test, expect } from '@fixtures';
import { JS_DIALOGS as D } from '@data/browser';
import { answerDialogs, answerNextDialog, type DialogRecord, type DialogResponse } from '@utils/dialogs';

test.describe('Browser interactions — JavaScript dialogs', () => {
  test.beforeEach(async ({ jsDialogsPage }) => {
    await jsDialogsPage.goto();
  });

  test.describe('alert, confirm and prompt', () => {
    test('an alert is shown with its message and acknowledged', async ({ jsDialogsPage, page }) => {
      const dialog = answerNextDialog(page, { action: 'accept' });

      await jsDialogsPage.alertButton.click();

      expect(await dialog).toMatchObject({ type: 'alert', message: D.alert.message });
      await expect(jsDialogsPage.basicsStatus).toHaveText(D.alert.shown);
    });

    const confirmCases = [
      { response: { action: 'accept' }, expected: D.confirm.accepted },
      { response: { action: 'dismiss' }, expected: D.confirm.dismissed },
    ] as const satisfies readonly { response: DialogResponse; expected: string }[];

    for (const { response, expected } of confirmCases) {
      test(`a confirm answered with "${response.action}" reports "${expected}"`, async ({
        jsDialogsPage,
        page,
      }) => {
        const dialog = answerNextDialog(page, response);

        await jsDialogsPage.confirmButton.click();

        expect(await dialog).toMatchObject({ type: 'confirm', message: D.confirm.message });
        await expect(jsDialogsPage.basicsStatus).toHaveText(expected);
      });
    }

    test('an unhandled confirm is dismissed automatically by Playwright', async ({ jsDialogsPage }) => {
      await jsDialogsPage.confirmButton.click();

      await expect(jsDialogsPage.basicsStatus).toHaveText(D.confirm.dismissed);
    });

    const promptCases: { title: string; response: DialogResponse; expected: string }[] = [
      {
        title: 'accepted with a typed name greets that name',
        response: { action: 'accept', promptText: 'Ada' },
        expected: D.prompt.greeting('Ada'),
      },
      {
        title: 'accepted with its default value greets the default',
        response: { action: 'accept', useDefaultValue: true },
        expected: D.prompt.greeting(D.prompt.defaultValue),
      },
      {
        title: 'accepted without text submits an empty string, not the default',
        response: { action: 'accept' },
        expected: D.prompt.emptyGreeting,
      },
      {
        title: 'dismissed reports the dismissal',
        response: { action: 'dismiss' },
        expected: D.prompt.dismissed,
      },
    ];

    for (const { title, response, expected } of promptCases) {
      test(`a prompt ${title}`, async ({ jsDialogsPage, page }) => {
        const dialog = answerNextDialog(page, response);

        await jsDialogsPage.promptButton.click();

        expect(await dialog).toEqual({
          type: 'prompt',
          message: D.prompt.message,
          defaultValue: D.prompt.defaultValue,
        });
        await expect(jsDialogsPage.basicsStatus).toHaveText(expected);
      });
    }
  });

  test.describe('confirm before a destructive action', () => {
    test('accepting the confirm deletes only that file', async ({ jsDialogsPage, page }) => {
      const [, file] = D.files;
      const dialog = answerNextDialog(page, { action: 'accept' });

      await jsDialogsPage.deleteButton(file).click();

      expect((await dialog).message).toBe(D.deleteFile.message(file));
      await expect(jsDialogsPage.deleteStatus).toHaveText(D.deleteFile.deleted(file));
      await expect(jsDialogsPage.document(file)).toHaveCount(0);
      await expect(jsDialogsPage.documents).toHaveCount(D.files.length - 1);
    });

    test('dismissing the confirm keeps the file', async ({ jsDialogsPage, page }) => {
      const [file] = D.files;
      const dialog = answerNextDialog(page, { action: 'dismiss' });

      await jsDialogsPage.deleteButton(file).click();

      await dialog;
      await expect(jsDialogsPage.deleteStatus).toHaveText(D.deleteFile.kept(file));
      await expect(jsDialogsPage.documents).toHaveCount(D.files.length);
    });
  });

  test.describe('two dialogs in a row', () => {
    const expectedDialogs: DialogRecord[] = [
      { type: 'confirm', message: D.deleteAccount.confirmMessage, defaultValue: '' },
      { type: 'prompt', message: D.deleteAccount.promptMessage, defaultValue: '' },
    ];

    test('confirming and typing the confirmation word deletes the account', async ({
      jsDialogsPage,
      page,
    }) => {
      const dialogs = answerDialogs(page, [
        { action: 'accept' },
        { action: 'accept', promptText: D.deleteAccount.confirmationWord },
      ]);

      await jsDialogsPage.deleteAccountButton.click();

      expect(await dialogs).toEqual(expectedDialogs);
      await expect(jsDialogsPage.accountStatus).toHaveText(D.deleteAccount.deleted);
    });

    test('a wrong confirmation word keeps the account', async ({ jsDialogsPage, page }) => {
      const dialogs = answerDialogs(page, [{ action: 'accept' }, { action: 'accept', promptText: 'delete' }]);

      await jsDialogsPage.deleteAccountButton.click();

      expect(await dialogs).toEqual(expectedDialogs);
      await expect(jsDialogsPage.accountStatus).toHaveText(D.deleteAccount.keptMismatch);
    });
  });

  test.describe('a dialog that appears later', () => {
    const sessionCases = [
      { response: { action: 'accept' }, expected: D.session.extended },
      { response: { action: 'dismiss' }, expected: D.session.expired },
    ] as const satisfies readonly { response: DialogResponse; expected: string }[];

    for (const { response, expected } of sessionCases) {
      test(`answering the delayed session warning with "${response.action}" reports "${expected}"`, async ({
        jsDialogsPage,
        page,
      }) => {
        // No sleep: the dialog promise simply resolves when the warning shows up (~2 s later).
        const dialog = answerNextDialog(page, response);

        await jsDialogsPage.startSessionButton.click();

        expect(await dialog).toMatchObject({ type: 'confirm', message: D.session.message });
        await expect(jsDialogsPage.sessionStatus).toHaveText(expected);
      });
    }
  });

  test.describe('leaving with unsaved changes (beforeunload)', () => {
    test.beforeEach(async ({ jsDialogsPage }) => {
      await jsDialogsPage.notesInput.fill(D.notes.draft);
      await expect(jsDialogsPage.saveState).toHaveText(D.notes.unsaved);
    });

    test('staying on the page keeps the unsaved notes', async ({ jsDialogsPage, page }) => {
      const dialog = answerNextDialog(page, { action: 'dismiss' });

      await page.close({ runBeforeUnload: true });

      expect((await dialog).type).toBe('beforeunload');
      expect(page.isClosed()).toBe(false);
      await expect(jsDialogsPage.notesInput).toHaveValue(D.notes.draft);
    });

    test('confirming the warning leaves the page', async ({ page }) => {
      const dialog = answerNextDialog(page, { action: 'accept' });

      await page.close({ runBeforeUnload: true });

      expect((await dialog).type).toBe('beforeunload');
      await expect.poll(() => page.isClosed()).toBe(true);
    });

    test('after saving, the page closes without a warning', async ({ jsDialogsPage, page }) => {
      await jsDialogsPage.saveNotesButton.click();
      await expect(jsDialogsPage.saveState).toHaveText(D.notes.saved);
      const dialogTypes: string[] = [];
      page.on('dialog', (dialog) => dialogTypes.push(dialog.type()));

      await page.close({ runBeforeUnload: true });

      await expect.poll(() => page.isClosed()).toBe(true);
      expect(dialogTypes).toEqual([]);
    });
  });
});
