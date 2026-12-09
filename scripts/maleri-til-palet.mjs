// Gør et malet sted fra Gemini klar til spillet (8. december 2026):
// skalerer maleriet til stedets kort (bredde og højde i felter gange 16) og farver det om til masterpaletten.
// Størrelsen tages fra referencebilledet, så maleriet passer med felterne. Er Geminis billede lidt for bredt
// eller højt, skæres det til fra midten.
// Brug: node scripts/maleri-til-palet.mjs maleri.png test-results/steder/<sted>.png public/steder/<sted>.png
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { nedskaler } from './nedskaler.mjs';

const [ind, reference, ud] = process.argv.slice(2);
if (!ind || !reference || !ud) {
  console.error('Brug: node scripts/maleri-til-palet.mjs maleri.png reference.png ud.png');
  process.exit(1);
}
const ref = PNG.sync.read(fs.readFileSync(reference));
const kilde = PNG.sync.read(fs.readFileSync(ind));
const B = ref.width;
const H = ref.height;

// Skær til samme forhold som kortet fra midten.
let kb = kilde.width;
let kh = Math.round((kb * H) / B);
if (kh > kilde.height) {
  kh = kilde.height;
  kb = Math.round((kh * B) / H);
}
const udsnit = { x: Math.floor((kilde.width - kb) / 2), y: Math.floor((kilde.height - kh) / 2), b: kb, h: kh };
// Mørke pixel tæller ikke ekstra her: på et helt landskab giver det prikker over det hele.
const resultat = nedskaler(kilde, udsnit, B, H, null, 1);
fs.writeFileSync(ud, PNG.sync.write(resultat));
const afvigelse = Math.abs(kilde.width / kilde.height - B / H) / (B / H);
console.log(`${ud}: ${B} x ${H}${afvigelse > 0.05 ? `, OBS: Geminis billede havde et andet forhold (${Math.round(afvigelse * 100)} procent skåret væk)` : ''}`);
