import { existsSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { iPaletten } from '../palet';
import { INTRO_SCENER } from '../intro';
import { KAMP_GEMINI } from '../kampscene';
import { TITEL_GEMINI } from '../titel';
import { GEMINI_MINDER } from './gemini';

// Billeder fra Gemini skal være gjort klar med scripts/billede-til-palet.mjs (26. november 2026).
describe('Gemini-billeder til minderne', () => {
  for (const id of GEMINI_MINDER)
    it(`${id}: findes, er 320 x 180 og bruger kun masterpaletten`, () => {
      const sti = `public/minder/${id}.png`;
      expect(existsSync(sti), sti).toBe(true);
      const png = PNG.sync.read(readFileSync(sti));
      expect([png.width, png.height]).toEqual([320, 180]);
      const fremmede = new Set<string>();
      for (let i = 0; i < png.data.length; i += 4) {
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede.add(hex);
      }
      expect([...fremmede]).toEqual([]);
    });
  it('listen har ingen dubletter', () => expect(new Set(GEMINI_MINDER).size).toBe(GEMINI_MINDER.length));
  if (TITEL_GEMINI)
    it('titelbilledet: findes, er 320 x 180 og bruger kun masterpaletten', () => {
      const png = PNG.sync.read(readFileSync(`public/${TITEL_GEMINI}`));
      expect([png.width, png.height]).toEqual([320, 180]);
      let fremmede = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede++;
      }
      expect(fremmede).toBe(0);
    });
  for (const id of INTRO_SCENER)
    it(`introen ${id}: findes og bruger kun masterpaletten`, () => {
      const png = PNG.sync.read(readFileSync(`public/intro/${id}.png`));
      let fremmede = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede++;
      }
      expect(fremmede).toBe(0);
    });
  for (const id of KAMP_GEMINI)
    it(`kampen ${id}: 320 x 180 og kun masterpaletten`, () => {
      const png = PNG.sync.read(readFileSync(`public/kamp/${id}.png`));
      expect([png.width, png.height]).toEqual([320, 180]);
      let fremmede = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede++;
      }
      expect(fremmede).toBe(0);
    });
});
