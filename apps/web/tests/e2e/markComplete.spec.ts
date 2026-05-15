import { test, expect } from '@playwright/test';

test('full flow: onboarding -> select program -> mark item complete -> score & missing list update', async ({ page }) => {
  const uniqueEmail = `e2e+${Date.now()}@example.com`;

  await page.goto('/onboarding');

  await page.fill('input[name="name"]', 'Ada Lovelace');
  await page.fill('input[name="email"]', uniqueEmail);
  await page.selectOption('select[name="educationLevel"]', 'HIGH_SCHOOL');
  await page.selectOption('select[name="targetTerm"]', 'FALL_2027');
  await page.fill('input[name="gpa"]', '3.7');

  await page.getByRole('button', { name: /create profile/i }).click();

  await expect(page).toHaveURL(/\/programs$/, { timeout: 15_000 });

  await page.getByTestId('program-card').first().getByRole('link', { name: /view details/i }).click();
  await expect(page).toHaveURL(/\/programs\/[^/]+$/);

  await page.getByTestId('start-checklist').click();

  await expect(page).toHaveURL(/\/dashboard\/[^/]+\/[^/]+$/, { timeout: 15_000 });

  const percent = page.getByTestId('readiness-percent');
  await expect(percent).toHaveText('0%');

  const missingList = page.getByTestId('missing-list');
  await expect(missingList).toBeVisible();
  const initialMissingCount = await missingList.locator('li').count();
  expect(initialMissingCount).toBeGreaterThan(0);

  const firstCheckbox = page
    .locator('[data-testid^="checklist-checkbox-"]')
    .first();
  await firstCheckbox.check();

  await expect(percent).not.toHaveText('0%', { timeout: 10_000 });

  await expect
    .poll(async () => missingList.locator('li').count(), { timeout: 10_000 })
    .toBeLessThan(initialMissingCount);
});
