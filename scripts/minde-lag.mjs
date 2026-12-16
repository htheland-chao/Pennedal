// Klipper de levende lag ud af hukommelsesskårenes billeder (16. december 2026).
// Brug: node scripts/minde-lag.mjs <mappe med de rettede billeder fra Gemini, gjort klar med billede-til-palet.mjs>
//       node scripts/minde-lag.mjs --skaar <arket med det snurrende papirskår, PNG på magenta>
// Det faste billede (public/minder/<id>.png) sammenlignes med Geminis rettelse (samme billede uden fx hånden).
// Forskellen er laget. Resultat i public/minder/liv/: <id>-bund.png (uden laget) og <id>-<lag>.png (kun laget, resten gennemsigtigt).
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { PALET, lab, toNaermeste } from './palet-farver.mjs';

const B = 320;
const H = 180;
const UD = 'public/minder/liv';
const laes = (sti) => PNG.sync.read(fs.readFileSync(sti));
const gem = (sti, png) => fs.writeFileSync(sti, PNG.sync.write(png));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Omrids tegnet i hånden (x, y i billedet), hvor forskellen alene tager for meget med i kanten. */
const OMRIDS = {
  viskelaeder: [[219, 83], [221, 80], [228, 77], [238, 75], [246, 74], [250, 75], [256, 80], [262, 84], [271, 88], [276, 90], [280, 99], [285, 113], [289, 122], [295, 121], [300, 124], [304, 131], [312, 140], [320, 142], [320, 180], [273, 180], [273, 170], [268, 165], [262, 155], [261, 148], [265, 142], [255, 139], [245, 131], [235, 120], [224, 108], [218, 100], [210, 99], [206, 95], [206, 90], [209, 86], [214, 84]],
  blyant: [[206, 142], [210, 137], [216, 130], [223, 125], [218, 121], [221, 117], [227, 110], [232, 102], [237, 97], [244, 97], [256, 100], [263, 95], [279, 85], [286, 78], [291, 77], [296, 81], [295, 86], [288, 92], [281, 95], [271, 103], [281, 124], [288, 134], [294, 132], [299, 134], [308, 143], [316, 143], [320, 146], [320, 180], [282, 180], [282, 177], [270, 167], [269, 160], [262, 158], [252, 150], [248, 146], [246, 150], [241, 151], [235, 148], [228, 144], [226, 137], [220, 138], [208, 143]],
  bibliotek: [[130, 34], [139, 31], [160, 26], [182, 20], [192, 38], [198, 42], [210, 43], [221, 47], [231, 56], [245, 65], [255, 66], [266, 69], [275, 68], [288, 76], [300, 76], [313, 80], [320, 80], [320, 137], [308, 131], [290, 121], [278, 116], [262, 109], [257, 102], [245, 100], [240, 97], [239, 89], [228, 89], [218, 84], [216, 88], [190, 96], [165, 101], [161, 97], [150, 78], [140, 57], [131, 42]],
  kasse: [[76, 98], [80, 96], [95, 91], [99, 91], [119, 103], [118, 107], [98, 116], [95, 115], [90, 112], [82, 106], [77, 102]],
  vej: [[194, 116], [195, 112], [199, 104], [202, 101], [205, 100], [210, 101], [212, 104], [212, 116]],
};
const indeni = (px, py, poly) => {
  let ja = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ja = !ja;
  }
  return ja;
};

/** Lag pr. billede: navn, felt (x0, y0, x1, y1) og hvor stor forskellen skal være. `fra`: 'foer' er det faste billede, 'efter' rettelsen. */
const LAG = {
  skaar3a: [{ navn: 'haand', felt: [196, 66, 320, 180], graense: 60, omrids: OMRIDS.viskelaeder }],
  skaar4a: [{ navn: 'skygge', felt: [226, 72, 250, 98], graense: 40, huller: false }],
  skaar4b: [
    { navn: 'nogen', felt: [78, 28, 114, 128], graense: 50, moerkt: 170 },
    { navn: 'gulvskygge', felt: [80, 128, 170, 176], graense: 50, huller: false },
  ],
  skaar5a: [
    { navn: 'stjerne', felt: [194, 137, 206, 150], graense: 30, huller: false, farver: ['#f0c45a', '#d9b56f', '#e5c03a', '#e0c995', '#ffe9a8', '#c4ab7c'] },
    { navn: 'haand', felt: [200, 74, 320, 180], graense: 60, omrids: OMRIDS.blyant },
  ],
  skaar6a: [
    { navn: 'ben', felt: [140, 112, 196, 156], graense: 60 },
    { navn: 'oejne', felt: [138, 70, 180, 98], graense: 60 },
  ],
  skaar6b: [{ navn: 'haefte', felt: [64, 86, 122, 122], graense: 45, omrids: OMRIDS.kasse }],
  skaar7a: [{ navn: 'haand', felt: [126, 16, 320, 140], graense: 45, omrids: OMRIDS.bibliotek }],
  skaar7b: [{ navn: 'skygge', felt: [188, 92, 218, 130], graense: 30, omrids: OMRIDS.vej }],
};
/** Billeder, hvor hele rettelsen er bund, fordi papirets farver ellers giver svage aftryk. */
const HEL_BUND = ['skaar6a'];
/** Billeder, hvor hele øjeblikket skifter: rettelsen lægges ind i felterne. */
const SKIFT = {
  skaar3b: [[170, 50, 290, 172]],
  skaar5b: [[0, 60, 320, 180]],
};

function maske(foer, efter, { felt: [x0, y0, x1, y1], graense, huller = true, farver }) {
  const m = new Uint8Array(B * H);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * B + x) * 4;
      const d = Math.abs(foer.data[i] - efter.data[i]) + Math.abs(foer.data[i + 1] - efter.data[i + 1]) + Math.abs(foer.data[i + 2] - efter.data[i + 2]);
      const hex = '#' + [0, 1, 2].map((k) => foer.data[i + k].toString(16).padStart(2, '0')).join('');
      if (d > graense && (!farver || farver.includes(hex))) m[y * B + x] = 1;
    }
  if (!huller) return m;
  // Luk små revner (udvid 2, træk 2 ind), behold det største stykke og fyld huller.
  const rund = (kilde, vaerdi) => {
    const ud = kilde.slice();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < B; x++)
        if (kilde[y * B + x] !== vaerdi)
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < B && ny < H && kilde[ny * B + nx] === vaerdi) ud[y * B + x] = vaerdi;
          }
    return ud;
  };
  let l = rund(rund(rund(rund(m, 1), 1), 0), 0);
  for (let i = 0; i < l.length; i++) l[i] = l[i] || m[i];
  const stykker = (kilde, vaerdi) => {
    const nr = new Int32Array(B * H).fill(-1);
    const ud = [];
    for (let s = 0; s < nr.length; s++) {
      if (nr[s] >= 0 || kilde[s] !== vaerdi) continue;
      const kant = { antal: 0, roerer: false, nr: ud.length };
      const stak = [s];
      nr[s] = ud.length;
      while (stak.length) {
        const p = stak.pop();
        const x = p % B;
        const y = (p - x) / B;
        kant.antal++;
        if (x === 0 || y === 0 || x === B - 1 || y === H - 1) kant.roerer = true;
        for (const [q, ok] of [[p + 1, x < B - 1], [p - 1, x > 0], [p + B, y < H - 1], [p - B, y > 0]])
          if (ok && nr[q] < 0 && kilde[q] === vaerdi) {
            nr[q] = ud.length;
            stak.push(q);
          }
      }
      ud.push(kant);
    }
    return { nr, ud };
  };
  const dele = stykker(l, 1);
  const stoerst = Math.max(0, ...dele.ud.map((d) => d.antal));
  l = l.map((_, i) => (dele.nr[i] >= 0 && dele.ud[dele.nr[i]].antal > Math.max(12, stoerst * 0.2) ? 1 : 0));
  const hul = stykker(l, 0);
  return l.map((v, i) => (v || (hul.nr[i] >= 0 && !hul.ud[hul.nr[i]].roerer && hul.ud[hul.nr[i]].antal < 1500) ? 1 : 0));
}

function klipLag(mappe) {
  for (const [id, lag] of Object.entries(LAG)) {
    const foer = laes(`public/minder/${id}.png`);
    const efter = laes(path.join(mappe, `${id}.png`));
    const bund = new PNG({ width: B, height: H });
    (HEL_BUND.includes(id) ? efter : foer).data.copy(bund.data);
    const taget = new Uint8Array(B * H);
    for (const l of lag) {
      const forskel = maske(foer, efter, l);
      const sum = (i) => foer.data[i * 4] + foer.data[i * 4 + 1] + foer.data[i * 4 + 2];
      const m = forskel.map((v, i) => {
        if (taget[i]) return 0;
        if (l.omrids) return indeni((i % B) + 0.5, Math.floor(i / B) + 0.5, l.omrids) ? 1 : 0;
        return v && (!l.moerkt || sum(i) < l.moerkt) ? 1 : 0;
      });
      const ud = new PNG({ width: B, height: H });
      let antal = 0;
      for (let p = 0; p < m.length; p++) {
        if (!m[p]) continue;
        taget[p] = 1;
        antal++;
        foer.data.copy(ud.data, p * 4, p * 4, p * 4 + 4);
      }
      // Bunden får rettelsen under laget og 2 pixel udenom, så en skygge eller kant ikke bliver hængende.
      for (let p = 0; p < m.length; p++) {
        if (!m[p] && !forskel[p]) continue;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const x = (p % B) + dx;
            const y = Math.floor(p / B) + dy;
            if (x >= 0 && y >= 0 && x < B && y < H) efter.data.copy(bund.data, (y * B + x) * 4, (y * B + x) * 4, (y * B + x) * 4 + 4);
          }
      }
      gem(`${UD}/${id}-${l.navn}.png`, ud);
      console.log(id, l.navn, antal, 'pixel');
    }
    gem(`${UD}/${id}-bund.png`, bund);
  }
  for (const [id, felter] of Object.entries(SKIFT)) {
    const foer = laes(`public/minder/${id}.png`);
    const efter = laes(path.join(mappe, `${id}.png`));
    for (const [x0, y0, x1, y1] of felter)
      for (let y = y0; y < y1; y++) efter.data.copy(foer.data, (y * B + x0) * 4, (y * B + x0) * 4, (y * B + x1) * 4);
    gem(`${UD}/${id}-skift.png`, foer);
    console.log(id, 'skift');
  }
}

/** Det snurrende skår: 4 billeder på 32 x 32 i én række. Geminis felter er 10,5 pixel, så midten af hvert felt læses. */
function klipSkaar(sti) {
  const k = laes(sti);
  const felt = k.width / 128;
  const ud = new PNG({ width: 128, height: 32 });
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 128; x++) {
      const i = (Math.floor((y + 20.5) * felt) * k.width + Math.floor((x + 0.5) * felt)) * 4;
      const [r, g, b] = [k.data[i], k.data[i + 1], k.data[i + 2]];
      if (r > 150 && b > 150 && g < 130) continue;
      const n = toNaermeste(lab(r, g, b), 3)[0];
      const farve = n.rgb ?? rgb(n.hex ?? PALET[n.nr]);
      ud.data.set([...farve, 255], (y * 128 + x) * 4);
    }
  gem(`${UD}/skaar.png`, ud);
}

const [a, b] = process.argv.slice(2);
if (!a) throw new Error('Brug: node scripts/minde-lag.mjs <mappe> | --skaar <ark.png>');
fs.mkdirSync(UD, { recursive: true });
if (a === '--skaar') klipSkaar(b);
else klipLag(a);
