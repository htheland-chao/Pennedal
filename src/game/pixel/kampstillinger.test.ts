import { readFileSync, readdirSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { ALLE_STILLING_FILER, hvile, STILLING_B, STILLING_H, stillingFil, STILLINGER, stillingSti } from './kampstillinger';
import { iPaletten } from './palet';
import { SPILLER_KAMP } from './spillerkamp';

const MAPPE = 'public/kampfigurer/stillinger';

describe('kampfigurernes stillinger', () => {
  it('alle figurer har alle fire stillinger', () => {
    const ventet = ALLE_STILLING_FILER.flatMap((f) => STILLINGER.map((s) => stillingSti(f, s).split('/').at(-1)));
    expect(readdirSync(MAPPE).sort()).toEqual(ventet.sort());
    expect(new Set(SPILLER_KAMP.map((_, i) => stillingFil('avatar', i))).size).toBe(SPILLER_KAMP.length);
  });
  for (const fil of readdirSync(MAPPE))
    it(`${fil}: 96 x 80, masterpaletten, og figuren er ikke skåret over`, () => {
      const p = PNG.sync.read(readFileSync(`${MAPPE}/${fil}`));
      expect([p.width, p.height]).toEqual([STILLING_B, STILLING_H]);
      const fremmede = new Set<string>();
      let antal = 0;
      let kant = 0;
      for (let i = 0; i < p.data.length; i += 4) {
        if (!p.data[i + 3]) continue;
        antal++;
        const x = (i / 4) % p.width;
        if (x === 0 || x === p.width - 1 || i / 4 < p.width) kant++;
        const hex = '#' + [0, 1, 2].map((k) => p.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede.add(hex);
      }
      expect([...fremmede]).toEqual([]);
      expect(antal).toBeGreaterThan(500);
      expect(kant).toBe(0);
    });
  it('hvilen bruger kun billeder, der findes', () => {
    for (const id of ['avatar', 'vims', 'fugl', 'halvsaetning', 'tomordet'] as const)
      for (const b of hvile(id, 4, 200).billeder) expect(typeof b === 'number' ? b < 4 : STILLINGER.includes(b)).toBe(true);
  });
});
