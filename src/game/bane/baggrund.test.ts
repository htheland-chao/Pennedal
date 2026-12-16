// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { ALLE_FARVER } from '../pixel/palet';
import { BANE_BILLEDER } from './baggrund';

const MAPPE = 'public/baner';

describe('banernes baggrunde fra Gemini', () => {
  it('listen passer med filerne', () => {
    const filer = existsSync(MAPPE) ? readdirSync(MAPPE).map((f) => f.replace('.png', '')) : [];
    expect(filer.sort()).toEqual([...BANE_BILLEDER].sort());
  });

  it('er 320 x 180, uden huller og kun i palettens farver', () => {
    const palet = new Set<string>(ALLE_FARVER);
    for (const tema of BANE_BILLEDER) {
      const p = PNG.sync.read(readFileSync(`${MAPPE}/${tema}.png`));
      expect([p.width, p.height], tema).toEqual([320, 180]);
      const fremmede = new Set<string>();
      for (let i = 0; i < p.data.length; i += 4) {
        const farve = '#' + [...p.data.subarray(i, i + 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
        if (p.data[i + 3] !== 255 || !palet.has(farve)) fremmede.add(farve);
      }
      expect([...fremmede], tema).toEqual([]);
    }
  });
});
