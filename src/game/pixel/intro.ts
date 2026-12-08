/**
 * Pixelgrafik til introen (320 x 180, samme mål som spillet). Kræver en browser.
 * Ingen bogstaver i grafikken: al tekst i introen er HTML (krav 1).
 * Scenerne (værelset, landet og kælderen) er billeder fra den gratis Gemini-app i `public/intro/` (8. december 2026),
 * farvet om til paletten med `scripts/billede-til-palet.mjs`. Her tegnes kun de små lag ovenpå: regn, måner og
 * studiets mærke. Bevægelse (regn, måner, skygge, lys) laves med CSS ovenpå, så introen er let for en Chromebook.
 */
import { hash, lerred } from './lerred';
import type { Tegnkort } from './sprites';

export const INTRO_B = 320;
export const INTRO_H = 180;

/** Introens scener fra Gemini (i `public/intro/`). */
export const INTRO_SCENER = ['vaerelse-aaben', 'vaerelse-lukket', 'land', 'kaelder', 'kaelder-skuffe'] as const;
export type IntroScene = (typeof INTRO_SCENER)[number];
export const introSti = (id: IntroScene) => `${import.meta.env.BASE_URL}intro/${id}.png`;

/** Hvor tingene står i Gemini-billederne (i pixel af 320 x 180): [x, y, bredde, højde]. */
export const STED = {
  vindue: [102, 0, 116, 72],
  lampe: [234, 67],
  skuffe: [125, 108, 70, 20],
  fyr: [274, 84],
  paere: [71, 63],
  kaelderskuffe: [115, 127, 24, 15],
} as const;

type Farve = string;

function felt(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, f: Farve) {
  g.fillStyle = f;
  g.fillRect(x, y, w, h);
}

/** Regnstriber til vinduet (b x h). Højden er dobbelt, så den kan rulle i en uendelig løkke. */
export function tegnRegn(b: number, h: number): HTMLCanvasElement {
  const c = lerred(b, h * 2);
  const g = c.getContext('2d')!;
  for (let i = 0; i < Math.round((b * h) / 85); i++) {
    const x = Math.floor(hash(i, 1) * b);
    const y = Math.floor(hash(i, 2) * h);
    const l = 3 + Math.floor(hash(i, 3) * 4);
    for (const dy of [0, h]) felt(g, x, y + dy, 1, l, hash(i, 5) > 0.5 ? '#a7aab8' : '#698fc1');
  }
  return c;
}

/** En måne som eget lag, så den kan slukke. */
export function tegnMaane(r: number, farve: Farve): HTMLCanvasElement {
  const c = lerred(r * 2 + 1, r * 2 + 1);
  const g = c.getContext('2d')!;
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r + r * 0.8)
        felt(g, x + r, y + r, 1, 1, x * x + y * y > (r - 1) * (r - 1) + r * 0.8 || (x > r / 3 && y > -r / 3 && hash(x, y) > 0.6) ? '#e0c995' : farve);
  return c;
}

/** Studiets mærke: en fjerpen i et blækhus. Ingen bogstaver. */
export const STUDIE_MAERKE: Tegnkort = {
  raekker: [
    '..............ww',
    '.............wWw',
    '............wWw.',
    '...........wWw..',
    '..........wWw...',
    '.........wWw....',
    '........wWw.....',
    '.......wWw......',
    '......kwk.......',
    '....kkkKkkk.....',
    '...kbbbbbbbk....',
    '...kbBbbbbbk....',
    '...kbbbbbbbk....',
    '...kbbbbbbbk....',
    '....kkkkkkk.....',
    '................',
  ],
  palet: { w: '#e0c995', W: '#f3ead2', k: '#222222', K: '#1b1b24', b: '#28467c', B: '#698fc1' },
};
