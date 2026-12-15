// Gør et gå-ark fra Gemini (9 celler á 16 x 24, kodet med kode.mjs-alfabetet) til en TypeScript-fil med tegnkort.
// Brug: node scripts/portraet-browser/figur-til-ts.mjs <navn> <KONST_NAVN> <celler.txt> <ud.ts>
// Rækkefølgen i arket: forfra (ned), fra siden (hoejre), bagfra (op), tre gå-billeder hver.
// Omridset gøres mørkt (#1b1b24), og øjnene får tegnet E, så spillet kan lukke dem (lukOejne).
import fs from 'node:fs';
import { FARVER, ALF } from './kode.mjs';

const [navn, konst, fil, ud] = process.argv.slice(2);
const s = fs.readFileSync(fil, 'utf8').trim().replace(/(.)~(\d+)~/g, (m, c, n) => c.repeat(+n));
if (s.length !== 9 * 384) throw new Error('længde ' + s.length);
const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lys = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const OMRIDS = '#1b1b24';
const celler = [...Array(9)].map((_, c) => [...Array(24)].map((_, y) => [...Array(16)].map((_, x) => { const ch = s[c * 384 + y * 16 + x]; return ch === '.' ? null : FARVER[ALF.indexOf(ch)]; })));
// Mørkt omrids: mørke pixel ud mod det gennemsigtige.
for (const g of celler) {
  const tom = (x, y) => y < 0 || y > 23 || x < 0 || x > 15 || !g[y][x];
  for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) if (g[y][x] && lys(g[y][x]) < 0.06 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => tom(x + dx, y + dy))) g[y][x] = OMRIDS;
}
// Huden: den hyppigste lyse farve midt i ansigtet forfra.
const tael = new Map();
for (let y = 7; y < 10; y++) for (let x = 5; x < 11; x++) { const f = celler[0][y][x]; if (f && f !== OMRIDS) tael.set(f, (tael.get(f) ?? 0) + 1); }
const hud = [...tael].sort((a, b) => b[1] - a[1])[0][0];
// Øjne: mørke pixel i ansigtet med hud lige over (forfra og fra siden).
const oejne = celler.map((g, c) => {
  const sae = new Set();
  if (c >= 6) return sae;
  for (let y = 4; y < 11; y++) for (let x = 1; x < 15; x++) {
    const f = g[y][x];
    if (!f || f === hud || lys(f) > 0.08) continue;
    if (g[y - 1][x] === hud && (g[y + 1][x] === hud || g[y][x - 1] === hud || g[y][x + 1] === hud) && g[y][x - 1] && g[y][x + 1]) sae.add(`${x},${y}`);
  }
  return sae;
});
// Tegn: E er øjne. Andre farver får tegn fra en liste uden E og W (dem bruger lukOejne).
const TEGN = 'ABCDFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz0123456789';
const palet = { E: null };
const tegnFor = new Map();
const tegn = (f) => { if (!tegnFor.has(f)) { const t = TEGN[tegnFor.size]; tegnFor.set(f, t); palet[t] = f; } return tegnFor.get(f); };
const rammer = celler.map((g, c) => g.map((r, y) => r.map((f, x) => { if (!f) return '.'; if (oejne[c].has(`${x},${y}`)) { palet.E = f; return 'E'; } return tegn(f); }).join('')));
if (!palet.E) delete palet.E;
const ark = (i) => `    [\n${rammer[i].map((r) => `      '${r}',`).join('\n')}\n    ]`;
const linjer = [
  `import type { Spillerfigur } from '../spillerfigurer';`,
  ``,
  `/** Spillerfigur fra Gemini (${navn}), lavet med scripts/portraet-browser/figur-til-ts.mjs. Rækkerne er forfra, fra siden og bagfra. */`,
  `export const ${konst}: Spillerfigur = {`,
  `  navn: '${navn}',`,
  `  palet: { ${Object.entries(palet).map(([k, v]) => `${k}: '${v}'`).join(', ')} },`,
  ...['ned', 'hoejre', 'op'].map((r, ri) => `  ${r}: [\n${[0, 1, 2].map((f) => ark(ri * 3 + f)).join(',\n')},\n  ],`),
  `};`,
  ``,
];
fs.writeFileSync(ud, linjer.join('\n'));
console.log(navn, 'farver', tegnFor.size, 'øjne', oejne.slice(0, 6).map((o) => o.size).join('/'));
