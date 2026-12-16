// Gør et billede fra Gemini klar til spillet (26. november 2026):
// skærer til 16:9, skalerer ned til 320 x 180 (gennemsnit af hver blok) og farver om til masterpaletten.
// Brug: node scripts/billede-til-palet.mjs ind.png ud.png [--dither] [--farver=1a1e36,2a2f48,...]
// --farver: brug kun disse af palettens farver, når resten giver en forkert tone (banernes baggrunde, 16. december 2026).
// --kontrast=2,0.5: gør forskelle i lyshed større omkring et midtpunkt (0-1), når skyer eller reoler ellers forsvinder.
// --prikker: bevar små lys (stjerner, vinduer), som ellers forsvinder i gennemsnittet.
// Kun PNG. Gem billederne fra Gemini som PNG.
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { FARVER, PALET, afstand, lab, toNaermeste } from './palet-farver.mjs';

const [ind, ud, ...valg] = process.argv.slice(2);
if (!ind || !ud) {
  console.error('Brug: node scripts/billede-til-palet.mjs ind.png ud.png [--dither] [--farver=1a1e36,2a2f48,...]');
  process.exit(1);
}
const BREDDE = 320;
const HOEJDE = 180;
const DITHER = valg.includes('--dither');
const PRIKKER = valg.includes('--prikker');

const oensket = valg.find((v) => v.startsWith('--farver='))?.slice(9).toLowerCase().split(',').map((h) => `#${h}`);
const ukendt = oensket?.filter((h) => !PALET.includes(h)) ?? [];
if (ukendt.length || oensket?.length === 1) {
  console.error(`--farver skal være mindst to af palettens farver. Ikke i paletten: ${ukendt.join(', ') || 'ingen'}`);
  process.exit(1);
}
const farver = oensket ? FARVER.filter((_, i) => oensket.includes(PALET[i])) : FARVER;
const [kontrast, midte] = (valg.find((v) => v.startsWith('--kontrast='))?.slice(11) ?? '1,0.5').split(',').map(Number);
const to = (lb) => toNaermeste(lb, 1, farver);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const kilde = PNG.sync.read(fs.readFileSync(ind));
// Skær til 16:9 fra midten.
let kw = kilde.width;
let kh = Math.round((kw * 9) / 16);
if (kh > kilde.height) {
  kh = kilde.height;
  kw = Math.round((kh * 16) / 9);
}
const kx = Math.floor((kilde.width - kw) / 2);
const ky = Math.floor((kilde.height - kh) / 2);

const resultat = new PNG({ width: BREDDE, height: HOEJDE });
for (let y = 0; y < HOEJDE; y++)
  for (let x = 0; x < BREDDE; x++) {
    const x0 = kx + Math.floor((x * kw) / BREDDE);
    const x1 = kx + Math.max(x0 - kx + 1, Math.floor(((x + 1) * kw) / BREDDE));
    const y0 = ky + Math.floor((y * kh) / HOEJDE);
    const y1 = ky + Math.max(y0 - ky + 1, Math.floor(((y + 1) * kh) / HOEJDE));
    let r = 0;
    let g = 0;
    let b = 0;
    let n = 0;
    let lys = [0, 0, 0];
    for (let sy = y0; sy < y1; sy++)
      for (let sx = x0; sx < x1; sx++) {
        const i = (sy * kilde.width + sx) * 4;
        r += kilde.data[i];
        g += kilde.data[i + 1];
        b += kilde.data[i + 2];
        n++;
        const p = [kilde.data[i], kilde.data[i + 1], kilde.data[i + 2]];
        if (p[0] + p[1] + p[2] > lys[0] + lys[1] + lys[2]) lys = p;
      }
    const lb = lab(r / n, g / n, b / n);
    const lysLab = lab(...lys);
    // Et lille lys: den lyseste pixel er meget lysere end feltets gennemsnit og lysere end midtpunktet.
    if (PRIKKER && lysLab[0] - lb[0] > 0.15 && lysLab[0] > midte + 0.1) lb.splice(0, 3, ...lysLab);
    else lb[0] = midte + (lb[0] - midte) * kontrast;
    const [a, nr2] = to(lb);
    let valgt = a;
    if (DITHER) {
      const da = Math.sqrt(afstand(a.lab, lb));
      const db = Math.sqrt(afstand(nr2.lab, lb));
      if (da / (da + db) > BAYER[(y % 4) * 4 + (x % 4)] * 0.9 + 0.05 && db < 0.08) valgt = nr2;
    }
    const o = (y * BREDDE + x) * 4;
    [resultat.data[o], resultat.data[o + 1], resultat.data[o + 2]] = valgt.rgb;
    resultat.data[o + 3] = 255;
  }
fs.writeFileSync(ud, PNG.sync.write(resultat));
console.log(`${ud}: ${BREDDE} x ${HOEJDE}, ${farver.length} farver${DITHER ? ', dither' : ''}`);
