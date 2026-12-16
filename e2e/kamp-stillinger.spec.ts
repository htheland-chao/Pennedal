import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Figurerne tager tilløb, slår, vakler og går hjem igen (16. december 2026, src/components/kamp/useAfspilning.ts).
type Tekst = { id: string; fejl: { rigtig: string }[] };
const tekster = (JSON.parse(readFileSync('src/content/ord/korrektur.json', 'utf8')) as { tekster: Tekst[] }).tekster;

test('et slag viser tilløb, slag og stød, og bagefter hviler alle igen', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/?hop=k6-kamp&venlighed=3');
  await page.getByRole('button', { name: /^Undersøg krusedullerne/ }).first().click();
  const kamp = page.locator('dialog.kamp');
  const menu = kamp.locator('.kamp-styring');
  await menu.getByRole('button', { name: 'Slå', exact: true }).click();
  await menu.getByRole('button', { name: 'Slå med en rettelse', exact: true }).click();
  await menu.getByRole('button', { name: 'Krusedullen 1', exact: true }).click();
  const [t, nr] = (await kamp.locator('[data-opgave-id]').getAttribute('data-opgave-id'))!.split('.');
  await kamp.getByRole('button', { name: tekster.find((x) => x.id === t)!.fejl[Number(nr)].rigtig, exact: true }).click();
  // Alle stillinger, der vises undervejs, samles i siden.
  await page.evaluate(() => {
    const w = window as unknown as { __set: Set<string> };
    w.__set = new Set();
    const kig = () => {
      document.querySelectorAll('.kamp-sprite[class*="goer-"]').forEach((e) => w.__set.add(`${e.classList.contains('kamp-medlem') ? 'hold' : 'fjende'}-${/goer-(\w+)/.exec(e.className)![1]}-${(e as HTMLElement).dataset.stilling}`));
      requestAnimationFrame(kig);
    };
    kig();
  });
  await kamp.getByRole('button', { name: 'Slå!', exact: true }).click();
  await expect(kamp.locator('.kamp-skaerm')).toHaveAttribute('data-fase', 'menu', { timeout: 30_000 });
  const set = await page.evaluate(() => [...(window as unknown as { __set: Set<string> }).__set]);
  for (const x of ['hold-klar-klar', 'hold-slag-spring', 'hold-slag-slag', 'hold-slag-efter', 'hold-hjem-skridt', 'hold-hjem-ned', 'fjende-ramt-ramt', 'fjende-ramt-rejs', 'fjende-klar-klar', 'fjende-slag-slag', 'hold-ramt-ramt']) expect(set, x).toContain(x);
  await expect(kamp.locator('.kamp-sprite[class*="goer-"]')).toHaveCount(0);
});
