// Klipper de levende lag ud af hukommelsesskårenes billeder (16. december 2026).
// Brug: node scripts/minde-lag.mjs <mappe med de rettede billeder fra Gemini, gjort klar med billede-til-palet.mjs>
//       node scripts/minde-lag.mjs --skaar <arket med det snurrende papirskår, PNG på magenta>
// Det faste billede (public/minder/<id>.png) sammenlignes med Geminis rettelse (samme billede uden fx hånden).
// Forskellen er laget. Resultat i public/minder/liv/: <id>-bund.png (uden laget) og <id>-<lag>.png (kun laget, resten gennemsigtigt).
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { del, gem, kopier, laes } from './lag-klip.mjs';
import { PALET, lab, toNaermeste } from './palet-farver.mjs';

const UD = 'public/minder/liv';
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Omrids tegnet i hånden (x, y i billedet), hvor forskellen alene tager for meget med i kanten. */
const OMRIDS = {
  viskelaeder: [[219, 83], [221, 80], [228, 77], [238, 75], [246, 74], [250, 75], [256, 80], [262, 84], [271, 88], [276, 90], [280, 99], [285, 113], [289, 122], [295, 121], [300, 124], [304, 131], [312, 140], [320, 142], [320, 180], [273, 180], [273, 170], [268, 165], [262, 155], [261, 148], [265, 142], [255, 139], [245, 131], [235, 120], [224, 108], [218, 100], [210, 99], [206, 95], [206, 90], [209, 86], [214, 84]],
  blyant: [[206, 142], [210, 137], [216, 130], [223, 125], [218, 121], [221, 117], [227, 110], [232, 102], [237, 97], [244, 97], [256, 100], [263, 95], [279, 85], [286, 78], [291, 77], [296, 81], [295, 86], [288, 92], [281, 95], [271, 103], [281, 124], [288, 134], [294, 132], [299, 134], [308, 143], [316, 143], [320, 146], [320, 180], [282, 180], [282, 177], [270, 167], [269, 160], [262, 158], [252, 150], [248, 146], [246, 150], [241, 151], [235, 148], [228, 144], [226, 137], [220, 138], [208, 143]],
  bibliotek: [[130, 34], [139, 31], [160, 26], [182, 20], [192, 38], [198, 42], [210, 43], [221, 47], [231, 56], [245, 65], [255, 66], [266, 69], [275, 68], [288, 76], [300, 76], [313, 80], [320, 80], [320, 137], [308, 131], [290, 121], [278, 116], [262, 109], [257, 102], [245, 100], [240, 97], [239, 89], [228, 89], [218, 84], [216, 88], [190, 96], [165, 101], [161, 97], [150, 78], [140, 57], [131, 42]],
  kasse: [[76, 98], [80, 96], [95, 91], [99, 91], [119, 103], [118, 107], [98, 116], [95, 115], [90, 112], [82, 106], [77, 102]],
  vej: [[194, 116], [195, 112], [199, 104], [202, 101], [205, 100], [210, 101], [212, 104], [212, 116]],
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

function klipLag(mappe) {
  for (const [id, lag] of Object.entries(LAG)) {
    const { bund, dele } = del(laes(`public/minder/${id}.png`), laes(path.join(mappe, `${id}.png`)), lag, HEL_BUND.includes(id));
    gem(`${UD}/${id}-bund.png`, bund);
    for (const [navn, png] of Object.entries(dele)) gem(`${UD}/${id}-${navn}.png`, png);
    console.log(id, Object.keys(dele).join(', '));
  }
  for (const [id, felter] of Object.entries(SKIFT)) {
    const foer = laes(`public/minder/${id}.png`);
    const efter = laes(path.join(mappe, `${id}.png`));
    for (const felt of felter) kopier(efter, foer, felt);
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
