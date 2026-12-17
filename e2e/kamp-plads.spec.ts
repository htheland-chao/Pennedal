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
      // Billedets ramme er større end figuren, så kun de synlige pixel tæller med.
      const daekket = await v.evaluate(async (el, kort) => {
        const b = el.getBoundingClientRect();
        // En kopi: figuren skifter billede, mens den trækker vejret, og så afbryder browseren decode() på den selv.
        const img = new Image();
        img.src = (el as HTMLImageElement).src;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const t = c.getContext('2d')!;
        t.drawImage(img, 0, 0);
        const d = t.getImageData(0, 0, c.width, c.height).data;
        let synlige = 0;
        let under = 0;
        for (let n = 0; n < c.width * c.height; n++) {
          if (d[n * 4 + 3] === 0) continue;
          synlige++;
          const x = b.x + (((n % c.width) + 0.5) / c.width) * b.width;
          const y = b.y + ((Math.floor(n / c.width) + 0.5) / c.height) * b.height;
          if (x >= kort.x && x <= kort.x + kort.width && y >= kort.y && y <= kort.y + kort.height) under++;
        }
        return { synlige, andel: under / synlige };
      }, k);
      expect(daekket.synlige).toBeGreaterThan(200);
      expect(daekket.andel, 'andel af væsnet, der er dækket').toBeLessThan(0.05);
    }
    // Svarene skal kunne nås, og kortet må ikke gå ud over kanten.
    await expect(kort.locator('.kamp-mulighed').first()).toBeInViewport();
    expect(k.x).toBeGreaterThanOrEqual(0);
    expect(k.x + k.width).toBeLessThanOrEqual(width);
  });
}
