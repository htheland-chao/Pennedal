// Masterpaletten til scripts, der farver billeder fra Gemini om (8. december 2026).
// Farverne læses direkte fra src/game/pixel/palet.ts, så der kun er ét sted at rette dem.
// Farver sammenlignes i OKLab, hvor afstand svarer til, hvor forskellige øjet ser dem.
import fs from 'node:fs';

const paletKilde = fs
  .readFileSync(new URL('../src/game/pixel/palet.ts', import.meta.url), 'utf8')
  .split('export const ALLE')[0];
export const PALET = [...new Set([...paletKilde.matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0].toLowerCase()))];

const lin = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** En RGB-farve (0-255) som OKLab. */
export function lab(r, g, b) {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Paletfarverne med RGB og OKLab. */
export const FARVER = PALET.map((h) => {
  const n = parseInt(h.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return { rgb, lab: lab(...rgb) };
});

/** Afstand i OKLab. `farve` over 1 vægter farvetonen mere end lysheden (bruges til portrætterne). */
export const afstand = (a, b, farve = 1) => (a[0] - b[0]) ** 2 + farve * ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);

/** De to paletfarver, der ligger tættest på en OKLab-farve (den nærmeste først). `farver` kan være et udvalg af paletten. */
export function toNaermeste(lb, farve = 1, farver = FARVER) {
  let a = farver[0];
  let b = farver[1];
  for (const p of farver) {
    if (afstand(p.lab, lb, farve) < afstand(a.lab, lb, farve)) [a, b] = [p, a];
    else if (afstand(p.lab, lb, farve) < afstand(b.lab, lb, farve)) b = p;
  }
  return [a, b];
}
