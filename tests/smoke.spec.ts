import { test, expect } from '@playwright/test';

test.describe('Smoke', () => {
  test('practice application home page is reachable', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/QA Playground/);
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
  });
});
