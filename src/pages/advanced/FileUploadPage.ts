import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import type { FilePayload } from '../../utils/files';

/** `/forms/file-upload` — a plain input, an image with client rules, and attachments sent to the server. */
export class FileUploadPage extends BasePage {
  protected readonly path = '/forms/file-upload';

  readonly fileInput: Locator;
  readonly selectedFile: Locator;

  readonly photoInput: Locator;
  readonly photoInfo: Locator;
  readonly photoPreview: Locator;
  readonly photoError: Locator;
  readonly removePhotoButton: Locator;

  readonly addFilesButton: Locator;
  readonly dropZone: Locator;
  readonly attachments: Locator;
  readonly attachmentSummary: Locator;
  readonly attachmentsError: Locator;
  readonly uploadButton: Locator;
  readonly uploadResult: Locator;

  constructor(page: Page) {
    super(page);
    this.fileInput = this.main.getByLabel('Choose file');
    this.selectedFile = this.main.getByTestId('uploaded-file');

    const photo = this.card('Profile photo');
    this.photoInput = photo.getByLabel('Profile photo');
    this.photoInfo = photo.getByText(/ · \d/);
    this.photoPreview = photo.getByRole('img', { name: /^Preview of / });
    this.photoError = photo.getByRole('alert');
    this.removePhotoButton = photo.getByRole('button', { name: 'Remove photo' });

    const attachments = this.card('Attachments');
    this.addFilesButton = attachments.getByRole('button', { name: 'Add files' });
    this.dropZone = attachments.getByText('Drop files here');
    this.attachments = attachments.getByRole('list', { name: 'Attachments' }).getByRole('listitem');
    this.attachmentSummary = attachments.getByTestId('attachment-summary');
    this.attachmentsError = attachments.getByRole('alert');
    this.uploadButton = attachments.getByRole('button', { name: 'Upload', exact: true });
    this.uploadResult = attachments.getByRole('status');
  }

  /**
   * The attachments input is hidden: a user clicks "Add files" and picks files in the OS dialog.
   * Playwright intercepts that dialog as a `filechooser` event instead of opening it.
   */
  async addAttachments(files: FilePayload[]): Promise<void> {
    const fileChooser = this.page.waitForEvent('filechooser');
    await this.addFilesButton.click();
    await (await fileChooser).setFiles(files);
  }

  /** Simulates dropping files on the drop zone with a real `DataTransfer` built in the page. */
  async dropFiles(files: FilePayload[]): Promise<void> {
    const payloads = files.map(({ name, mimeType, buffer }) => ({
      name,
      mimeType,
      base64: buffer.toString('base64'),
    }));
    const dataTransfer = await this.page.evaluateHandle((items) => {
      const transfer = new DataTransfer();
      for (const { name, mimeType, base64 } of items) {
        const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
        transfer.items.add(new File([bytes], name, { type: mimeType }));
      }
      return transfer;
    }, payloads);
    await this.dropZone.dispatchEvent('drop', { dataTransfer });
  }

  attachment(name: string): Locator {
    return this.attachments.filter({ hasText: name });
  }

  removeAttachmentButton(name: string): Locator {
    return this.main.getByRole('button', { name: `Remove ${name}` });
  }
}
