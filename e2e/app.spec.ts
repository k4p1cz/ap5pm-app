import { expect, test } from '@playwright/test';

test('redirects anonymous user to the login page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('ion-title').filter({ hasText: 'Přihlášení' })).toBeVisible();
});
