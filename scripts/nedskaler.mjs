// Skalerer et billede fra Gemini ned og farver det om til masterpaletten (8. december 2026).
// Bruges af portraet-til-palet.mjs og maleri-til-palet.mjs.
// Hver pixel i en blok farves om for sig, og den farve, der fylder mest, vinder. Mørke pixel (omrids, pupiller)
// tæller mere, så tynde streger ikke forsvinder. Farvetonen vægtes højere end lysheden, fordi paletten har få lyse,
// mættede farver: så bliver en lys grøn grøn og ikke brun.
import { PNG } from 'pngjs';
import { lab, toNaermeste } from './palet-farver.mjs';

const VAEGT_MOERK = 2.2;
const VAEGT_FARVE = 3;

/**
 * kilde: PNG fra pngjs. udsnit: {x, y, b, h} i kilden. B x H: størrelsen ud.
 * vaegtMoerk: hvor meget mørke pixel tæller (1 = som alle andre; malede steder bruger 1, så de ikke bliver prikkede).
 * erBaggrund(r, g, b): valgfri. Er mere end halvdelen af en blok baggrund, bliver pixlen gennemsigtig.
 */
export function nedskaler(kilde, udsnit, B, H, erBaggrund = null, vaegtMoerk = VAEGT_MOERK) {
  const cache = new Map();
  const ud = new PNG({ width: B, height: H });
  for (let y = 0; y < H; y++)
    for (let x = 0; x < B; x++) {
      const x0 = udsnit.x + Math.floor((x * udsnit.b) / B);
      const x1 = Math.max(x0 + 1, udsnit.x + Math.floor(((x + 1) * udsnit.b) / B));
      const y0 = udsnit.y + Math.floor((y * udsnit.h) / H);
      const y1 = Math.max(y0 + 1, udsnit.y + Math.floor(((y + 1) * udsnit.h) / H));
      const stemmer = new Map();
      let n = 0;
      let bag = 0;
      for (let sy = y0; sy < y1; sy++)
        for (let sx = x0; sx < x1; sx++) {
          const i = (sy * kilde.width + sx) * 4;
          const [pr, pg, pb] = [kilde.data[i], kilde.data[i + 1], kilde.data[i + 2]];
          if (erBaggrund?.(pr, pg, pb)) {
            bag++;
            continue;
          }
          const noegle = (pr >> 2) * 4096 + (pg >> 2) * 64 + (pb >> 2);
          let farve = cache.get(noegle);
          if (!farve) {
            farve = toNaermeste(lab(pr, pg, pb), VAEGT_FARVE)[0];
            cache.set(noegle, farve);
          }
          stemmer.set(farve, (stemmer.get(farve) ?? 0) + (farve.lab[0] < 0.36 ? vaegtMoerk : 1));
          n++;
        }
      const o = (y * B + x) * 4;
      if (n === 0 || bag > n) {
        ud.data[o + 3] = 0;
        continue;
      }
      const vinder = [...stemmer].sort((a, b) => b[1] - a[1])[0][0];
      [ud.data[o], ud.data[o + 1], ud.data[o + 2]] = vinder.rgb;
      ud.data[o + 3] = 255;
    }
  return ud;
}
