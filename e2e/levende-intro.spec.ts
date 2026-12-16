import { expect, test, type Page } from '@playwright/test';

// Startmenuen og introen er levende (16. december 2026, src/game/pixel/introliv.ts).
const aftryk = (page: Page) => page.locator('canvas.levende').first().evaluate((c) => (c as HTMLCanvasElement).toDataURL());
async function bevaegerSig(page: Page, hvad: string) {
  await expect(page.locator('canvas.levende').first(), hvad).toBeVisible();
  const foer = await aftryk(page);
  await expect.poll(() => aftryk(page), { timeout: 10_000, message: hvad }).not.toBe(foer);
}

test('startmenuen og introens scener bevæger sig', async ({ page }) => {
  test.setTimeout(120_000);
  const fejl: string[] = [];
  page.on('pageerror', (e) => fejl.push(e.message));
  await page.goto('/');
  await bevaegerSig(page, 'startmenuen');
  await page.getByRole('button', { name: 'Start et nyt eventyr' }).click();
  for (const scene of ['regn', 'skuffe', 'land', 'moerke', 'kaelder', 'opgave']) {
    const her = page.locator(`.intro.scene-${scene}`);
    if (!(await her.isVisible())) await page.locator('.intro-scene').click();
    await expect(her).toBeVisible();
    await bevaegerSig(page, scene);
  }
  expect(fejl).toEqual([]);
});

test('med reducer bevægelse vises de faste billeder', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('img.titel-billede')).toBeVisible();
  await expect(page.locator('canvas.levende')).toBeHidden();
});
