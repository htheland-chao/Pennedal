import { existsSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { iPaletten } from './palet';
import { PORTRAETTER } from './portraetter';
import { GEMINI_PORTRAETTER, GEMINI_UDTRYK, PORTRAET_STR, geminiPortraetFil } from './portraetter-gemini';
import { UDTRYK } from './udtryk';

// Gemini-portrætterne skal være gjort klar med scripts/portraet-til-palet.mjs (8. december 2026).
function tjek(fil: string) {
  const sti = `public/portraetter/${fil}`;
  expect(existsSync(sti), sti).toBe(true);
  const png = PNG.sync.read(readFileSync(sti));
  expect([png.width, png.height]).toEqual([PORTRAET_STR, PORTRAET_STR]);
  const fremmede = new Set<string>();
  let synlige = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const a = png.data[i + 3];
    if (a === 0) continue;
    // Kun helt synlige eller helt gennemsigtige pixel, ingen bløde kanter.
    expect(a).toBe(255);
    synlige++;
    const hex = '#' + [0, 1, 2].map((k) => png.data[i + k].toString(16).padStart(2, '0')).join('');
    if (!iPaletten(hex)) fremmede.add(hex);
  }
  expect([...fremmede]).toEqual([]);
  // Figuren fylder rammen nogenlunde (ikke et tomt eller næsten tomt billede).
  expect(synlige).toBeGreaterThan(PORTRAET_STR * PORTRAET_STR * 0.25);
}

describe('Gemini-portrætter', () => {
  for (const figur of GEMINI_PORTRAETTER) it(`${figur}: 64 x 64, gennemsigtig baggrund og kun masterpaletten`, () => tjek(geminiPortraetFil(figur)));
  for (const figur of GEMINI_UDTRYK)
    for (const u of UDTRYK) it(`${figur} ${u}: findes og bruger kun masterpaletten`, () => tjek(geminiPortraetFil(figur, u)));
  it('alle figurer har et Gemini-portræt', () => expect([...GEMINI_PORTRAETTER].sort()).toEqual(Object.keys(PORTRAETTER).sort()));
  it('udtrykkene findes kun for figurer med et portræt', () => {
    for (const f of GEMINI_UDTRYK) expect(GEMINI_PORTRAETTER).toContain(f);
  });
  it('en figur uden Gemini-udtryk bruger det faste portræt', () => expect(geminiPortraetFil('portvagt', 'glad')).toBe('portvagt.png'));
});
