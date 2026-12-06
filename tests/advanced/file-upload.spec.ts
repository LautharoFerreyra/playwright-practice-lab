import { test, expect } from '@fixtures';
import { UPLOAD as U } from '@data/advanced';
import { gifFile, KB, MB, pngFile, textFile } from '@utils/files';

test.describe('Advanced — File upload', () => {
  test.beforeEach(async ({ fileUploadPage }) => {
    await fileUploadPage.goto();
  });

  test('a file set on a plain input is shown as selected', async ({ fileUploadPage }) => {
    await fileUploadPage.fileInput.setInputFiles(textFile('notes.txt', 20));

    await expect(fileUploadPage.selectedFile).toHaveText(U.selectedFile('notes.txt'));
  });

  test.describe('profile photo (client-side rules)', () => {
    test('a valid PNG is accepted, previewed and can be removed', async ({ fileUploadPage }) => {
      await fileUploadPage.photoInput.setInputFiles(pngFile('me.png', KB));

      await expect(fileUploadPage.photoInfo).toHaveText(U.photoInfo('me.png', '1.0 KB'));
      await expect(fileUploadPage.photoPreview).toHaveAccessibleName(U.photoPreviewName('me.png'));
      await expect(fileUploadPage.photoError).toBeHidden();

      await fileUploadPage.removePhotoButton.click();

      await expect(fileUploadPage.photoPreview).toBeHidden();
    });

    const rejectedPhotos = [
      { title: 'a GIF (wrong type)', file: gifFile('anim.gif', KB), error: U.notImage('anim.gif') },
      {
        title: 'a 2 MB PNG (over 1 MB)',
        file: pngFile('huge.png', 2 * MB),
        error: U.tooLarge('huge.png', '2.0 MB'),
      },
    ];

    for (const { title, file, error } of rejectedPhotos) {
      test(`${title} is rejected with a clear error`, async ({ fileUploadPage }) => {
        // setInputFiles bypasses the input's `accept` filter, so this exercises the page's own checks.
        await fileUploadPage.photoInput.setInputFiles(file);

        await expect(fileUploadPage.photoError).toHaveText(error);
        await expect(fileUploadPage.photoPreview).toBeHidden();
      });
    }
  });

  test.describe('attachments (file chooser, drop zone and server)', () => {
    test('files picked in the file chooser are listed and can be removed', async ({ fileUploadPage }) => {
      await fileUploadPage.addAttachments([textFile('a.txt', 3), textFile('b.txt', 4), textFile('c.txt', 5)]);
      await expect(fileUploadPage.attachments).toHaveCount(3);
      await expect(fileUploadPage.attachmentSummary).toHaveText(U.summary(3, '12 B'));

      await fileUploadPage.removeAttachmentButton('b.txt').click();

      await expect(fileUploadPage.attachment('b.txt')).toHaveCount(0);
      await expect(fileUploadPage.attachmentSummary).toHaveText(U.summary(2, '8 B'));
    });

    test('a file dropped on the drop zone is added', async ({ fileUploadPage }) => {
      await fileUploadPage.dropFiles([textFile('dropped.txt', 5)]);

      await expect(fileUploadPage.attachment('dropped.txt')).toBeVisible();
      await expect(fileUploadPage.attachmentSummary).toHaveText(U.summary(1, '5 B'));
    });

    test(`only ${U.maxFiles} files are kept when more are picked`, async ({ fileUploadPage }) => {
      const files = Array.from({ length: U.maxFiles + 1 }, (_, i) => textFile(`file-${i + 1}.txt`, 10));

      await fileUploadPage.addAttachments(files);

      await expect(fileUploadPage.attachmentsError).toHaveText(U.tooManyFiles);
      await expect(fileUploadPage.attachments).toHaveCount(U.maxFiles);
      await expect(fileUploadPage.attachment(`file-${U.maxFiles + 1}.txt`)).toHaveCount(0);
    });

    test('uploading sends the files to the server and reports what it received', async ({
      fileUploadPage,
      page,
    }) => {
      const files = [textFile('a.txt', 3), textFile('c.txt', 5)];
      await fileUploadPage.addAttachments(files);
      const uploadResponse = page.waitForResponse('**/api/upload');

      await fileUploadPage.uploadButton.click();

      const response = await uploadResponse;
      expect(response.status()).toBe(200);
      expect(response.request().headers()['content-type']).toContain('multipart/form-data');
      expect(await response.json()).toEqual({
        files: files.map(({ name, buffer }) => ({ name, size: buffer.length, type: 'text/plain' })),
        totalBytes: 8,
      });
      await expect(fileUploadPage.uploadResult).toHaveText(U.uploaded(2, 8));
    });

    test('the 2 MB total limit is enforced by the server, not the page', async ({ fileUploadPage, page }) => {
      await fileUploadPage.addAttachments([textFile('big-1.txt', 1.5 * MB), textFile('big-2.txt', MB)]);
      await expect(fileUploadPage.attachmentsError).toBeHidden(); // the page lets it through
      const uploadResponse = page.waitForResponse('**/api/upload');

      await fileUploadPage.uploadButton.click();

      expect((await uploadResponse).status()).toBe(413);
      await expect(fileUploadPage.attachmentsError).toHaveText(U.serverLimitError);
      await expect(fileUploadPage.uploadResult).toBeHidden();
    });
  });
});
