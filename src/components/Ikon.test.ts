import { readFileSync, readdirSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { iPaletten } from '../game/pixel/palet';
import { IKONER } from './Ikon';

const MAPPE = 'public/menu';
const css = readFileSync('src/styles/16-eventyr-menuer.css', 'utf8');

describe('menugrafikken fra Gemini', () => {
  const filer = readdirSync(MAPPE);
  it('alle ikoner og alle billeder i stilarket findes', () => {
    for (const navn of IKONER) expect(filer).toContain(`ikon-${navn}.png`);
    for (const [, fil] of css.matchAll(/url\('\/menu\/([^']+)'\)/g)) expect(filer).toContain(fil);
  });
  it.each(filer)('%s bruger kun masterpaletten', (fil) => {
    const p = PNG.sync.read(readFileSync(`${MAPPE}/${fil}`));
    const fremmede = new Set<string>();
    for (let i = 0; i < p.data.length; i += 4) {
      const hex = '#' + [0, 1, 2].map((k) => p.data[i + k].toString(16).padStart(2, '0')).join('');
      if (p.data[i + 3] && !iPaletten(hex)) fremmede.add(hex);
    }
    expect([...fremmede]).toEqual([]);
  });
});
