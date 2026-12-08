// Gør et portræt fra Gemini klar til dialogen (8. december 2026):
// skærer til et kvadrat, fjerner den magenta baggrund, skalerer ned til 64 x 64 og farver om til masterpaletten.
// Baggrunden bliver gennemsigtig. Brug: node scripts/portraet-til-palet.mjs ind.png ud.png [stoerrelse]
// Portrættet bestilles i Gemini på en flad magenta baggrund (#FF00FF), se docs/gemini-billeder.md.
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { PALET, lab, toNaermeste } from './palet-farver.mjs';

const [ind, ud, s] = process.argv.slice(2);
if (!ind || !ud) {
  console.error('Brug: node scripts/portraet-til-palet.mjs ind.png ud.png [stoerrelse]');
  process.exit(1);
}
const STR = Number(s ?? 64);

/** Er pixlen baggrund? Magenta: meget rød og blå, lidt grøn. */
const erBaggrund = (r, g, b) => r > 150 && b > 150 && g < 120 && Math.abs(r - b) < 90 && r - g > 90;

const kilde = PNG.sync.read(fs.readFileSync(ind));
const side = Math.min(kilde.width, kilde.height);
const kx = Math.floor((kilde.width - side) / 2);
const ky = Math.floor((kilde.height - side) / 2);

const cache = new Map();
const VAEGT_MOERK = 2.2;
// Paletten har få lyse, mættede farver. Farvetonen vægtes højere, så en lys grøn bliver grøn og ikke brun.
const VAEGT_FARVE = 3;
const resultat = new PNG({ width: STR, height: STR });
let synlige = 0;
for (let y = 0; y < STR; y++)
  for (let x = 0; x < STR; x++) {
    const x0 = kx + Math.floor((x * side) / STR);
    const x1 = kx + Math.floor(((x + 1) * side) / STR);
    const y0 = ky + Math.floor((y * side) / STR);
    const y1 = ky + Math.floor(((y + 1) * side) / STR);
    // Hver pixel i blokken farves om for sig, og den farve, der fylder mest, vinder.
    // Det holder omrids og øjne skarpe, hvor et gennemsnit ville gøre dem grumsede.
    const stemmer = new Map();
    let n = 0;
    let bag = 0;
    for (let sy = y0; sy < y1; sy++)
      for (let sx = x0; sx < x1; sx++) {
        const i = (sy * kilde.width + sx) * 4;
        const [pr, pg, pb] = [kilde.data[i], kilde.data[i + 1], kilde.data[i + 2]];
        if (erBaggrund(pr, pg, pb)) {
          bag++;
          continue;
        }
        const noegle = (pr >> 2) * 4096 + (pg >> 2) * 64 + (pb >> 2);
        let farve = cache.get(noegle);
        if (!farve) {
          farve = toNaermeste(lab(pr, pg, pb), VAEGT_FARVE)[0];
          cache.set(noegle, farve);
        }
        // Mørke pixel (omrids, pupiller) tæller mere, så tynde streger ikke forsvinder.
        stemmer.set(farve, (stemmer.get(farve) ?? 0) + (farve.lab[0] < 0.36 ? VAEGT_MOERK : 1));
        n++;
      }
    const o = (y * STR + x) * 4;
    // Mest baggrund i blokken: gennemsigtig. Ellers den farve, der fik flest stemmer.
    if (n === 0 || bag > n) {
      resultat.data[o + 3] = 0;
      continue;
    }
    const naermest = [...stemmer].sort((a, b) => b[1] - a[1])[0][0];
    [resultat.data[o], resultat.data[o + 1], resultat.data[o + 2]] = naermest.rgb;
    resultat.data[o + 3] = 255;
    synlige++;
  }
// Mørkt omrids (som på figurerne) uden om lyse kanter, så portrættet også står tydeligt på pergamentet.
const OMRIDS = [0x2a, 0x2f, 0x48];
const alfa = (x, y) => x >= 0 && y >= 0 && x < STR && y < STR && resultat.data[(y * STR + x) * 4 + 3] > 0;
const lys = (x, y) => lab(...resultat.data.subarray((y * STR + x) * 4, (y * STR + x) * 4 + 3))[0] > 0.4;
const omrids = [];
for (let y = 0; y < STR; y++)
  for (let x = 0; x < STR; x++)
    if (!alfa(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => alfa(x + dx, y + dy) && lys(x + dx, y + dy)))
      omrids.push((y * STR + x) * 4);
for (const o of omrids) {
  [resultat.data[o], resultat.data[o + 1], resultat.data[o + 2]] = OMRIDS;
  resultat.data[o + 3] = 255;
  synlige++;
}
fs.writeFileSync(ud, PNG.sync.write(resultat));
console.log(`${ud}: ${STR} x ${STR}, ${synlige} synlige pixel, ${PALET.length} farver i paletten`);
