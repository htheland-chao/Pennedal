// Fletter et rettet portræt (lukkede øjne eller åben mund) ind i det faste portræt (9. december 2026).
// Gemini får det faste portræt sat på som fil og ændrer næsten kun øjne eller mund, men enkelte pixel andre steder
// kan flytte sig. Her tages kun de ændrede pixel, der ligger tæt sammen (mindst TAET ændrede i en firkant på 5 x 5),
// så billedet ikke blinker andre steder, når det skifter. Begge billeder skal være gjort klar med portraet-til-palet.mjs.
// Brug: node scripts/portraet-flet.mjs fast.png rettet.png ud.png
import fs from 'node:fs';
import { PNG } from 'pngjs';

const [fastSti, rettetSti, ud] = process.argv.slice(2);
if (!fastSti || !rettetSti || !ud) {
  console.error('Brug: node scripts/portraet-flet.mjs fast.png rettet.png ud.png');
  process.exit(1);
}
const fast = PNG.sync.read(fs.readFileSync(fastSti));
const rettet = PNG.sync.read(fs.readFileSync(rettetSti));
const { width: B, height: H } = fast;
if (rettet.width !== B || rettet.height !== H) throw new Error('Billederne skal have samme størrelse');

const TAET = 4;
const aendret = (x, y) => {
  if (x < 0 || y < 0 || x >= B || y >= H) return false;
  const i = (y * B + x) * 4;
  for (let k = 0; k < 4; k++) if (fast.data[i + k] !== rettet.data[i + k]) return true;
  return false;
};

const resultat = new PNG({ width: B, height: H });
fast.data.copy(resultat.data);
let taget = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < B; x++) {
    if (!aendret(x, y)) continue;
    let n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (aendret(x + dx, y + dy)) n++;
    if (n < TAET) continue;
    const i = (y * B + x) * 4;
    rettet.data.copy(resultat.data, i, i, i + 4);
    taget++;
  }
fs.writeFileSync(ud, PNG.sync.write(resultat));
console.log(`${ud}: ${taget} pixel taget fra det rettede billede`);
