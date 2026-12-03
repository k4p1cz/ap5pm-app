import { expect, test } from '@playwright/test';

test('creates an event and records a shared expense', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Jméno').fill('E2E Test');
  await page.getByLabel('E-mail').fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel('Heslo (alespoň 6 znaků)').fill('heslo123');
  await page.getByRole('button', { name: 'Vytvořit účet' }).click();

  await expect(page.locator('ion-title').filter({ hasText: 'Události' })).toBeVisible();

  await page.locator('ion-fab-button').click();
  await page.getByLabel('Název').fill('Výlet na Sněžku');
  await page.getByRole('button', { name: 'Vytvořit událost' }).click();

  await expect(page.locator('ion-title').filter({ hasText: 'Výlet na Sněžku' })).toBeVisible();

  await page.getByText('Přidat výdaj').click();
  await page.getByLabel('Popis').fill('Benzín');
  await page.getByLabel('Částka (Kč)').fill('1200');
  await page.getByRole('button', { name: 'Uložit výdaj' }).click();

  const visibleContent = page.locator('ion-content').last();
  await expect(visibleContent).toContainText('Benzín');
  await expect(visibleContent).toContainText(/1\s200/);
});
