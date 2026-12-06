import { readFile } from 'node:fs/promises';
import type { Download } from '@playwright/test';

/** Reads a finished download as UTF-8 text (Playwright stores it in a temp file). */
export async function readDownload(download: Download): Promise<string> {
  return readFile(await download.path(), 'utf8');
}

/**
 * Minimal CSV parser for the simple files the app generates (no quoted commas).
 * Returns the header and the rows as objects keyed by it.
 */
export function parseCsv(text: string): { header: string[]; rows: Record<string, string>[] } {
  const [headerLine = '', ...lines] = text.trim().split(/\r?\n/);
  const header = headerLine.split(',');
  const rows = lines.map((line) => {
    const cells = line.split(',');
    return Object.fromEntries(header.map((column, i) => [column, cells[i] ?? '']));
  });
  return { header, rows };
}

/** Extracts `Label: 123` pairs from a plain-text report into numbers. */
export function parseReportTotals(text: string): Record<string, number> {
  return Object.fromEntries(
    [...text.matchAll(/^([A-Za-z ]+):\s*(\d+)\s*$/gm)].map(([, label = '', value = '']) => [
      label.trim(),
      Number(value),
    ]),
  );
}
