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
