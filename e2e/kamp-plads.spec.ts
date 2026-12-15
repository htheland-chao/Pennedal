import { expect, test } from '@playwright/test';

// Kampens paneler må ikke dække væsnerne, mens eleven svarer (15. december 2026).
const SKAERME = [
  { navn: 'Chromebook', width: 1366, height: 768 },
  { navn: 'mobil på højkant', width: 390, height: 844 },
  { navn: 'mobil på langs', width: 844, height: 390 },
];

for (const { navn, width, height } of SKAERME) {
  test(`opgavekortet dækker ingen væsner: ${navn}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // Tre væsner og hele holdet er den trangeste kamp.
    await page.goto('/?hop=k6-kamp&venlighed=3');
    const kamp = page.locator('dialog.kamp');
    await page.getByRole('button', { name: /^Undersøg krusedullerne/ }).first().click();
    await expect(kamp).toBeVisible({ timeout: 30_000 });
    const menu = kamp.locator('.kamp-styring');
    await menu.getByRole('button', { name: /^Slå$/ }).click();
    await menu.getByRole('button', { name: /^Slå med/ }).first().click();
    // Det forreste væsen står tættest på kortet.
    await menu.getByRole('button', { name: 'Krusedullen 2' }).click();
    const kort = kamp.locator('.kamp-opgave-kort');
    await expect(kort).toBeVisible();
    const k = (await kort.boundingBox())!;
    const vaesner = kamp.locator('.kamp-fjende');
    await expect(vaesner).toHaveCount(3);
    for (const v of await vaesner.all()) {
      const b = (await v.boundingBox())!;
      const x = Math.max(0, Math.min(k.x + k.width, b.x + b.width) - Math.max(k.x, b.x));
      const y = Math.max(0, Math.min(k.y + k.height, b.y + b.height) - Math.max(k.y, b.y));
      expect((x * y) / (b.width * b.height), 'andel af væsnet, der er dækket').toBeLessThan(0.05);
    }
    // Svarene skal kunne nås, og kortet må ikke gå ud over kanten.
    await expect(kort.locator('.kamp-mulighed').first()).toBeInViewport();
    expect(k.x).toBeGreaterThanOrEqual(0);
    expect(k.x + k.width).toBeLessThanOrEqual(width);
  });
}
