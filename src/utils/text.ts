const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Matches a "Label: value" line where the value sits in its own element
 * (e.g. `Selected country: <strong>Germany</strong>`), so whitespace between them is not guaranteed.
 *
 *   await expect(result).toHaveText(labelled('Selected country', 'Germany'));
 */
export const labelled = (label: string, value: string): RegExp =>
  new RegExp(`^\\s*${escapeRegExp(label)}:\\s*${escapeRegExp(value)}\\s*$`);
