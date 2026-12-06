import { readFile } from 'node:fs/promises';
import { test, expect } from '@fixtures';
import { DOWNLOAD as D } from '@data/advanced';
import { parseCsv, parseReportTotals, readDownload } from '@utils/downloads';

test.describe('Advanced — File download', () => {
  test.beforeEach(async ({ fileDownloadPage }) => {
    await fileDownloadPage.goto();
  });

  test('exports active users as CSV with the expected header and rows', async ({ fileDownloadPage }) => {
    await expect(fileDownloadPage.exportButton).toHaveText('Export users as CSV');

    const download = await fileDownloadPage.download(fileDownloadPage.exportButton);

    expect(download.suggestedFilename()).toBe(D.csvName);
    const { header, rows } = parseCsv(await readDownload(download));
    expect(header).toEqual(D.csvHeader);
    expect(rows).toEqual(D.activeUsers);
  });

  test('exports all users, inactive included, as JSON', async ({ fileDownloadPage }) => {
    await fileDownloadPage.formatSelect.selectOption('JSON');
    await fileDownloadPage.includeInactiveCheckbox.check();
    await expect(fileDownloadPage.exportButton).toHaveText('Export users as JSON');

    const download = await fileDownloadPage.download(fileDownloadPage.exportButton);

    expect(download.suggestedFilename()).toBe(D.jsonName);
    expect(JSON.parse(await readDownload(download))).toEqual([...D.activeUsers, ...D.inactiveUsers]);
  });

  test('the static sample report has consistent totals', async ({ fileDownloadPage }) => {
    const download = await fileDownloadPage.download(fileDownloadPage.sampleReportLink);

    expect(download.suggestedFilename()).toBe(D.sampleReportName);
    const totals = parseReportTotals(await readDownload(download));
    expect(totals).toEqual(D.sampleReportTotals);
    const { 'Tests run': run, Passed: passed = 0, Failed: failed = 0 } = totals;
    expect(passed + failed).toBe(run);
  });

  test('the server-built monthly report is named after the month it covers', async ({ fileDownloadPage }) => {
    const download = await fileDownloadPage.download(fileDownloadPage.monthlyReportLink);

    const filename = download.suggestedFilename();
    expect(filename).toMatch(D.monthlyReportName);
    // Name and content must agree on the month — no dependency on the test machine's clock.
    const month = D.monthlyReportName.exec(filename)?.[1];
    expect(await readDownload(download)).toContain(`Monthly report ${month}`);
  });

  test('a download can be saved to a chosen location', async ({ fileDownloadPage }, testInfo) => {
    const download = await fileDownloadPage.download(fileDownloadPage.exportButton);
    const target = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(target);

    expect(await readFile(target, 'utf8')).toBe(await readDownload(download));
  });
});
