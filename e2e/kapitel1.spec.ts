import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { facit, parseOgTekst } from '../src/mechanics/ogorm';

type StumtOrd = { ord: string; stumt: number };
type OgTekst = { id: string; tekst: string };
type Historie = { id: string };

const json = <T,>(sti: string): T => JSON.parse(readFileSync(new URL(sti, import.meta.url), 'utf8')) as T;
const stumme = json<{ ord: StumtOrd[] }>('../src/content/ord/stumme.json').ord;
const ogTekster = json<{ tekster: OgTekst[] }>('../src/content/ord/ogorm.json').tekster;
const historier = json<{ historier: Historie[] }>('../src/content/ord/historiebro.json').historier;

const ALLE = ['problem', 'portal', 'verden', 'konflikt', 'loesning', 'hjemkomst'];
const LET = ['problem', 'portal', 'loesning', 'hjemkomst'];
const BILLEDER = 'test-results/skaermbilleder';
let steg = 'start';

async function billede(page: Page, navn: string) {
  steg = `billede ${navn}`;
  await page.screenshot({ path: `${BILLEDER}/${navn}.png` });
}

/** Klikker "Videre", indtil dialogen er slut. */
/** Øvekampen mod Blæklingen (16. november 2026): slå med et stumt bogstav, til kampen er vundet. */
async function kaempBlaekling(page: Page) {
  const kamp = page.locator('dialog.kamp');
  await expect(kamp).toBeVisible({ timeout: 30_000 });
  const skaerm = kamp.locator('.kamp-skaerm');
  for (let runde = 0; runde < 30; runde++) {
    await expect(skaerm).toHaveAttribute('data-fase', /^(menu|slut)$/, { timeout: 30_000 });
    if ((await skaerm.getAttribute('data-fase')) === 'slut') {
      const slut = kamp.locator('.kamp-slut');
      await expect(slut).toContainText('Vejen er fri');
      await billede(page, '10a-blaekling-vundet');
      await slut.getByRole('button', { name: 'Videre', exact: true }).click();
      await expect(kamp).toHaveCount(0);
      return;
    }
    const menu = kamp.locator('.kamp-styring');
    if (runde === 0) await billede(page, '10a-blaekling');
    await menu.getByRole('button', { name: 'Slå', exact: true }).click();
    const art = 'Slå med et stumt bogstav';
    const stort = menu.getByRole('button', { name: `Stort slag, der rammer alle: ${art}` });
    if (await stort.isVisible()) await stort.click();
    else await menu.getByRole('button', { name: art, exact: true }).click();
    const opgave = kamp.locator('.kamp-opgave-kort');
    const id = await kamp.locator('[data-opgave-id]').getAttribute('data-opgave-id');
    const o = stumme.find((x) => x.ord === id)!;
    await opgave.getByRole('button', { name: o.ord[o.stumt], exact: true }).click();
    await expect(opgave.locator('.besked-god .regel')).toContainText('Regel');
    await opgave.getByRole('button', { name: 'Slå!', exact: true }).click();
    const spring = kamp.getByRole('button', { name: 'Spring over' });
    if (await spring.isVisible()) await spring.click({ timeout: 2_000 }).catch(() => undefined);
  }
  throw new Error('Kampen mod Blæklingen blev ikke vundet');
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

async function undersoeg(page: Page, navn: string) {
  steg = `undersøg ${navn}`;
  // Både tip-knappen over tingen og sidepanelets knap hedder det samme. Brug panelets.
  await page.locator('.panel').getByRole('button', { name: `Undersøg ${navn}` }).click();
}

async function videre(page: Page) {
  await page.locator('dialog.opgave').getByRole('button', { name: 'Videre' }).click();
}

async function loesHviske(page: Page) {
  const opgave = page.locator('dialog.opgave .hviske');
  await expect(opgave).toBeVisible();
  const visning = (await opgave.locator('.hviske-ord').getAttribute('aria-label')) ?? '';
  const re = new RegExp(`^${visning.replace(/_/g, '.')}$`);
  const ord = stumme.find((o) => re.test(o.ord));
  expect(ord, `ord for ${visning}`).toBeTruthy();
  const huller = [...visning].map((b, i) => (b === '_' ? i : -1)).filter((i) => i >= 0);
  const knapper = opgave.locator('.bogstav-knap');
  if ((await knapper.count()) > 0) {
    await knapper.filter({ hasText: new RegExp(`^${ord!.ord[huller[0]]}$`) }).click();
  } else {
    const felter = opgave.locator('.bogstav-felt');
    for (let i = 0; i < huller.length; i++) await felter.nth(i).fill(ord!.ord[huller[i]]);
    await opgave.getByRole('button', { name: 'Tjek' }).click();
  }
  await expect(page.locator('.besked-god')).toBeVisible();
}

async function loesOgorm(page: Page, foersteGangForkert: boolean) {
  const oevelse = page.locator('dialog.opgave .ogorm-oevelse');
  await expect(page.locator('dialog.opgave .ogorm')).toBeVisible();
  if (await oevelse.isVisible()) {
    // Øveormen: kun det og, der lyser, kan klippes.
    await expect(oevelse.locator('.orm-led:enabled')).toHaveCount(1);
    await oevelse.locator('.orm-led.lyser').click();
    await expect(oevelse).toContainText('Nu er der to sætninger');
    await oevelse.getByRole('button', { name: 'Nu prøver jeg selv' }).click();
  }
  const opgave = page.locator('dialog.opgave .ogorm-klip');
  await expect(opgave).toBeVisible();
  const id = await opgave.getAttribute('data-tekst-id');
  const tekst = ogTekster.find((x) => x.id === id)!;
  const tokens = parseOgTekst(tekst.tekst);
  const bliv = tokens.findIndex((t) => t.ogType === 'b');
  const tjek = opgave.getByRole('button', { name: 'Tjek ormen' });
  const klip = tokens.map((t, i) => (t.ogType === 's' ? i : -1)).filter((i) => i >= 0);
  if (foersteGangForkert) {
    // At klippe alle steder er ikke nok: tjekket peger på et stykke, der ikke kan stå alene, og det kan limes igen.
    for (const i of [...klip, bliv]) await opgave.locator(`[data-token="${i}"]`).click();
    await expect(page.locator('.opgave-feedback .besked')).toHaveCount(0);
    await tjek.click();
    await expect(page.locator('.besked-fejl')).toContainText('kan ikke stå alene');
    await expect(page.locator('.besked-fejl .regel')).toBeVisible();
    await expect(opgave.locator('.orm-lim.her')).toHaveCount(1);
    await opgave.locator('.orm-lim.her').click();
  } else {
    for (const i of klip) {
      await opgave.locator(`[data-token="${i}"]`).click();
      await expect(opgave.locator(`[data-token="${i}"]`)).toHaveCount(0);
    }
  }
  await tjek.click();
  await expect(page.locator('.besked-god')).toBeVisible();
  await expect(opgave.locator('.facit')).toHaveText(facit(tokens));
}

async function loesBro(page: Page) {
  const opgave = page.locator('dialog.opgave .bro');
  await expect(opgave).toBeVisible();
  expect(historier.map((h) => h.id)).toContain(await opgave.getAttribute('data-historie-id'));
  const fremmed = opgave.locator('.planker [data-planke-id="fremmed"]');
  if ((await fremmed.count()) > 0) await fremmed.getByRole('button', { name: 'Læg til side' }).click();
  const antal = await opgave.locator('.planker > li').count();
  const facit = antal === 4 ? LET : ALLE;
  for (let i = 0; i < facit.length; i++) {
    const ids = await opgave.locator('.planker > li').evaluateAll((li) => li.map((l) => l.getAttribute('data-planke-id')));
    let j = ids.indexOf(facit[i]);
    while (j > i) {
      await opgave.locator(`.planker > li[data-planke-id="${facit[i]}"]`).getByRole('button', { name: /Flyt op/ }).click();
      j--;
    }
  }
  await opgave.getByRole('button', { name: 'Tjek' }).click();
  await expect(page.locator('.besked-god')).toBeVisible();
}

test('kapitel 1 kan spilles fra start til slut, og gemmekoden virker', async ({ page }) => {
  const fejl: string[] = [];
  page.on('pageerror', (e) => fejl.push(`${e.message}\n${e.stack}\nTrin: ${steg}`));
  page.on('console', (m) => {
    if (m.type() === 'error') fejl.push(m.text());
  });

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await billede(page, '01-start');

  await page.getByRole('button', { name: 'Start et nyt eventyr' }).click();
  // Introen: studiets navn, seks scener, traileren og titlen. Hver scene kan man gå videre fra.
  await expect(page.getByText('Theland Studios', { exact: true })).toBeVisible();
  await page.waitForTimeout(1600);
  await billede(page, '01a-intro-studie');
  for (const [nr, tekst] of [
    [1, 'Nogle historier bliver aldrig skrevet færdige.'],
    [2, 'De bliver lagt i en skuffe.'],
    [3, 'Men et sted bag ordene'],
    [4, 'Nu forsvinder slutningerne.'],
    [5, 'Den hvisker til dig.'],
    [6, 'Ord forsvinder, og historier stopper midt i en sætning.'],
    [7, 'hvorfor skuffen kalder på netop dig.'],
    // Traileren (14. november 2026).
    [8, 'Rejs gennem skove, bjerge og søer af blæk.'],
    [9, 'Hop over tagene i en by af ord.'],
    [10, 'Find venner, der vil hjælpe dig.'],
    [11, 'Og kæmp mod væsner, der har mistet deres ord.'],
  ] as const) {
    await page.locator('.intro-scene').click();
    await expect(page.locator('.intro-tekst')).toContainText(tekst);
    await page.waitForTimeout(nr > 7 ? 2000 : 3500);
    await billede(page, `01b-intro-${nr}`);
  }
  await page.locator('.intro-scene').click();
  await expect(page.getByText('Et spil af Theland Studios')).toBeVisible();
  await page.waitForTimeout(2000);
  await billede(page, '01c-intro-titel');
  await page.getByRole('button', { name: 'Begynd eventyret' }).click();
  await expect(page.getByRole('heading', { name: 'Skab din hovedperson' })).toBeVisible();
  // Seks færdige figurer fra Gemini (12. december 2026).
  await expect(page.getByRole('radio')).toHaveCount(6);
  await page.getByRole('radio', { name: 'Med krøller' }).click();
  await expect(page.getByRole('radio', { name: 'Med krøller' })).toHaveAttribute('aria-checked', 'true');
  await billede(page, '02-avatar');
  await page.getByRole('button', { name: 'Klar til eventyret' }).click();

  // Titelkortet: kapitlets navn og mål (10. november 2026).
  const kort = page.locator('dialog.kapitelkort');
  await expect(kort).toContainText('Kapitel 1');
  await expect(kort).toContainText('Den glemte skuffe');
  await expect(kort).toContainText('Dit mål');
  await billede(page, '02b-titelkort');
  await kort.getByRole('button', { name: 'Begynd kapitlet' }).click();
  await expect(kort).toHaveCount(0);

  // Del 1: biblioteket.
  await expect(page.getByText('Tal med hr. Holm.')).toBeVisible();
  await page.waitForTimeout(500);
  await billede(page, '03-bibliotek');
  await undersoeg(page, 'hr. Holm');
  await billede(page, '04-dialog');
  await laesDialog(page);

  await undersoeg(page, 'logbogen på disken');
  await page.getByRole('button', { name: /logbog/ }).first().click();
  await expect(page.getByRole('dialog', { name: /Ordkort: logbog/ })).toBeVisible();
  await page.getByRole('dialog', { name: /Ordkort/ }).getByRole('button', { name: 'Luk' }).click();
  await page.getByRole('button', { name: 'Læs teksten' }).click();
  await page.locator('[data-saetning="0"]').getByRole('button', { name: /Vælg/ }).click();
  await expect(page.locator('.besked-fejl')).toContainText('nævner ordbogen');
  await page.locator('[data-saetning="1"]').getByRole('button', { name: /Vælg/ }).click();
  await expect(page.locator('.besked-god')).toBeVisible();
  await billede(page, '05-bevisjagt');
  await videre(page);
  await page.locator('[data-saetning="3"]').getByRole('button', { name: /Vælg/ }).click();
  await videre(page);
  await undersoeg(page, 'hr. Holm');
  await laesDialog(page);
  // Holm giver sin logbog med. Den kommer i tasken.
  await expect(page.locator('.ny-ting')).toContainText('Ny ting i tasken: Holms logbog.');
  await page.getByRole('button', { name: /^Taske/ }).click();
  await expect(page.locator('dialog.taske-vindue')).toContainText('Hr. Holms logbog om de forsvundne ord');
  await billede(page, '05c-taske');
  await page.locator('dialog.taske-vindue').getByRole('button', { name: 'Luk tasken' }).click();

  await undersoeg(page, 'trappen til kælderen');
  await laesDialog(page);
  await page.waitForTimeout(800);
  await billede(page, '05b-kaelder');
  await undersoeg(page, 'kartoteksskabet');
  // Første minde er frivilligt (Henrik, 8. november 2026): dialogen bliver ikke afbrudt, og bagefter kommer en kort besked.
  await expect(page.locator('dialog.tilbageblik')).toHaveCount(0);
  await laesDialog(page);
  const besked = page.locator('.kvittering').filter({ hasText: 'Blæk og regn' });
  await expect(besked).toBeVisible();
  await besked.getByRole('button', { name: 'Se mindet nu' }).click();
  const minde = page.locator('dialog.tilbageblik');
  await expect(minde).toContainText('Så er det væk.');
  await page.waitForTimeout(1500);
  await billede(page, '05d-minde');
  await minde.getByRole('button', { name: 'Tilbage til Pennedal' }).click();
  await expect(minde).toHaveCount(0);
  await undersoeg(page, 'kartoteksskabet');
  for (let i = 0; i < 6; i++) {
    await loesHviske(page);
    if (i === 0) await billede(page, '06-hviske');
    await videre(page);
  }
  await laesDialog(page);
  // Efter en del kommer der kun en kort besked. Gemmekoden findes i menuen (Henrik, 8. november 2026).
  await expect(page.locator('.kvittering').filter({ hasText: 'Du har klaret del 1' })).toBeVisible();
  await expect(page.locator('.gemmekode')).toHaveCount(0);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Gem spillet' }).click();
  const kode = await page.locator('.gemmekode').getAttribute('data-gemmekode');
  expect(kode).toMatch(/^[0-9A-Z]{4}(-[0-9A-Z]{1,4})+$/);
  await billede(page, '07-gemmekode');
  await page.getByRole('button', { name: 'Spil videre' }).click();

  // Del 2: Pennedal. Ankomsten er en filmsekvens (20. november 2026), og her ses den hele vejen igennem:
  // bjælker, kameraet over byen, fortælleren, Æseløre, der dukker op, hans replikker og bjælkerne ud igen.
  const film = page.locator('.film');
  await expect(page.locator('.film-bjaelker.vis')).toBeVisible();
  await page.waitForTimeout(2500);
  await billede(page, '07b-film-ankomst');
  await expect(page.locator('dialog.dialogboks')).toContainText('Du lander blødt', { timeout: 10_000 });
  await laesDialog(page);
  await expect(page.locator('dialog.dialogboks')).toContainText('Velkommen til Pennedal', { timeout: 10_000 });
  await billede(page, '07c-film-aeseloere');
  await laesDialog(page);
  await expect(film).toHaveCount(0);
  await page.waitForTimeout(300);
  await billede(page, '08-pennedal');
  await undersoeg(page, 'Klatten');
  await laesDialog(page);
  await undersoeg(page, 'Klattens skilt');
  for (let i = 0; i < 3; i++) {
    await loesOgorm(page, i === 0);
    if (i === 0) await billede(page, '09-ogorm');
    await videre(page);
  }
  await laesDialog(page);
  await expect(page.locator('.kvittering').filter({ hasText: 'Du har klaret del 2' })).toBeVisible();

  // Øvekampen (16. november 2026): Blæklingen rejser sig af Klattens blækstribe, og Æseløre forklarer turene.
  await laesDialog(page);
  await kaempBlaekling(page);
  await laesDialog(page);

  // Del 3: floden og fyrtårnet.
  await undersoeg(page, 'stien mod floden');
  await laesDialog(page);
  await undersoeg(page, 'den brudte bro');
  for (let i = 0; i < 2; i++) {
    await loesBro(page);
    if (i === 0) await billede(page, '10-bro');
    await videre(page);
  }
  await undersoeg(page, 'den brudte bro');
  await laesDialog(page);
  // Kapitlet slutter, og man går direkte videre til kapitel 2 (16. november 2026). En besked siger, at
  // kapitlet er slut, og nævner de nye ting til udseendet.
  await expect(page.locator('.kvittering')).toContainText('Kapitel 1 er slut.');
  await expect(page.locator('.kvittering')).toContainText('Mor Lanternes lanterne');
  const kort2 = page.locator('dialog.kapitelkort');
  await expect(kort2).toContainText('Kapitel 2');
  await kort2.getByRole('button', { name: 'Begynd kapitlet' }).click();
  // Samlingen kan stadig åbnes fra menuen: alle tre ting fra kapitel 1 er i tasken.
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Din samling' }).click();
  await expect(page.getByText('Mor Lanternes lanterne', { exact: true })).toBeVisible();
  for (const navn of ['Lanternen', 'Klattens kappe', 'Holms logbog'])
    await expect(page.locator('.ting-liste')).toContainText(navn);
  await billede(page, '11-fyrtaarn');

  // Fremskridtet er gemt i browseren.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Fortsæt eventyret' })).toBeVisible();

  // Lærerkig med CSV.
  await page.getByRole('button', { name: 'Lærerkig' }).click();
  await page.getByLabel('Lærerkode').fill('2026');
  await page.getByRole('button', { name: 'Åbn' }).click();
  await expect(page.getByRole('row', { name: /Stumme bogstaver/ })).toContainText('3');
  await billede(page, '12-laererkig');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Hent som CSV' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.csv$/);
  await page.getByRole('button', { name: 'Luk' }).last().click();

  // Fortsæt med gemmekoden fra del 1 (med små bogstaver og uden bindestreger).
  await page.getByRole('button', { name: 'Fortsæt med en gemmekode' }).click();
  await page.getByLabel('Gemmekode').fill(kode!.replace(/-/g, '').toLowerCase());
  await page.getByRole('button', { name: 'Fortsæt', exact: true }).click();
  await page.getByRole('button', { name: 'Ja, start forfra' }).click();
  // Sidst i Pennedal: kapitlet, målet og det næste, man skal gøre.
  const sidst = page.locator('dialog.kapitelkort.fortsat');
  await expect(sidst).toContainText('Sidst i Pennedal');
  await expect(sidst).toContainText('Det næste, du skal gøre');
  await billede(page, '13-sidst-i-pennedal');
  await sidst.getByRole('button', { name: 'Videre' }).click();
  // Koden er gemt fra menuen i Pennedal, så spillet fortsætter dér: enten ankomsten (en film, som gennemspillet
  // springer over) eller mødet med Klatten.
  const klatten = page.locator('.panel').getByRole('button', { name: 'Undersøg Klatten' });
  await expect(page.locator('.film').or(klatten)).toBeVisible();
  if (await page.locator('.film').isVisible()) await page.keyboard.press('Escape');
  await expect(klatten).toBeVisible();

  expect(fejl, fejl.join('\n')).toEqual([]);
});

test('en forkert gemmekode giver en forståelig besked', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Fortsæt med en gemmekode' }).click();
  await page.getByLabel('Gemmekode').fill('ABCD');
  await page.getByRole('button', { name: 'Fortsæt', exact: true }).click();
  await expect(page.getByText(/Koden skal have \d+ tegn\. Du har skrevet 4\./)).toBeVisible();
});

test('indstillingerne skifter skrift og størrelse', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Indstillinger' }).click();
  await page.getByLabel('OpenDyslexic').check();
  await page.getByLabel('Ekstra stor').check();
  await expect(page.locator('html')).toHaveAttribute('data-skrift', 'ordblind');
  await expect(page.locator('html')).toHaveAttribute('data-stoerrelse', '3');
  await page.getByRole('button', { name: 'Luk' }).click();
  await billede(page, '13-ordblind-skrift');
});

test('intet går ud over kanten på en mobil, hverken stående eller liggende', async ({ browser }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const forBred = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.goto('/');
    expect(await forBred(), `start ${viewport.width}`).toBe(false);
    await page.getByRole('button', { name: 'Start et nyt eventyr' }).click();
    // Introen skal også passe på en mobil. Titelkortet og tekst og knapper skal være synlige.
    await page.locator('.intro-scene').tap();
    await expect(page.locator('.intro-tekst')).toBeVisible();
    expect(await forBred(), `intro ${viewport.width}`).toBe(false);
    await expect(page.getByRole('button', { name: 'Spring introen over' })).toBeInViewport();
    await page.screenshot({ path: `${BILLEDER}/01d-intro-mobil-${viewport.width}.png` });
    await page.getByRole('button', { name: 'Spring introen over' }).tap();
    expect(await forBred(), `avatar ${viewport.width}`).toBe(false);
    await page.getByRole('button', { name: 'Klar til eventyret' }).tap();
    // Titelkortet skal også passe på en mobil.
    await expect(page.locator('dialog.kapitelkort')).toBeVisible();
    expect(await forBred(), `titelkort ${viewport.width}`).toBe(false);
    await page.screenshot({ path: `${BILLEDER}/02c-titelkort-mobil-${viewport.width}.png` });
    await page.locator('dialog.kapitelkort').getByRole('button', { name: 'Begynd kapitlet' }).tap();
    await expect(page.locator('.panel').getByRole('button', { name: 'Undersøg hr. Holm' })).toBeVisible();
    expect(await forBred(), `verden ${viewport.width}`).toBe(false);
    await ctx.close();
  }
});
