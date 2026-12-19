import { test, expect } from '@playwright/test';

for (let n = 1; n <= 6; n++) {
  test(`checkout ${n}`, async ({ page }) => {
    await page.goto('/work/4000');
    await expect(page.locator('#status')).toHaveText('Done', { timeout: 10_000 });
  });
}
