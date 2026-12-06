/** Test data for the Advanced module. Verified against the live app (docs/APP-ANALYSIS.md). */
import type { NewUser } from '../api/UsersApi';

export const UPLOAD = {
  selectedFile: (name: string) => `Selected file: ${name}`,
  photoInfo: (name: string, size: string) => `${name} · ${size}`,
  photoPreviewName: (name: string) => `Preview of ${name}`,
  notImage: (name: string) => `${name} is not a PNG or JPEG image.`,
  tooLarge: (name: string, size: string) => `${name} is ${size}. The limit is 1 MB.`,
  tooManyFiles: 'You can attach up to 5 files.',
  maxFiles: 5,
  serverLimitError: 'Upload failed: Uploads are limited to 2 MB in total',
  uploaded: (count: number, bytes: number) =>
    `Uploaded ${count} file${count === 1 ? '' : 's'} (${bytes} bytes)`,
  summary: (count: number, size: string) => `${count} file${count === 1 ? '' : 's'} · ${size}`,
} as const;

export const DOWNLOAD = {
  csvName: 'users.csv',
  jsonName: 'users.json',
  csvHeader: ['firstName', 'lastName', 'role'],
  activeUsers: [
    { firstName: 'John', lastName: 'Smith', role: 'Admin' },
    { firstName: 'Anna', lastName: 'Kowalski', role: 'User' },
    { firstName: 'Michael', lastName: 'Brown', role: 'Manager' },
    { firstName: 'Sarah', lastName: 'Wilson', role: 'User' },
  ],
  inactiveUsers: [
    { firstName: 'Peter', lastName: 'Novak', role: 'User' },
    { firstName: 'Lena', lastName: 'Fischer', role: 'Manager' },
  ],
  sampleReportName: 'sample-report.txt',
  sampleReportTotals: { 'Tests run': 128, Passed: 124, Failed: 4 },
  monthlyReportName: /^report-(\d{4}-\d{2})\.txt$/,
} as const;

export const API = {
  defaultRole: 'User',
  emptyFirstNameError: 'firstName must be a non-empty string',
  missingUserError: 'User not found',
  missingUserId: 999,
  httpErrors: [400, 404, 500],
  delayedProductsMs: 2_000,
  loading: 'Loading...',
  newUser: (suffix: string): Omit<NewUser, 'role'> => ({ firstName: 'Ada', lastName: `Lovelace-${suffix}` }),
} as const;

export const MOCKING = {
  productsError: (status: number) => `Request failed with status ${status}`,
  noProductsFound: 'No products found',
  notificationsError: (reason: string) => `Could not load notifications. ${reason}`,
  /** Message the browser gives a fetch that never reached the server (route.abort()). */
  networkFailure: 'Failed to fetch',
} as const;
