import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

type Saetning = { id: string; tegn: '.' | '?' | '!' };
const raaber = (JSON.parse(readFileSync(new URL('../src/content/ord/raaber.json', import.meta.url), 'utf8')) as { saetninger: Saetning[] }).saetninger;
const NAVN = { '.': 'Punktum', '?': 'Spørgsmålstegn', '!': 'Udråbstegn' } as const;
const BILLEDER = 'test-results/skaermbilleder';

/** Ser en filmsekvens til ende: trykker "Videre" ved hver replik, til filmen er slut. */
async function seFilm(page: Page) {
  const film = page.locator('.film');
  const dialog = page.locator('dialog.dialogboks');
  for (let i = 0; i < 120 && (await film.count()) > 0; i++) {
    if (await dialog.isVisible()) await dialog.getByRole('button', { name: 'Videre' }).click({ timeout: 2_000 }).catch(() => undefined);
    else await page.waitForTimeout(300);
  }
  await expect(film).toHaveCount(0);
}

async function laesDialog(page: Page) {
  const dialog = page.locator('dialog.dialogboks');
  // Dialogen lukker selv efter sidste replik, når den er læst op (8. november 2026). Den kan derfor allerede være væk.
  await dialog.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => undefined);
  for (let i = 0; i < 20 && (await dialog.isVisible()); i++) {
    await dialog
      .getByRole('button', { name: 'Videre' })
      .click({ timeout: 3_000 })
      .catch(() => undefined);
  }
  await expect(dialog).toHaveCount(0);
}

async function loesRaaber(page: Page) {
  const opgave = page.locator('dialog.opgave .raaber');
  await expect(opgave).toBeVisible();
  const id = await opgave.getAttribute('data-saetning-id');
  const s = raaber.find((x) => x.id === id)!;
  await opgave.getByRole('button', { name: NAVN[s.tegn] }).click();
  await expect(page.locator('.besked-god')).toBeVisible();
  await page.locator('dialog.opgave').getByRole('button', { name: 'Videre' }).click();
}

/** Går hen til et objekt og undersøger det (testkrog, der kun findes med ?hop). */
async function gaaTil(page: Page, id: string) {
  await page.evaluate((x) => (window as unknown as { __pennedal: { gaaTil: (id: string) => void } }).__pennedal.gaaTil(x), id);
}

test('kapitel 2: Råberens tegn, escape room, jagten over tagene og mørket', async ({ page }) => {
  test.setTimeout(240_000);

  // Råberens tegn på torvet.
  await page.goto('/?hop=k2-raaber');
  // Tingene fra kapitel 1 er med i tasken.
  await page.getByRole('button', { name: /^Taske/ }).click();
  for (const navn of ['Lanternen', 'Klattens kappe', 'Holms logbog']) await expect(page.locator('dialog.taske-vindue')).toContainText(navn);
  await page.locator('dialog.taske-vindue').getByRole('button', { name: 'Luk tasken' }).click();
  await page.locator('.panel').getByRole('button', { name: 'Undersøg Råberen' }).click();
  // Et forkert svar giver en regel og et eksempel.
  const opgave = page.locator('dialog.opgave .raaber');
  const id = await opgave.getAttribute('data-saetning-id');
  const forkert = (['.', '?', '!'] as const).find((t) => t !== raaber.find((x) => x.id === id)!.tegn)!;
  await opgave.getByRole('button', { name: NAVN[forkert] }).click();
  await expect(page.locator('.besked-fejl')).toBeVisible();
  await expect(page.locator('.besked-fejl .regel')).toContainText('Regel');
  await page.screenshot({ path: `${BILLEDER}/k2-01-raaber.png` });
  await opgave.getByRole('button', { name: NAVN[raaber.find((x) => x.id === id)!.tegn] }).click();
  // Et rigtigt svar forklares også med en regel og et eksempel.
  await expect(page.locator('.besked-god .regel')).toContainText('Eksempel');
  await page.locator('dialog.opgave').getByRole('button', { name: 'Videre' }).click();
  for (let i = 0; i < 5; i++) await loesRaaber(page);
  await laesDialog(page);

  // Escape room i trykkeriet.
  await page.goto('/?hop=k2-rum');
  await expect(page.getByText('Det skal du finde')).toBeVisible();
  // Minderne fra kapitel 1 og 2 kan ses igen i tasken.
  await page.getByRole('button', { name: /^Taske/ }).click();
  const taske = page.locator('dialog.taske-vindue');
  await expect(taske).toContainText('Et minde: Blæk og regn');
  await expect(taske).toContainText('Et minde: Røde streger');
  await taske.getByRole('button', { name: 'Se mindet igen' }).nth(1).click();
  await expect(page.locator('dialog.tilbageblik')).toContainText('nogen, der griner');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${BILLEDER}/k2-00-minde.png` });
  await page.locator('dialog.tilbageblik').getByRole('button', { name: 'Tilbage til Pennedal' }).click();
  await expect(page.locator('dialog.tilbageblik')).toHaveCount(0);
  await taske.getByRole('button', { name: 'Luk tasken' }).click();
  await gaaTil(page, 'typeskab');
  await expect(page.locator('dialog.rum-vindue')).toContainText('Der mangler noget');
  await page.locator('dialog.rum-vindue').getByRole('button', { name: 'Luk' }).click();
  for (const id of ['kasse1', 'kasse2', 'presse', 'seddel']) {
    await gaaTil(page, id);
    await expect(page.locator('dialog.rum-vindue')).toBeVisible({ timeout: 15_000 });
    await page.locator('dialog.rum-vindue').getByRole('button', { name: 'Luk' }).click();
  }
  await expect(page.locator('.hud .findeliste .fundet')).toHaveCount(4);
  await expect(page.locator('.hud .naeste-tekst')).toContainText('Gå hen til typeskabet');
  await gaaTil(page, 'typeskab');
  const laas = page.locator('dialog.rum-vindue');
  // Sedlen står ved siden af låsen, og hvert hjul siger, om det passer.
  await expect(laas.locator('.seddel')).toContainText('De ligger i en stor sæk.');
  await laas.getByLabel('Antal: Punktummer').fill('3');
  await laas.getByRole('button', { name: 'Prøv låsen' }).click();
  await expect(laas.locator('.tal-hjul.passer')).toHaveCount(1);
  await expect(laas.locator('.tal-hjul.passer-ikke')).toHaveCount(2);
  await laas.getByRole('button', { name: 'Én mere: Spørgsmålstegn' }).click();
  await laas.getByRole('button', { name: 'Prøv låsen' }).click();
  await laas.getByRole('button', { name: 'Vis mig, hvad jeg skal tælle' }).click();
  await expect(laas.locator('.seddel mark')).toHaveCount(3);
  await page.screenshot({ path: `${BILLEDER}/k2-02-laas.png` });
  await laas.getByRole('button', { name: 'Én mere: Spørgsmålstegn' }).click();
  await laas.getByRole('button', { name: 'Én mere: Udråbstegn' }).click();
  await laas.getByRole('button', { name: 'Prøv låsen' }).click();
  await page.screenshot({ path: `${BILLEDER}/k2-02-rum.png` });
  await laas.getByRole('button', { name: 'Videre' }).click();
  await laesDialog(page);

  // Jagten over tagene: løb og hop. Efter tre fald tilbyder Æseløre at bære hovedpersonen over.
  await page.goto('/?hop=k2-tagene');
  await page.locator('.spilflade').focus();
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 160 && !(await page.locator('dialog.dialogboks').isVisible()); i++) {
    await page.keyboard.down('Space');
    await page.waitForTimeout(250);
    await page.keyboard.up('Space');
    await page.waitForTimeout(200);
    const hjaelp = page.getByRole('button', { name: 'Ja, bær mig over' });
    if (await hjaelp.isVisible()) {
      await page.keyboard.up('ArrowRight');
      await hjaelp.click();
      await page.locator('.spilflade').focus();
      await page.keyboard.down('ArrowRight');
    }
  }
  await page.keyboard.up('ArrowRight');
  await laesDialog(page);

  // Byens brev og mørket.
  for (let i = 0; i < 4; i++) await loesRaaber(page);
  // Mørket er en filmsekvens (26. november 2026), og her ses den hele vejen igennem.
  const dialog = page.locator('dialog.dialogboks');
  await expect(dialog).toBeVisible();
  await expect(page.locator('main.verden')).toHaveClass(/moerke/);
  await expect(page.locator('.film-bjaelker.vis')).toBeVisible();
  // Den fjerde replik er Den Ufærdiges første.
  const ufaerdige = page.locator('dialog.taler-ufaerdige');
  for (let i = 0; i < 20 && !(await ufaerdige.isVisible()); i++)
    await dialog.getByRole('button', { name: 'Videre' }).click({ timeout: 3_000 }).catch(() => undefined);
  await expect(ufaerdige).toBeVisible();
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${BILLEDER}/k2-03-moerke.png` });
  await seFilm(page);
  await expect(page.getByText('Kapitel 2 er slut.')).toBeVisible();
});
