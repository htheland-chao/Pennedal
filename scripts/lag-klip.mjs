// Fælles klip til scripts/minde-lag.mjs og scripts/intro-lag.mjs: finder forskellen mellem et fast billede og Geminis
// rettelse af det (fx uden hånden) og deler det i en bund og gennemsigtige lag.
import fs from 'node:fs';
import { PNG } from 'pngjs';

export const B = 320;
export const H = 180;
export const laes = (sti) => PNG.sync.read(fs.readFileSync(sti));
export const gem = (sti, png) => fs.writeFileSync(sti, PNG.sync.write(png));

const indeni = (px, py, poly) => {
  let ja = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ja = !ja;
  }
  return ja;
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

/** Kopierer et felt (x0, y0, x1, y1) fra et billede til et andet. */
export function kopier(fra, til, [x0, y0, x1, y1]) {
  for (let y = y0; y < y1; y++) fra.data.copy(til.data, (y * B + x0) * 4, (y * B + x0) * 4, (y * B + x1) * 4);
}

/** Deler billedet i bund og lag. `helBund`: hele rettelsen er bund. */
export function del(foer, efter, lag, helBund = false) {
  const bund = new PNG({ width: B, height: H });
  (helBund ? efter : foer).data.copy(bund.data);
  const taget = new Uint8Array(B * H);
  const dele = {};
  const sum = (i) => foer.data[i * 4] + foer.data[i * 4 + 1] + foer.data[i * 4 + 2];
  for (const l of lag) {
    const forskel = maske(foer, efter, l);
    const m = forskel.map((v, i) => {
      if (taget[i]) return 0;
      if (l.omrids) return indeni((i % B) + 0.5, Math.floor(i / B) + 0.5, l.omrids) ? 1 : 0;
      return v && (!l.moerkt || sum(i) < l.moerkt) ? 1 : 0;
    });
    const ud = new PNG({ width: B, height: H });
    for (let p = 0; p < m.length; p++) {
      if (!m[p]) continue;
      taget[p] = 1;
      foer.data.copy(ud.data, p * 4, p * 4, p * 4 + 4);
    }
    // Bunden får rettelsen under laget og 2 pixel udenom, så en skygge eller kant ikke bliver hængende.
    for (let p = 0; p < m.length; p++) {
      if (!m[p] && !forskel[p]) continue;
      const x = p % B;
      const y = (p - x) / B;
      for (let ny = Math.max(0, y - 2); ny <= Math.min(H - 1, y + 2); ny++) kopier(efter, bund, [Math.max(0, x - 2), ny, Math.min(B, x + 3), ny + 1]);
    }
    dele[l.navn] = ud;
  }
  return { bund, dele };
}
