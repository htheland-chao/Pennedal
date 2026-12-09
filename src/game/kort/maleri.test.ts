import { existsSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { iPaletten } from '../pixel/palet';
import { MALEDE_STEDER } from './maleri';

// Malede steder (8. december 2026): billedet skal have præcis kortets størrelse og kun bruge masterpaletten.
const steder = new Map<string, string[]>();
for (let i = 1; i <= 8; i++) {
  const k = JSON.parse(readFileSync(`src/content/kapitler/kapitel${i}.json`, 'utf8')) as { steder: Record<string, { kort?: string[] }> };
  for (const [id, s] of Object.entries(k.steder)) if (s.kort) steder.set(id, s.kort);
}

describe('malede steder', () => {
  it('listen har kun steder med et kort og ingen dubletter', () => {
    for (const id of MALEDE_STEDER) expect(steder.has(id), id).toBe(true);
    expect(new Set(MALEDE_STEDER).size).toBe(MALEDE_STEDER.length);
  });
  for (const id of MALEDE_STEDER)
    it(`${id}: kortets størrelse og kun masterpaletten`, () => {
      const sti = `public/steder/${id}.png`;
      expect(existsSync(sti), sti).toBe(true);
      const png = PNG.sync.read(readFileSync(sti));
      const kort = steder.get(id)!;
      expect([png.width, png.height]).toEqual([Math.max(...kort.map((r) => r.length)) * 16, kort.length * 16]);
      let fremmede = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        if (png.data[i + 3] !== 255) fremmede++;
        const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
        if (!iPaletten(hex)) fremmede++;
      }
      expect(fremmede).toBe(0);
    });
});

describe('atlas til malede steder', async () => {
  const { pakAtlas } = await import('./maleri');
  it('lægger udsnit i rækker uden at de overlapper og holder sig inden for bredden', () => {
    const str = Array.from({ length: 300 }, (_, i) => ({ b: 10 + (i % 7) * 5, h: 20 + (i % 5) * 4 }));
    const { pladser, bredde, hoejde } = pakAtlas(str, 512);
    expect(bredde).toBeLessThanOrEqual(512);
    for (let i = 0; i < str.length; i++) {
      expect(pladser[i].x + str[i].b).toBeLessThanOrEqual(bredde);
      expect(pladser[i].y + str[i].h).toBeLessThanOrEqual(hoejde);
      for (let j = 0; j < i; j++) {
        const adskilt =
          pladser[i].x >= pladser[j].x + str[j].b || pladser[j].x >= pladser[i].x + str[i].b || pladser[i].y >= pladser[j].y + str[j].h || pladser[j].y >= pladser[i].y + str[i].h;
        expect(adskilt).toBe(true);
      }
    }
  });
});
