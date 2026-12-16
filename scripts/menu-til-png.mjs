// Klipper Geminis tre ark med menugrafik ud (17. december 2026): rammer.png, knapper.png og ikoner.png på magenta, 1024 x 1024.
// Brug: node scripts/menu-til-png.mjs <mappe med de tre ark>
// Resultat: public/menu/*.png i masterpaletten. Rammer og knapper er små 9-delte billeder til border-image:
// fire hjørner og et kort stykke af hver kant. Midten er én farve, så teksten altid står på rolig bund.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { nedskaler } from './nedskaler.mjs';
import { afstand, lab } from './palet-farver.mjs';

const UD = 'public/menu';
const erBaggrund = (r, g, b) => r > 140 && b > 140 && g < 130 && Math.abs(r - b) < 100 && r - g > 70;

/** Kanten mod magenta er blandet med lilla. De to yderste arkpixel bliver derfor også baggrund. */
function rensKant(p) {
  const { width: w, height: h, data: d } = p;
  let bag = new Uint8Array(w * h).map((_, i) => (erBaggrund(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) ? 1 : 0));
  for (let gang = 0; gang < 2; gang++) bag = bag.map((v, i) => (v || bag[i - 1] || bag[i + 1] || bag[i - w] || bag[i + w] ? 1 : 0));
  bag.forEach((v, i) => v && d.set([255, 0, 255, 255], i * 4));
  return p;
}
/** Midten og alt, der hænger sammen med den i næsten samme farve, får præcis samme farve. */
function glatMidte(p, midte, graense) {
  const { width: S, data: d } = p;
  const l = (f) => lab((f >>> 24) & 255, (f >>> 16) & 255, (f >>> 8) & 255);
  const maal = l(midte);
  const set = new Uint8Array(S * S);
  const stak = [(S >> 1) * S + (S >> 1)];
  while (stak.length) {
    const i = stak.pop();
    if (set[i]) continue;
    set[i] = 1;
    if (!d[i * 4 + 3] || afstand(l(d.readUInt32BE(i * 4)), maal) > graense) continue;
    d.writeUInt32BE(midte, i * 4);
    const x = i % S;
    if (x > 0) stak.push(i - 1);
    if (x < S - 1) stak.push(i + 1);
    if (i >= S) stak.push(i - S);
    if (i < S * (S - 1)) stak.push(i + S);
  }
}

/** ark, felt i arket, hvor mange arkpixel der bliver til én, hjørnets størrelse og kantens længde i det færdige billede. */
const RAMMER = {
  vindue: { ark: 'rammer', felt: [51, 127, 418, 337], skala: 3.45, hjoerne: 30, kant: 30 },
  nat: { ark: 'rammer', felt: [563, 127, 410, 337], skala: 3.45, hjoerne: 18, kant: 30, ens: true, glat: 0.01 },
  skilt: { ark: 'rammer', felt: [50, 626, 425, 282], skala: 7, hjoerne: 14, kant: 16, glat: 0.012 },
  portraet: { ark: 'knapper', felt: [170, 550, 221, 221], skala: 4.6, hjoerne: 16, kant: 10 },
  knap: { ark: 'knapper', felt: [100, 100, 371, 159], skala: 5.2, hjoerne: 8, kant: 20, ens: true },
  'knap-blaa': { ark: 'knapper', felt: [100, 331, 370, 145], skala: 5.2, hjoerne: 6, kant: 20, ens: true, moerk: 0.5 },
  'knap-guld': { ark: 'knapper', felt: [554, 331, 370, 145], skala: 5.2, hjoerne: 6, kant: 20, ens: true },
};
/** Enkelte ting: ark, felt og bredden i det færdige billede. */
const TING = {
  ranke: { ark: 'knapper', felt: [555, 629, 368, 64], b: 92 },
  boks: { ark: 'knapper', felt: [169, 832, 90, 90], b: 15 },
  'boks-valgt': { ark: 'knapper', felt: [302, 832, 90, 90], b: 15 },
  moent: { ark: 'knapper', felt: [622, 833, 88, 89], b: 13 },
  segl: { ark: 'knapper', felt: [772, 835, 85, 85], b: 15 },
};
/** Ikonerne i arkets rækkefølge, 4 x 4. */
const IKONER = ['taske', 'bog', 'tandhjul', 'kort', 'slaa', 'lyt', 'skjold', 'venner', 'lygte', 'stoevler', 'noegle', 'rulle', 'hjerte', 'stjerne', 'film', 'laerer'];
const IKON = 20;

const mappe = process.argv[2];
if (!mappe) throw new Error('Brug: node scripts/menu-til-png.mjs <mappe>');
const ark = Object.fromEntries(['rammer', 'knapper', 'ikoner'].map((n) => [n, rensKant(PNG.sync.read(fs.readFileSync(path.join(mappe, `${n}.png`))))]));
fs.mkdirSync(UD, { recursive: true });
const gem = (navn, p) => fs.writeFileSync(`${UD}/${navn}.png`, PNG.sync.write(p));
/** Uden de to pixel, rensKant tog. */
const felt = ([x, y, b, h]) => ({ x: x + 3, y: y + 3, b: b - 6, h: h - 6 });

for (const [navn, r] of Object.entries(RAMMER)) {
  const B = Math.round(r.felt[2] / r.skala);
  const H = Math.round(r.felt[3] / r.skala);
  const hel = nedskaler(ark[r.ark], felt(r.felt), B, H, erBaggrund, r.moerk);
  const { hjoerne: c, kant: k } = r;
  const S = 2 * c + k;
  const ud = new PNG({ width: S, height: S });
  // Midtens farve: den, der fylder mest i den inderste del.
  const antal = new Map();
  for (let y = c; y < H - c; y++)
    for (let x = c; x < B - c; x++) {
      const f = hel.data.readUInt32BE((y * B + x) * 4);
      antal.set(f, (antal.get(f) ?? 0) + 1);
    }
  const midte = [...antal].sort((a, b) => b[1] - a[1])[0][0];
  // Alt hentes fra øverste venstre fjerdedel og spejles, så rammen er helt lige. ens: kanten er én og samme række hele vejen.
  const fra = (i, N) => {
    const v = Math.min(i, S - 1 - i);
    return v < c ? v : Math.floor(N / 2) - (r.ens ? 0 : Math.ceil(k / 2) - (v - c));
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const inde = x >= c && x < c + k && y >= c && y < c + k;
      ud.data.writeUInt32BE(inde ? midte : hel.data.readUInt32BE((fra(y, H) * B + fra(x, B)) * 4), (y * S + x) * 4);
    }
  glatMidte(ud, midte, r.glat ?? 0.004);
  gem(navn, ud);
  console.log(navn, `${S} x ${S}`, `hjørne ${c}`, '#' + (midte >>> 8).toString(16).padStart(6, '0'));
}
for (const [navn, t] of Object.entries(TING)) gem(navn, nedskaler(ark[t.ark], felt(t.felt), t.b, Math.round((t.b * t.felt[3]) / t.felt[2]), erBaggrund));

IKONER.forEach((navn, nr) => {
  // Tingens eget felt inden for sin fjerdedel, gjort kvadratisk, så alle ikoner har samme ramme.
  const p = ark.ikoner;
  const c = p.width / 4;
  const [cx, cy] = [(nr % 4) * c, Math.floor(nr / 4) * c];
  let [x0, y0, x1, y1] = [1e9, 1e9, -1, -1];
  for (let y = cy; y < cy + c; y++)
    for (let x = cx; x < cx + c; x++) {
      const i = (y * p.width + x) * 4;
      if (erBaggrund(p.data[i], p.data[i + 1], p.data[i + 2])) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  const s = Math.max(x1 - x0, y1 - y0) + 1;
  const [mx, my] = [Math.round((x0 + x1 + 1 - s) / 2), Math.round((y0 + y1 + 1 - s) / 2)];
  gem(`ikon-${navn}`, nedskaler(p, { x: mx, y: my, b: s, h: s }, IKON, IKON, erBaggrund));
});
