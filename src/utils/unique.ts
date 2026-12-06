import { randomUUID } from 'node:crypto';

/**
 * Unique values for data the server may remember (registrations, usernames).
 * Keeps tests independent of each other and of previous runs, even in parallel.
 */
export const uniqueId = (): string => randomUUID().slice(0, 8);

export const uniqueEmail = (prefix = 'qa'): string => `${prefix}.${uniqueId()}@example.com`;

export const uniqueUsername = (prefix = 'qa'): string => `${prefix}_${uniqueId()}`;
