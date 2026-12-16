// Klipper de levende lag til startmenuen og introen (16. december 2026).
// Brug: node scripts/intro-lag.mjs <mappe med Geminis rettelser, gjort klar med billede-til-palet.mjs>
// Filer i mappen: titel (uden skyggen og blyanten), aaben (uden ark på bordet), halv (skuffen halvt åben), sluk (byen uden lys),
// skitse (landet som blyantstegning), kaelderaaben (skuffen på klem), kaelderpaere (som kaelderaaben, men uden pære).
// Resultat i public/intro/liv/.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { B, H, del, gem, kopier, laes } from './lag-klip.mjs';

const UD = 'public/intro/liv';
const mappe = process.argv[2];
if (!mappe) throw new Error('Brug: node scripts/intro-lag.mjs <mappe>');
fs.mkdirSync(UD, { recursive: true });
const ret = (navn) => laes(path.join(mappe, `${navn}.png`));
const gemDele = (id, dele) => {
  for (const [navn, png] of Object.entries(dele)) gem(`${UD}/${id}-${navn}.png`, png);
};
const tom = () => new PNG({ width: B, height: H });

// Startmenuen. Omridsene er tegnet i hånden (x, y i billedet).
const SKYGGE = [[49, 120], [50, 116], [52, 111], [56, 108], [60, 107], [70, 107], [75, 110], [78, 115], [80, 119], [81, 124], [81.5, 131], [84, 135], [85, 138], [84, 141], [82, 142], [79, 141], [76, 142], [72, 145], [68, 145], [66, 142], [63, 143], [61, 145], [57, 145], [54, 142], [50, 141.5], [46, 140], [45, 137], [47, 134], [49, 129]];
const titel = del(laes('public/titel.png'), ret('titel'), [
  { navn: 'skygge', felt: [42, 104, 88, 148], graense: 45, omrids: SKYGGE },
  { navn: 'blyant', felt: [84, 146, 128, 170], graense: 45, omrids: [[87, 165], [91, 161], [100, 157], [112, 151], [118, 149], [122, 148], [125, 151], [124, 154], [118, 157], [106, 162], [95, 166], [88, 166]] },
]);
gem(`${UD}/titel-bund.png`, titel.bund);
gemDele('titel', titel.dele);

// Værelset: bordet er tomt i alle tre billeder af skuffen, og arkene er lag.
const SKUFFE = [113, 108, 202, 142];
const rum = del(laes('public/intro/vaerelse-aaben.png'), ret('aaben'), [
  { navn: 'ark1', felt: [98, 88, 123, 102], graense: 50, omrids: [[99, 97.5], [109, 90], [122, 92], [114.5, 100]] },
  { navn: 'ark2', felt: [123, 88, 157, 108], graense: 50, omrids: [[123, 96.5], [127, 94], [136, 93], [150, 92.5], [156, 102], [143, 106], [133, 106]] },
  { navn: 'ark3', felt: [161, 88, 190, 108], graense: 50, omrids: [[163.5, 95], [171, 94], [181, 93.5], [189, 103], [187, 104], [170, 106]] },
]);
gemDele('rum', rum.dele);
gem(`${UD}/rum-aaben.png`, rum.bund);
for (const [navn, kilde] of [['halv', ret('halv')], ['lukket', laes('public/intro/vaerelse-lukket.png')]]) {
  const ud = tom();
  rum.bund.data.copy(ud.data);
  kopier(kilde, ud, SKUFFE);
  gem(`${UD}/rum-${navn}.png`, ud);
}

// Landet
for (const navn of ['sluk', 'skitse']) fs.copyFileSync(path.join(mappe, `${navn}.png`), `${UD}/land-${navn}.png`);

// Kælderen
const kaelder = laes('public/intro/kaelder.png');
const PAERE = [[70, 12], [72, 12], [72, 50], [74, 51], [74, 56], [77, 60], [77, 66], [74, 70], [68, 70], [65, 66], [65, 60], [68, 56], [68, 51], [70, 50]];
const uden = ret('kaelderpaere');
const { bund, dele } = del(kaelder, uden, [{ navn: 'paere', felt: [60, 12, 82, 72], graense: 40, omrids: PAERE }]);
kopier(uden, bund, [48, 12, 96, 96]);
gem(`${UD}/kaelder-bund.png`, bund);
gemDele('kaelder', dele);
const skuffe = tom();
kopier(ret('kaelderaaben'), skuffe, [108, 102, 148, 164]);
gem(`${UD}/kaelder-skuffe.png`, skuffe);
console.log(fs.readdirSync(UD).join(' '));
