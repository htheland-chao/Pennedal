import { readFileSync, readdirSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { SKAAR_MINDE } from '../../../content/minder';
import { iPaletten } from '../palet';
import { MINDE_LIV, tegnLiv } from './liv';

const MAPPE = 'public/minder/liv';

describe('levende hukommelsesskår', () => {
  it('alle 10 skår har et levende minde', () => {
    expect(Object.keys(MINDE_LIV).sort()).toEqual(Object.values(SKAAR_MINDE).sort());
  });
  it('filerne passer med lagene', () => {
    const ventet = Object.entries(MINDE_LIV).flatMap(([id, l]) => l.lag.map((n) => `${id}-${n}.png`));
    expect(readdirSync(MAPPE).sort()).toEqual([...ventet, 'skaar.png'].sort());
  });
  for (const fil of readdirSync(MAPPE))
    it(`${fil}: rigtig størrelse og kun masterpaletten`, () => {
      const png = PNG.sync.read(readFileSync(`${MAPPE}/${fil}`));
      expect([png.width, png.height]).toEqual(fil === 'skaar.png' ? [128, 32] : [320, 180]);
      const fremmede = new Set<string>();
      let synlige = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        if (png.data[i + 3] === 0) continue;
        synlige++;
        expect(png.data[i + 3]).toBe(255);
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede.add(hex);
      }
      expect([...fremmede]).toEqual([]);
      expect(synlige).toBeGreaterThan(50);
    });
  for (const [id, liv] of Object.entries(MINDE_LIV))
    it(`${id}: lagene flyttes kun i hele pixel og er aldrig ugyldige`, () => {
      const steder: number[] = [];
      const g = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
        get: (o, navn) => (navn === 'globalAlpha' ? o.globalAlpha : navn === 'drawImage' ? (b: unknown, x: number, y: number) => { expect(b).toBeTruthy(); steder.push(x, y); } : () => undefined),
        set: (o, navn, v) => {
          if (navn === 'globalAlpha') expect(v >= 0 && v <= 1, `${id} alfa ${v}`).toBe(true);
          o[navn as string] = v;
          return true;
        },
      });
      const lag = Object.fromEntries([...liv.lag, 'fast'].map((n) => [n, {}]));
      for (let t = 0; t < liv.laengde * 2; t += 0.05) tegnLiv(g as never, liv, lag as never, t);
      expect(steder.length).toBeGreaterThan(0);
      expect(steder.every(Number.isInteger)).toBe(true);
    });
});
