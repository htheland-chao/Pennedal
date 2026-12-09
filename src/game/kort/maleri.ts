/**
 * Malede steder (Henrik, 8. december 2026: "ombyg"). Et sted kan få et malet billede fra Gemini i stedet for
 * felterne. Kortet med felter på 16 x 16 bestemmer stadig, hvor man kan gå, og hvor tingene står.
 *
 * Sådan: grafikken, der står stille (jord, vand, træer, stolper, møbler), tegnes til ét referencebillede
 * (`referenceBillede`). Gemini maler det om i spillets stil, og scripts/maleri-til-palet.mjs gør det til
 * kortets størrelse i masterpaletten (public/steder/<sted>.png). I spillet ligger maleriet nederst, og hver ting,
 * man kan gå bag om, bliver klippet ud af maleriet med tingens egen form og står med samme dybde som før.
 */
import Phaser from 'phaser';
import type { KortScene } from '../KortScene';

/** Steder med et malet billede i public/steder/<sted>.png. */
export const MALEDE_STEDER: readonly string[] = [
  'torvet',
  'smoegerne',
  'fyrtaarn',
  'bibliotek',
  'biblioteket',
  'arkivet',
  'kaelder',
  'dybarkivet',
  'trykkeriet',
  'hytten',
];

export const harMaleri = (sted: string) => MALEDE_STEDER.includes(sted);
export const maleriNoegle = (sted: string) => `maleri-${sted}`;
export const maleriSti = (sted: string) => `${import.meta.env.BASE_URL}steder/${sted}.png`;

/** Det tekstur-billede, et Phaser-billede bruger, som lærred eller billede. */
function kilde(s: KortScene, b: Phaser.GameObjects.Image): CanvasImageSource {
  return s.textures.get(b.texture.key).getSourceImage() as CanvasImageSource;
}

/** Øverste venstre hjørne af et billede i verden. */
const hjoerne = (b: Phaser.GameObjects.Image) => ({ x: Math.round(b.x - b.originX * b.width), y: Math.round(b.y - b.originY * b.height) });

/**
 * Referencebilledet til Gemini: alt det faste på stedet i kortets størrelse, tegnet i dybdeorden.
 * Figurer, planker og lys er ikke med.
 */
export function referenceBillede(s: KortScene, staaende: Phaser.GameObjects.Image[]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = s.kort.bredde * 16;
  c.height = s.kort.hoejde * 16;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  for (const b of [...staaende].sort((a, b) => a.depth - b.depth)) {
    const { x, y } = hjoerne(b);
    g.drawImage(kilde(s, b), x, y);
  }
  return c;
}

/** Et udsnit af maleriet med tingens form, en pixel bredere hele vejen rundt, så maleriets kant kommer med. */
function udsnit(s: KortScene, b: Phaser.GameObjects.Image, maleri: CanvasImageSource): HTMLCanvasElement {
  const { x, y } = hjoerne(b);
  const c = document.createElement('canvas');
  c.width = b.width + 2;
  c.height = b.height + 2;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  const form = kilde(s, b);
  for (const [dx, dy] of [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(form, dx, dy);
  g.globalCompositeOperation = 'source-in';
  g.drawImage(maleri, x - 1, y - 1, c.width, c.height, 0, 0, c.width, c.height);
  return c;
}

/**
 * Pakker udsnittene i rækker på ét samlet billede (et atlas). Ét billede i stedet for hundredvis af små
 * holder antallet af tegnekald nede på en Chromebook (krav 8). Giver hvert udsnits plads på atlasset.
 */
export function pakAtlas(stoerrelser: { b: number; h: number }[], maksBredde = 2048) {
  const pladser: { x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  let raekke = 0;
  let bredde = 0;
  for (const { b, h } of stoerrelser) {
    if (x > 0 && x + b > maksBredde) {
      x = 0;
      y += raekke;
      raekke = 0;
    }
    pladser.push({ x, y });
    x += b;
    bredde = Math.max(bredde, x);
    raekke = Math.max(raekke, h);
  }
  return { pladser, bredde: Math.max(1, bredde), hoejde: Math.max(1, y + raekke) };
}

/**
 * Lægger maleriet ind: det skjuler grund og vand og giver hver ting, man kan gå bag om, et udsnit af maleriet
 * med tingens form. Udsnittene ligger på ét atlas. Dybden er den samme som før.
 */
export function brugMaleri(s: KortScene, grund: Phaser.GameObjects.Image[], ting: Phaser.GameObjects.Image[]) {
  const noegle = maleriNoegle(s.data_.stedId ?? '');
  if (!s.textures.exists(noegle)) return false;
  const maleri = s.textures.get(noegle).getSourceImage() as CanvasImageSource;
  for (const b of grund) b.setVisible(false);
  s.add.image(0, 0, noegle).setOrigin(0).setDepth(-100000);
  const udsnitene = ting.map((b) => udsnit(s, b, maleri));
  const { pladser, bredde, hoejde } = pakAtlas(udsnitene.map((c) => ({ b: c.width, h: c.height })));
  const atlas = document.createElement('canvas');
  atlas.width = bredde;
  atlas.height = hoejde;
  const g = atlas.getContext('2d')!;
  udsnitene.forEach((c, i) => g.drawImage(c, pladser[i].x, pladser[i].y));
  const atlasNoegle = s.tekstur(`${noegle}-ting`, atlas, true);
  const tekstur = s.textures.get(atlasNoegle);
  ting.forEach((b, i) => {
    const c = udsnitene[i];
    tekstur.add(`t${i}`, 0, pladser[i].x, pladser[i].y, c.width, c.height);
    const [ox, oy] = [b.originX, b.originY];
    const [bb, hh] = [b.width, b.height];
    b.setTexture(atlasNoegle, `t${i}`);
    b.setOrigin((ox * bb + 1) / c.width, (oy * hh + 1) / c.height);
  });
  return true;
}
