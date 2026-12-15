// Laver en kampfigur (højst 64 x 64 i masterpaletten) om til et tegnkort, så kampens bevægelser (kampliv.ts) virker på den.
// Den tomme kant skæres væk, så figuren står med fødderne på jorden.
// Spilleren: node kamp-til-ts.mjs <navn> [<navn> ...]   public/spillere/<navn>-kamp.png -> src/game/pixel/spillerkamp/<navn>.ts
// Holdet og væsnerne: node kamp-til-ts.mjs --figurer <navn> [...]   public/kampfigurer/<navn>.png -> src/game/pixel/kampfigurer/<navn>.ts
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { PALET } from '../palet-farver.mjs';

const ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/!?$%&*';
const FARVER = [...PALET];
if (!FARVER.includes('#2a2f48')) FARVER.push('#2a2f48');
const hex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
const kamel = (navn) => navn.replace(/-(.)/g, (_, c) => c.toUpperCase());

const navne = process.argv.slice(2).filter((a) => a !== '--figurer');
const figurer = process.argv.includes('--figurer');
const ind = (navn) => (figurer ? `public/kampfigurer/${navn}.png` : `public/spillere/${navn}-kamp.png`);
const ud = figurer ? 'src/game/pixel/kampfigurer' : 'src/game/pixel/spillerkamp';

for (const navn of navne) {
  const p = PNG.sync.read(fs.readFileSync(ind(navn)));
  const g = [];
  for (let y = 0; y < p.height; y++) {
    let r = '';
    for (let x = 0; x < p.width; x++) {
      const i = (y * p.width + x) * 4;
      if (p.data[i + 3] < 128) {
        r += '.';
        continue;
      }
      const k = FARVER.indexOf(hex(p.data[i], p.data[i + 1], p.data[i + 2]));
      if (k < 0) throw new Error(`${navn}: farve uden for paletten ${hex(p.data[i], p.data[i + 1], p.data[i + 2])}`);
      r += ALF[k];
    }
    g.push(r);
  }
  const fyldt = (r) => /[^.]/.test(r);
  const y0 = g.findIndex(fyldt);
  const y1 = g.findLastIndex(fyldt);
  let x0 = p.width;
  let x1 = 0;
  for (const r of g.slice(y0, y1 + 1)) {
    const a = r.search(/[^.]/);
    if (a < 0) continue;
    x0 = Math.min(x0, a);
    x1 = Math.max(x1, r.length - 1 - [...r].reverse().join('').search(/[^.]/));
  }
  const raekker = g.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1));
  const brugt = [...new Set(raekker.join('').replace(/\./g, ''))].sort();
  const palet = brugt.map((c) => `${JSON.stringify(c)}: '${FARVER[ALF.indexOf(c)]}'`).join(', ');
  const ts = `// Genereret af scripts/portraet-browser/kamp-til-ts.mjs fra ${ind(navn)} (Gemini-appen). Ret ikke i hånden.
import type { Tegnkort } from '../sprites';

export const KAMP_${navn.toUpperCase().replace(/-/g, "_")}: Tegnkort = {
  raekker: [
${raekker.map((r) => `    '${r}',`).join('\n')}
  ],
  palet: { ${palet} },
};
`;
  fs.mkdirSync(ud, { recursive: true });
  fs.writeFileSync(`${ud}/${kamel(navn)}.ts`, ts);
  console.log(navn, `${x1 - x0 + 1} x ${y1 - y0 + 1}`);
}
