// Gør svaret fra P.laesS i Gemini-fanen til PNG-filer i masterpaletten.
// Brug: node svar-til-png.mjs <svar.txt> <mappe>. Hver linje i svaret: <navn> <S>:<kort tekst> (S er billedets bredde og højde).
// Et svar over cirka 100.000 tegn (fyld efter med ord) gemmes selv som en fil hos Claude, så teksten ikke skal skrives af.
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { ALF, FARVER } from './kode.mjs';

const [fil, mappe] = process.argv.slice(2);
let tekst = fs.readFileSync(fil, 'utf8');
if (tekst.trimStart().startsWith('[')) tekst = JSON.parse(tekst).map((d) => d.text ?? '').join('\n');
// Svaret er en JSON-tekst på én linje. Linjerne efter den er oplysninger om fanen.
if (tekst.startsWith('"')) tekst = JSON.parse(tekst.split('\n')[0]);
fs.mkdirSync(mappe, { recursive: true });
for (const linje of tekst.split('\n')) {
  const m = linje.match(/^([a-z0-9-]+) (\d+):(\S+)$/);
  if (!m) continue;
  const S = Number(m[2]);
  const s = m[3].replace(/(.)~(\d+)~/g, (_, c, n) => c.repeat(Number(n)));
  if (s.length !== S * S) throw new Error(`${m[1]}: længde ${s.length}, ikke ${S * S}`);
  const p = new PNG({ width: S, height: S });
  [...s].forEach((c, i) => {
    if (c === '.') return;
    const n = parseInt(FARVER[ALF.indexOf(c)].slice(1), 16);
    p.data.set([(n >> 16) & 255, (n >> 8) & 255, n & 255, 255], i * 4);
  });
  fs.writeFileSync(`${mappe}/${m[1]}-${S}.png`, PNG.sync.write(p));
  console.log(m[1], S);
}
