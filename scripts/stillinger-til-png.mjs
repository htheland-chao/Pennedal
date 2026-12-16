// Klipper Geminis ark med fire kampstillinger ud (16. december 2026): 2 x 2 på magenta, 1024 x 1024.
// Brug: node scripts/stillinger-til-png.mjs [--mellem] <mappe med <figur>.png> [figur ...]
// --mellem: arket med mellembillederne (17. december 2026) i stedet for hovedstillingerne.
// Resultat: public/kampfigurer/stillinger/<figur>-<stilling>.png, 96 x 80 i masterpaletten.
// Størrelsen passes til den faste kampfigur ud fra arealet. Fødderne står på nederste række, midt i billedet.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { nedskaler } from './nedskaler.mjs';

const B = 96;
const H = 80;
const mellem = process.argv.includes('--mellem');
const STILLINGER = mellem ? ['spring', 'efter', 'skridt', 'rejs'] : ['ned', 'klar', 'slag', 'ramt'];
const UD = 'public/kampfigurer/stillinger';
/** Den faste kampfigur til hver figur. */
const FAST = Object.fromEntries([
  ...['aeseloere', 'vims', 'klatten', 'tomordet', 'stumming', 'ekko', 'tvivl', 'krusedulle', 'halvsaetning', 'blaekling'].map((n) => [n, `public/kampfigurer/${n}.png`]),
  ...['pige-flet', 'dreng-kroller', 'pige-toerklaede', 'dreng-briller', 'pige-regnfrakke', 'barn-hue'].map((n) => [n, `public/spillere/${n}-kamp.png`]),
]);
/** Figurer, der svæver: midten af kroppen holdes på samme højde som i den faste figur. */
const SVAEVER = ['aeseloere', 'ekko'];

/** Størrelsen måles på den første stilling alene, når de andre har en helt anden form (Halvsætningen er rullet sammen). */
const MAAL_FOERSTE = mellem ? [] : ['halvsaetning'];

/** Rettet i hånden: Klattens knebne øjne er mørke på mørkt, så de får en lys streg (x, y i det færdige billede). */
const RETTELSER = {
  'klatten-ramt': { farve: '#f4efe0', pixel: [[44, 54], [45, 54], [46, 55], [47, 56], [46, 57], [45, 58], [44, 58], [58, 52], [57, 52], [56, 53], [55, 54], [56, 55], [57, 56], [58, 56]] },
};

const erBaggrund = (r, g, b) => r > 150 && b > 150 && g < 120 && Math.abs(r - b) < 90 && r - g > 90;
const laes = (sti) => PNG.sync.read(fs.readFileSync(sti));

/** Felt, areal og tyngdepunkt for det, der ikke er baggrund. */
function maal(p, [x0, y0, x1, y1], med) {
  const m = { n: 0, sx: 0, sy: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1 };
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (!med(p.data, (y * p.width + x) * 4)) continue;
      m.n++;
      m.sx += x;
      m.sy += y;
      m.x0 = Math.min(m.x0, x);
      m.x1 = Math.max(m.x1, x);
      m.y0 = Math.min(m.y0, y);
      m.y1 = Math.max(m.y1, y);
    }
  return { ...m, cx: m.sx / m.n, cy: m.sy / m.n };
}

/** Fjerner løse prikker på under 6 pixel (smuds i arket). */
function rens(p) {
  const set = new Uint8Array(p.width * p.height);
  const fyldt = (i) => p.data[i * 4 + 3] > 0;
  for (let s = 0; s < set.length; s++) {
    if (set[s] || !fyldt(s)) continue;
    const stak = [s];
    const del = [];
    set[s] = 1;
    while (stak.length) {
      const i = stak.pop();
      del.push(i);
      const x = i % p.width;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const j = i + dy * p.width + dx;
          if (x + dx < 0 || x + dx >= p.width || j < 0 || j >= set.length || set[j] || !fyldt(j)) continue;
          set[j] = 1;
          stak.push(j);
        }
    }
    if (del.length < 6) for (const i of del) p.data[i * 4 + 3] = 0;
  }
}

const [mappe, ...valgte] = process.argv.slice(2).filter((x) => x !== '--mellem');
if (!mappe) throw new Error('Brug: node scripts/stillinger-til-png.mjs <mappe> [figur ...]');
fs.mkdirSync(UD, { recursive: true });
for (const figur of valgte.length ? valgte : Object.keys(FAST)) {
  const ark = laes(path.join(mappe, `${figur}.png`));
  const fast = laes(FAST[figur]);
  const f = maal(fast, [0, 0, fast.width, fast.height], (d, i) => d[i + 3] > 127);
  const halv = ark.width / 2;
  const felter = [[0, 0], [halv, 0], [0, halv], [halv, halv]];
  const iArk = (d, i) => !erBaggrund(d[i], d[i + 1], d[i + 2]);
  const maalt = felter.map(([x, y]) => maal(ark, [x, y, x + halv, y + halv], iArk));
  const areal = MAAL_FOERSTE.includes(figur) ? maalt[0].n : maalt.reduce((s, m) => s + m.n, 0) / 4;
  const skala = Math.sqrt(areal / f.n);
  const str = Math.round(halv / skala);
  STILLINGER.forEach((navn, nr) => {
    const lille = nedskaler(ark, { x: felter[nr][0], y: felter[nr][1], b: halv, h: halv }, str, str, erBaggrund);
    rens(lille);
    const m = maal(lille, [0, 0, str, str], (d, i) => d[i + 3] > 0);
    // Den faste figur står midt over sit fodpunkt. Tyngdepunktet skal ligge samme sted, så figuren ikke springer til siden.
    const dx = Math.round(B / 2 - 0.5 + (f.cx - (f.x0 + f.x1) / 2) - m.cx);
    // Svævende figurer: tyngdepunktet lige så højt over jorden som i den faste figur.
    const dy = SVAEVER.includes(figur) ? Math.min(H - 1 - m.y1, Math.round(H - 1 - (f.y1 - f.cy) - m.cy)) : H - 1 - m.y1;
    const ud = new PNG({ width: B, height: H });
    let skaaret = 0;
    for (let y = m.y0; y <= m.y1; y++)
      for (let x = m.x0; x <= m.x1; x++) {
        const i = (y * str + x) * 4;
        if (!lille.data[i + 3]) continue;
        const [ux, uy] = [x + dx, y + dy];
        if (ux < 0 || uy < 0 || ux >= B || uy >= H) skaaret++;
        else lille.data.copy(ud.data, (uy * B + ux) * 4, i, i + 4);
      }
    if (skaaret) console.warn(`${figur}-${navn}: ${skaaret} pixel uden for billedet`);
    const ret = RETTELSER[`${figur}-${navn}`];
    for (const [x, y] of ret?.pixel ?? []) ud.data.set([...[1, 3, 5].map((k) => parseInt(ret.farve.slice(k, k + 2), 16)), 255], (y * B + x) * 4);
    fs.writeFileSync(`${UD}/${figur}-${navn}.png`, PNG.sync.write(ud));
  });
  console.log(figur, `skala ${skala.toFixed(2)}`, `felt ${str}`);
}
