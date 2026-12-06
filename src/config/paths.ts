/**
 * File-system locations shared by the config, the setup project and the tests.
 * Kept out of playwright.config.ts on purpose: importing the config from a test
 * re-evaluates it and couples tests to runner settings.
 */
export const AUTH_STATE_PATH = 'playwright/.auth/user.json';
