import { expect, test } from '@playwright/test';

test('owner invites a registered friend who then sees the event', async ({ page }) => {
  const friendEmail = `e2e-friend-${Date.now()}@example.com`;
  const ownerEmail = `e2e-owner-${Date.now()}@example.com`;

  await page.goto('/register');
  await page.getByLabel('Jméno').fill('Kamarád');
  await page.getByLabel('E-mail').fill(friendEmail);
  await page.getByLabel('Heslo (alespoň 6 znaků)').fill('heslo123');
  await page.getByRole('button', { name: 'Vytvořit účet' }).click();
  await expect(page.locator('ion-title').filter({ hasText: 'Události' })).toBeVisible();

  await page.locator('[aria-label="Profil"]:visible').click();
  await page.getByText('Odhlásit se').click();
  await expect(page.locator('ion-title').filter({ hasText: 'Přihlášení' })).toBeVisible();

  await expect(async () => {
    await page.getByText('Nemám účet, zaregistrovat se').click();
    await expect(page.locator('ion-title').filter({ hasText: 'Registrace' })).toBeVisible({
      timeout: 2000,
    });
  }).toPass();
  await page.getByLabel('Jméno').fill('Zakladatel');
  await page.getByLabel('E-mail').last().fill(ownerEmail);
  await page.getByLabel('Heslo (alespoň 6 znaků)').fill('heslo123');
  await page.getByRole('button', { name: 'Vytvořit účet' }).click();
  await expect(page.locator('ion-title').filter({ hasText: 'Události' }).last()).toBeVisible();

  await page.locator('ion-fab-button:visible').click();
  await page.getByLabel('Název').fill('Pivo po výletu');
  await page.getByRole('button', { name: 'Vytvořit událost' }).click();
  await expect(page.locator('ion-title').filter({ hasText: 'Pivo po výletu' })).toBeVisible();

  await page.getByLabel('E-mail kamaráda').fill(friendEmail);
  await page.getByText('Pozvat kamaráda').click();
  await expect(page.locator('ion-content').last()).toContainText('Kamarád');

  await page.locator('ion-back-button:visible').click();
  await page.locator('[aria-label="Profil"]:visible').click();
  await page.getByText('Odhlásit se').click();
  await expect(page.locator('ion-title').filter({ hasText: 'Přihlášení' }).last()).toBeVisible();

  await page.getByLabel('E-mail').last().fill(friendEmail);
  await page.getByLabel('Heslo', { exact: true }).last().fill('heslo123');
  await page.getByRole('button', { name: 'Přihlásit se' }).last().click();

  await expect(page.locator('ion-item').filter({ hasText: 'Pivo po výletu' }).last()).toBeVisible();
});
