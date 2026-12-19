import { test, expect } from '@playwright/test';

for (let n = 1; n <= 4; n++) {
  test(`reports-export ${n}`, async ({ page }) => {
    await page.goto('/work/5000');
    await expect(page.locator('#status')).toHaveText('Done', { timeout: 10_000 });
  });
}
