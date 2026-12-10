import { expect, test } from '@playwright/test';

// Portrætter i dialogen. Siden 8. december 2026 har alle figurer et 64 x 64-portræt fra Gemini, der vipper let,
// mens figuren taler. De tegnede portrætter med blink og mund bruges kun, hvis en figur fjernes fra listen.
test('portrættet i dialogen er fra Gemini og taler', async ({ page }) => {
  test.setTimeout(60_000);
  const fejl: string[] = [];
  page.on('pageerror', (e) => fejl.push(e.message));
  await page.goto('/?hop=k4-ankomst');
  const billede = page.locator('dialog.dialogboks img.pixel-portraet.levende');
  await expect(billede).toBeVisible({ timeout: 20_000 });
  // Gå frem til en replik fra en figur (ikke fortælleren).
  for (let i = 0; i < 8 && (await page.locator('dialog.dialogboks.taler-fortaeller').count()) > 0; i++)
    await page.locator('dialog.dialogboks').getByRole('button', { name: 'Videre' }).click();
  await expect(page.locator('dialog.dialogboks')).not.toHaveClass(/taler-fortaeller/);
  await expect(billede).toHaveClass(/gemini/);
  await expect(billede).toHaveAttribute('src', /portraetter\/[a-z]+(-[a-z]+)?\.png$/);
  // Billedet er hentet og vises i hele trin (64 eller 128 pixel).
  const maal = await billede.evaluate((img: HTMLImageElement) => ({ n: img.naturalWidth, b: Math.round(img.getBoundingClientRect().width) }));
  expect(maal.n).toBe(64);
  expect([64, 128]).toContain(maal.b);
  await page.locator('dialog.dialogboks').screenshot({ path: 'test-results/skaermbilleder/portraet-dialog.png' });
  // Ved en ny replik taler figuren (klassen taler giver det lille vip).
  const talte = await page.evaluate(
    () =>
      new Promise<boolean>((svar) => {
        const img = document.querySelector('dialog.dialogboks img.pixel-portraet.levende')!;
        if (img.classList.contains('taler')) return svar(true);
        const obs = new MutationObserver(() => {
          if (img.classList.contains('taler')) {
            obs.disconnect();
            svar(true);
          }
        });
        obs.observe(img, { attributes: true, attributeFilter: ['class'] });
        setTimeout(() => svar(false), 7000);
      }),
  );
  expect(talte).toBe(true);
  expect(fejl).toEqual([]);
});

// Blink og åben mund på Gemini-portrætterne (10. december 2026). Hr. Holm har begge billeder.
async function billederSet(page: import('@playwright/test').Page, ms: number): Promise<string[]> {
  return page.evaluate(
    (ms) =>
      new Promise<string[]>((svar) => {
        const set = new Set<string>();
        const tjek = () => {
          const img = document.querySelector('dialog.dialogboks img.pixel-portraet.levende');
          if (img) set.add(`${img.getAttribute('data-billede')} ${img.getAttribute('src')}`);
        };
        const obs = new MutationObserver(tjek);
        obs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['src', 'data-billede'] });
        tjek();
        setTimeout(() => {
          obs.disconnect();
          svar([...set]);
        }, ms);
      }),
    ms,
  );
}

async function holmTaler(page: import('@playwright/test').Page) {
  await page.goto('/?hop=k1-holm');
  // Panelets knap (som i kapitel1.spec.ts). Den virker også, før hovedpersonen er gået hen til Holm.
  await page.locator('.panel').getByRole('button', { name: 'Undersøg hr. Holm' }).click({ timeout: 20_000 });
  await expect(page.locator('dialog.dialogboks')).toContainText('Godt, at du kom', { timeout: 20_000 });
}

test('Gemini-portrættet blinker og åbner munden, mens figuren taler', async ({ page }) => {
  test.setTimeout(60_000);
  const fejl: string[] = [];
  page.on('pageerror', (e) => fejl.push(e.message));
  await holmTaler(page);
  const set = await billederSet(page, 8000);
  expect(set.some((s) => s.startsWith('blink ') && s.endsWith('portraetter/holm-blink.png')), set.join('\n')).toBe(true);
  expect(set.some((s) => s.startsWith('tale ') && s.endsWith('portraetter/holm-tale.png')), set.join('\n')).toBe(true);
  expect(set.some((s) => s.startsWith('hvile ') && s.endsWith('portraetter/holm.png')), set.join('\n')).toBe(true);
  expect(fejl).toEqual([]);
});

test('et udtryk åbner også munden og blinker', async ({ page }) => {
  test.setTimeout(60_000);
  await holmTaler(page);
  // Næste replik er hr. Holm, der er bange.
  const dialog = page.locator('dialog.dialogboks');
  await dialog.getByRole('button', { name: 'Videre' }).click();
  await expect(dialog).toContainText('Hver morgen mangler der flere ord');
  const set = await billederSet(page, 8000);
  expect(set.some((s) => s.startsWith('tale ') && s.endsWith('portraetter/holm-bange-tale.png')), set.join('\n')).toBe(true);
  expect(set.some((s) => s.startsWith('blink ') && s.endsWith('portraetter/holm-bange-blink.png')), set.join('\n')).toBe(true);
});

test('med reduceret bevægelse står Gemini-portrættet stille', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await holmTaler(page);
  const set = await billederSet(page, 6500);
  expect(set.every((s) => s.startsWith('hvile ')), set.join('\n')).toBe(true);
});
