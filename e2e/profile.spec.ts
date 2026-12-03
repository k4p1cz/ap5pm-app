import { expect, test } from '@playwright/test';

test('saves a Czech bank account as IBAN in the profile', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Jméno').fill('E2E Profil');
  await page.getByLabel('E-mail').fill(`e2e-profile-${Date.now()}@example.com`);
  await page.getByLabel('Heslo (alespoň 6 znaků)').fill('heslo123');
  await page.getByRole('button', { name: 'Vytvořit účet' }).click();

  await expect(page.locator('ion-title').filter({ hasText: 'Události' })).toBeVisible();
  await page.locator('[aria-label="Profil"]').click();

  await page.getByLabel('Nový účet').fill('nesmysl');
  await page.getByText('Uložit účet').click();
  await expect(page.locator('ion-content').last()).toContainText('Zadej český účet');

  await page.getByLabel('Nový účet').fill('19-2000145399/0800');
  await page.getByText('Uložit účet').click();
  await expect(page.locator('ion-content').last()).toContainText('CZ6508000000192000145399');
});
