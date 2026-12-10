import { existsSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { iPaletten } from './palet';
import { PORTRAETTER } from './portraetter';
import { LIV } from './levende';
import {
  GEMINI_BLINK,
  GEMINI_PORTRAETTER,
  GEMINI_TALE,
  GEMINI_UDTRYK,
  GEMINI_UDTRYK_BLINK,
  GEMINI_UDTRYK_TALE,
  PORTRAET_STR,
  geminiPortraetFil,
  harGeminiBillede,
} from './portraetter-gemini';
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

  for (const figur of GEMINI_BLINK) it(`${figur} blink: findes og bruger kun masterpaletten`, () => tjek(geminiPortraetFil(figur, undefined, 'blink')));
  for (const figur of GEMINI_TALE) it(`${figur} tale: findes og bruger kun masterpaletten`, () => tjek(geminiPortraetFil(figur, undefined, 'tale')));
  it('alle figurer blinker undtagen fortælleren og Det Tomme Ord', () =>
    expect(GEMINI_PORTRAETTER.filter((f) => !GEMINI_BLINK.includes(f)).sort()).toEqual(['fortaeller', 'tomordet']));
  it('figurerne med mund i LIV har et talebillede', () =>
    expect([...GEMINI_TALE].sort()).toEqual(GEMINI_PORTRAETTER.filter((f) => LIV[f]?.mund).sort()));
  it('blink og tale ændrer kun lidt af det faste portræt (højst 12 procent af pixel)', () => {
    const laes = (f: string) => PNG.sync.read(readFileSync(`public/portraetter/${f}`)).data;
    for (const [liste, b] of [[GEMINI_BLINK, 'blink'], [GEMINI_TALE, 'tale']] as const)
      for (const figur of liste) {
        const fast = laes(geminiPortraetFil(figur));
        const ny = laes(geminiPortraetFil(figur, undefined, b));
        let forskel = 0;
        for (let i = 0; i < fast.length; i += 4) if (fast.readUInt32BE(i) !== ny.readUInt32BE(i)) forskel++;
        expect(forskel, `${figur}-${b}`).toBeGreaterThan(0);
        expect(forskel, `${figur}-${b}`).toBeLessThan(PORTRAET_STR * PORTRAET_STR * 0.12);
      }
  });
  for (const figur of GEMINI_UDTRYK_TALE)
    for (const u of UDTRYK) it(`${figur} ${u} tale: findes og bruger kun masterpaletten`, () => tjek(geminiPortraetFil(figur, u, 'tale')));
  it('udtrykkene taler for de seks figurer med både udtryk og mund', () =>
    expect([...GEMINI_UDTRYK_TALE].sort()).toEqual(['fodnote', 'holm', 'klatten', 'lup', 'skyggen', 'vims']));
  for (const figur of GEMINI_UDTRYK_BLINK)
    for (const u of UDTRYK) it(`${figur} ${u} blink: findes og bruger kun masterpaletten`, () => tjek(geminiPortraetFil(figur, u, 'blink')));
  it('udtrykkenes blink- og talebilleder ændrer kun lidt af udtrykket', () => {
    const laes = (f: string) => PNG.sync.read(readFileSync(`public/portraetter/${f}`)).data;
    for (const [liste, b] of [[GEMINI_UDTRYK_BLINK, 'blink'], [GEMINI_UDTRYK_TALE, 'tale']] as const)
      for (const figur of liste)
        for (const u of UDTRYK) {
          const fast = laes(geminiPortraetFil(figur, u));
          const ny = laes(geminiPortraetFil(figur, u, b));
          let forskel = 0;
          for (let i = 0; i < fast.length; i += 4) if (fast.readUInt32BE(i) !== ny.readUInt32BE(i)) forskel++;
          expect(forskel, `${figur}-${u}-${b}`).toBeGreaterThan(0);
          expect(forskel, `${figur}-${u}-${b}`).toBeLessThan(PORTRAET_STR * PORTRAET_STR * 0.12);
        }
  });
  it('udtrykkene blinker, og nogle taler', () => {
    expect(geminiPortraetFil('holm', undefined, 'blink')).toBe('holm-blink.png');
    expect(geminiPortraetFil('lup', 'glad', 'blink')).toBe('lup-glad-blink.png');
    expect(geminiPortraetFil('holm', 'vred', 'tale')).toBe('holm-vred-tale.png');
    expect(geminiPortraetFil('rimfod', 'vred', 'tale')).toBe('rimfod-vred.png');
    expect([...GEMINI_UDTRYK_BLINK].sort()).toEqual([...GEMINI_UDTRYK].sort());
    expect(geminiPortraetFil('holm', 'bange', 'blink')).toBe('holm-bange-blink.png');
    expect(harGeminiBillede('aeseloere', 'tale', 'glad')).toBe(false);
    // Portvagten har ingen udtryk, så han blinker også, når replikken har et udtryk.
    expect(geminiPortraetFil('portvagt', 'glad', 'tale')).toBe('portvagt-tale.png');
    expect(geminiPortraetFil('fortaeller', undefined, 'blink')).toBe('fortaeller.png');
    expect(geminiPortraetFil('rimfod', undefined, 'tale')).toBe('rimfod.png');
  });
});
