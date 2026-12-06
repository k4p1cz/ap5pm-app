import { expect, test } from '@playwright/test';

test('switches between light, dark and automatic theme in the profile', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Jméno').fill('E2E Motiv');
  await page.getByLabel('E-mail').fill(`e2e-theme-${Date.now()}@example.com`);
  await page.getByLabel('Heslo (alespoň 6 znaků)').fill('heslo123');
  await page.getByRole('button', { name: 'Vytvořit účet' }).click();
  await expect(page.locator('ion-title').filter({ hasText: 'Události' })).toBeVisible();
  await page.locator('[aria-label="Profil"]:visible').click();

  await page.locator('ion-segment-button', { hasText: 'Tmavý' }).click();
  await expect(page.locator('html')).toHaveClass(/ion-palette-dark/);

  await page.locator('ion-segment-button', { hasText: 'Světlý' }).click();
  await expect(page.locator('html')).not.toHaveClass(/ion-palette-dark/);

  await page.locator('ion-segment-button', { hasText: 'Automatický' }).click();
  await expect(page.locator('html')).not.toHaveClass(/ion-palette-dark/);
});
