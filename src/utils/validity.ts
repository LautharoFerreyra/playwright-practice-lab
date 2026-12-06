import type { Locator } from '@playwright/test';

export type ValidityFlag =
  | 'valueMissing'
  | 'tooShort'
  | 'tooLong'
  | 'rangeUnderflow'
  | 'rangeOverflow'
  | 'typeMismatch'
  | 'patternMismatch';

export interface Validity {
  readonly valid: boolean;
  readonly flags: readonly ValidityFlag[];
}

const FLAGS: readonly ValidityFlag[] = [
  'valueMissing',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'typeMismatch',
  'patternMismatch',
];

/**
 * Reads the browser's native constraint-validation state of an input.
 *
 * Assert on validity flags, not on `validationMessage`: the message text comes from the
 * browser and changes with browser and OS language, the flags do not.
 */
export async function getValidity(input: Locator): Promise<Validity> {
  return input.evaluate((el, flags) => {
    const { validity } = el as HTMLInputElement;
    return { valid: validity.valid, flags: flags.filter((flag) => validity[flag]) };
  }, FLAGS);
}
