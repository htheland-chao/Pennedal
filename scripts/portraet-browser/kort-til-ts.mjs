// Laver kortets figurer (scripts/portraet-browser/kortark/<navn>.png, fra Gemini-appen i masterpaletten) om til tegnkort i
// src/game/pixel/kortfigurer/<navn>.ts. Øjnene får tegnene E (det første, som regel mørkt) og W, så figuren kan blinke (lukOejne).
// Brug: node scripts/portraet-browser/kort-til-ts.mjs   (laver alle om)
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { FARVER } from './kode.mjs';

const MAPPE = 'scripts/portraet-browser/kortark';
const UD = 'src/game/pixel/kortfigurer';
const OMRIDS = '#1a1e36';
/** Øjnenes pixel [x, y] i hver figur. Figurer uden øjne (tomordet) eller uden blink (rimfod, aeseloere og dem med briller) står her ikke. */
const par = (x1, x2, ...ys) => ys.flatMap((y) => [[x1, y], [x2, y]]);
const OEJNE = {
  klatten: [[5, 8], [6, 8], [5, 9], [9, 8], [10, 8], [10, 9]],
  stumming: par(5, 10, 5, 6),
  krusedulle: par(7, 12, 7),
  vims: par(5, 9, 8, 9),
  ekko: par(6, 11, 5, 6),
  tvivl: [[4, 5], [4, 6], [10, 4], [10, 5]],
  halvsaetning: par(3, 8, 4, 5),
  halvfugl: [[11, 3]],
  bip: par(5, 8, 9, 10),
  snegl: par(1, 4, 3),
  lup: par(5, 9, 8),
  borgmester: par(5, 8, 10),
  lanterne: par(5, 9, 8),
  portvagt: par(5, 8, 6),
  raaber: par(6, 9, 7),
  bonde: par(5, 9, 5, 6),
  gulkjole: par(5, 9, 6, 7),
  roedhaar: par(5, 8, 8, 9),
  bedstemor: par(5, 9, 7, 8),
  blaakjole: par(5, 9, 7, 8),
  prinsesse: par(6, 9, 8, 9),
  ufaerdige: par(5, 9, 5),
};
/** Store øjne: alle pixel i kassen [x0, y0, x1, y1], der er meget lyse eller mørke. */
const STORE_OEJNE = { skyggen: [[3, 4, 5, 6], [8, 4, 10, 6]], grumsen: [[5, 6, 7, 8], [10, 6, 12, 8]] };
/** Små rettelser i hånden: [x, y, farve]. */
const RETTELSER = { lup: [[5, 8, OMRIDS], [9, 8, OMRIDS]], gulkjole: [[5, 5, '#eec1a0']] };
/** Klatten er næsten sort og forsvinder om natten. Han får en lysere krop og en lys kant mod venstre, hvor lyset kommer fra. */
const LYSKANT = { klatten: { krop: '#2a2f48', kant: '#6a6487' } };
const TEGN = 'ABCDFGHIJLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz0123456789';
const hex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

fs.mkdirSync(UD, { recursive: true });
for (const fil of fs.readdirSync(MAPPE).sort()) {
  const navn = fil.replace('.png', '');
  const p = PNG.sync.read(fs.readFileSync(`${MAPPE}/${fil}`));
  const g = [...Array(p.height)].map((_, y) => [...Array(p.width)].map((_, x) => {
    const i = (y * p.width + x) * 4;
    return p.data[i + 3] < 128 ? null : hex(p.data[i], p.data[i + 1], p.data[i + 2]);
  }));
  for (const [x, y, f] of RETTELSER[navn] ?? []) g[y][x] = f;
  if (LYSKANT[navn]) {
    const fuld = (x, y) => !!g[y]?.[x];
    const foer = g.map((r) => [...r]);
    foer.forEach((r, y) => r.forEach((f, x) => {
      if (f !== OMRIDS) return;
      if (!fuld(x - 1, y)) g[y][x] = LYSKANT[navn].kant;
      else if (fuld(x + 1, y) && fuld(x, y - 1) && fuld(x, y + 1)) g[y][x] = LYSKANT[navn].krop;
    }));
  }
  const oejne = [...(OEJNE[navn] ?? [])];
  const krop = navn === 'skyggen' ? ['#2a2f48'] : ['#24503a', '#2a5a40', '#2f6448', '#356c4d', '#3d7a57', '#2e8b57', '#468a60', '#4f9467'];
  for (const [x0, y0, x1, y1] of STORE_OEJNE[navn] ?? []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!krop.includes(g[y][x])) oejne.push([x, y]);
  const palet = {};
  const tegnFor = new Map();
  const oejetegn = new Map();
  const erOeje = new Set(oejne.map((o) => o.join()));
  const raekker = g.map((r, y) => r.map((f, x) => {
    if (!f) return '.';
    if (!FARVER.includes(f)) throw new Error(`${navn}: farve uden for paletten ${f}`);
    if (erOeje.has(`${x},${y}`)) {
      if (!oejetegn.has(f)) oejetegn.set(f, ['E', 'W'][oejetegn.size] ?? 'W');
      palet[oejetegn.get(f)] ??= f;
      return oejetegn.get(f);
    }
    if (!tegnFor.has(f)) tegnFor.set(f, f === OMRIDS ? 'K' : TEGN[tegnFor.size]);
    palet[tegnFor.get(f)] = f;
    return tegnFor.get(f);
  }).join(''));
  console.log(navn, p.width, p.height, 'øjne', [...oejetegn].join(' '));
  fs.writeFileSync(`${UD}/${navn}.ts`, `// Genereret af scripts/portraet-browser/kort-til-ts.mjs fra kortark/${fil} (Gemini-appen). Ret ikke i hånden.
import type { Tegnkort } from '../sprites';

export const KORT_${navn.toUpperCase()}: Tegnkort = {
  raekker: [
${raekker.map((r) => `    '${r}',`).join('\n')}
  ],
  palet: { ${Object.entries(palet).map(([k, v]) => `${JSON.stringify(k)}: '${v}'`).join(', ')} },
};
`);
}
