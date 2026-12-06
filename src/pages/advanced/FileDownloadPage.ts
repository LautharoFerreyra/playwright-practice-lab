import type { Download, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** `/forms/file-download` — files generated in the browser, a static file and a server-built report. */
export class FileDownloadPage extends BasePage {
  protected readonly path = '/forms/file-download';

  readonly formatSelect: Locator;
  readonly includeInactiveCheckbox: Locator;
  /** Its label follows the format: "Export users as CSV" / "Export users as JSON". */
  readonly exportButton: Locator;
  readonly sampleReportLink: Locator;
  readonly monthlyReportLink: Locator;

  constructor(page: Page) {
    super(page);
    this.formatSelect = this.main.getByLabel('Format');
    this.includeInactiveCheckbox = this.main.getByLabel('Include inactive users');
    this.exportButton = this.main.getByRole('button', { name: /^Export users as / });
    this.sampleReportLink = this.main.getByRole('link', { name: 'Download sample report' });
    this.monthlyReportLink = this.main.getByRole('link', { name: 'Download monthly report' });
  }

  /**
   * Clicks something that triggers a download and returns it.
   * The listener is registered before the click so a fast download cannot be missed;
   * a slow one (server-built report) is simply awaited.
   */
  async download(trigger: Locator): Promise<Download> {
    const download = this.page.waitForEvent('download');
    await trigger.click();
    return download;
  }
}
