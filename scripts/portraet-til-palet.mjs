// Gør et portræt fra Gemini klar til dialogen (8. december 2026):
// skærer til et kvadrat, fjerner den magenta baggrund, skalerer ned til 64 x 64 og farver om til masterpaletten.
// Baggrunden bliver gennemsigtig. Brug: node scripts/portraet-til-palet.mjs ind.png ud.png [stoerrelse]
// Portrættet bestilles i Gemini på en flad magenta baggrund (#FF00FF), se docs/gemini-billeder.md.
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { PALET, lab } from './palet-farver.mjs';
import { nedskaler } from './nedskaler.mjs';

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

const resultat = nedskaler(kilde, { x: kx, y: ky, b: side, h: side }, STR, STR, erBaggrund);
let synlige = 0;
for (let i = 3; i < resultat.data.length; i += 4) if (resultat.data[i]) synlige++;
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
