import { expect, test, type Page } from '@playwright/test';

// Hukommelsesskårenes minder er levende (16. december 2026, src/game/pixel/minder/liv.ts).
const TITLER = ['Viskelæderet', 'Hæftet på gulvet', 'Skyggen i margenen', 'Døren på klem', 'Fodnoten i hæftet', 'Hvad skriver du?', 'Klatten på siden', 'Kassen ved døren', 'Kassen på biblioteket', 'Skyggen på vejen'];

async function aabnTasken(page: Page) {
  await page.goto('/?hop=tagene&skaar=alle');
  const start = page.getByRole('button', { name: /^(Videre|Start)/ });
  const taske = page.getByRole('button', { name: /Taske/ });
  for (let i = 0; i < 10 && !(await taske.isVisible()); i++) {
    await start.first().click({ timeout: 3000 }).catch(() => undefined);
    await page.waitForTimeout(400);
  }
  await taske.click();
}
const aftryk = (page: Page) => page.locator('.tilbageblik-billede canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL());

test('alle 10 hukommelsesskår bevæger sig', async ({ page }) => {
  test.setTimeout(120_000);
  const fejl: string[] = [];
  page.on('pageerror', (e) => fejl.push(e.message));
  await aabnTasken(page);
  for (const titel of TITLER) {
    await page.locator('.minder-liste li').filter({ hasText: titel }).getByRole('button').click();
    const minde = page.locator('dialog.tilbageblik');
    await expect(minde.getByRole('heading')).toHaveText(titel);
    await expect(minde.locator('canvas')).toBeVisible();
    await expect(minde.locator('.tilbageblik-billede img')).toHaveCount(0);
    const foerst = await aftryk(page);
    await expect.poll(() => aftryk(page), { timeout: 10_000, message: titel }).not.toBe(foerst);
    await minde.getByRole('button', { name: 'Tilbage til Pennedal' }).click();
    await expect(minde).toBeHidden();
  }
  expect(fejl).toEqual([]);
});

test('med reducer bevægelse står mindet stille som et fast billede', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await aabnTasken(page);
  await page.locator('.minder-liste li').filter({ hasText: TITLER[0] }).getByRole('button').click();
  const minde = page.locator('dialog.tilbageblik');
  await expect(minde.locator('.tilbageblik-billede img')).toBeVisible();
  await expect(minde.locator('canvas')).toBeHidden();
});
