import { readFileSync, readdirSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { INTRO_LAG, TITEL_LAG, tegnKaelder, tegnLand, tegnRum, tegnTitel } from './introliv';
import { iPaletten } from './palet';

const MAPPE = 'public/intro/liv';

describe('levende startmenu og intro', () => {
  it('filerne passer med lagene', () => {
    const navne = [TITEL_LAG, ...INTRO_LAG].flatMap((l) => Object.values(l)).filter((s) => s.includes('/liv/'));
    expect(readdirSync(MAPPE).sort()).toEqual(navne.map((s) => s.split('/').at(-1)).sort());
  });
  for (const fil of readdirSync(MAPPE))
    it(`${fil}: 320 x 180 og kun masterpaletten`, () => {
      const png = PNG.sync.read(readFileSync(`${MAPPE}/${fil}`));
      expect([png.width, png.height]).toEqual([320, 180]);
      const fremmede = new Set<string>();
      for (let i = 0; i < png.data.length; i += 4) {
        if (png.data[i + 3] === 0) continue;
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede.add(hex);
      }
      expect([...fremmede]).toEqual([]);
    });
  it('hvert lag, scenerne tegner, findes, og alt flyttes i hele pixel', () => {
    const g = new Proxy({} as Record<string, unknown>, {
      get: (_o, navn) =>
        navn === 'drawImage'
          ? (b: unknown, ...tal: number[]) => {
              expect(b).toBeTruthy();
              expect(tal.every(Number.isInteger)).toBe(true);
            }
          : () => undefined,
      set: () => true,
    }) as unknown as CanvasRenderingContext2D;
    const falske = (l: object) => Object.fromEntries(Object.keys(l).map((n) => [n, {}])) as never;
    const [rum, land, kaelder] = INTRO_LAG;
    for (let t = 0; t < 24; t += 0.25) {
      tegnTitel(g, falske(TITEL_LAG), t);
      for (const f of ['regn', 'skuffe']) tegnRum(g, falske(rum), t, f);
      for (const f of ['land', 'moerke', 'titel']) tegnLand(g, falske(land), t, f);
      for (const f of ['kaelder', 'opgave', 'opgave2']) tegnKaelder(g, falske(kaelder), t, f);
    }
  });
});
