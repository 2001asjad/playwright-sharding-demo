import { test, expect } from '@playwright/test';

for (const n of [1, 2, 3]) {
  test(`email-preferences ${n}`, async ({ page }) => {
    await page.goto('/work/750');
    await expect(page.locator('#status')).toHaveText('Done');
  });
}
