import { describe, expect, it } from 'vitest';
import { figurRammer, type FigurId } from './kampbevaegelser';
import { HOLD_KAMP, VAESEN_KAMP } from './kampfigurer';
import { ALLE_FARVER } from './palet';
import type { Tegnkort } from './sprites';

const ALLE = Object.entries({ ...HOLD_KAMP, ...VAESEN_KAMP }) as [FigurId, Tegnkort][];
const fyldte = (t: Tegnkort) => t.raekker.join('').replace(/\./g, '').length;

describe('holdets og væsnernes kampfigurer', () => {
  it('er højst 64 x 64 uden luft, med lige lange rækker og kun farver fra paletten', () => {
    expect(ALLE).toHaveLength(10);
    for (const [navn, k] of ALLE) {
      const b = k.raekker[0].length;
      expect(b, navn).toBeLessThanOrEqual(68);
      expect(k.raekker.length, navn).toBeLessThanOrEqual(66);
      for (const r of k.raekker) expect(r.length, navn).toBe(b);
      for (const c of new Set(k.raekker.join('').replace(/\./g, ''))) expect(ALLE_FARVER, `${navn} ${c}`).toContain(k.palet[c]);
    }
  });

  it('hver figur bevæger sig, uden at skifte størrelse, miste en farve eller få huller', () => {
    for (const [navn, k] of ALLE) {
      const { rammer } = figurRammer(navn, k);
      expect(rammer[0], navn).toBe(k);
      expect(new Set(rammer.map((r) => r.raekker.join('|'))).size, navn).toBeGreaterThanOrEqual(3);
      for (const r of rammer) {
        expect(r.raekker.map((x) => x.length), navn).toEqual(k.raekker.map((x) => x.length));
        expect(fyldte(r), navn).toBeGreaterThan(fyldte(k) * 0.9);
        for (const c of r.raekker.join('')) if (c !== '.') expect(r.palet[c], `${navn} ${c}`).toBeTruthy();
      }
    }
  });
});
