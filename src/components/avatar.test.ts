import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AVATAR_GRAENSER } from '../data/gem';
import { t, type TekstId } from '../content';
import { SPILLERFIGURER } from '../game/pixel/spillerfigurer';
import { SPILLER_KAMP } from '../game/pixel/spillerkamp';

describe('avatar', () => {
  it('har en figur for hvert valg, hver med navn, portræt og kampfigur', () => {
    expect(SPILLERFIGURER).toHaveLength(AVATAR_GRAENSER.figur);
    for (const f of SPILLERFIGURER) {
      const id = `avatar.figur.${f.navn}` as TekstId;
      expect(t(id), f.navn).not.toBe(id);
      expect(existsSync(`public/spillere/${f.navn}.png`), `${f.navn}.png`).toBe(true);
      expect(existsSync(`public/spillere/${f.navn}-kamp.png`), `${f.navn}-kamp.png`).toBe(true);
    }
  });
});

describe('spillerens kampfigur', () => {
  it('har en kampfigur for hver figur, højst 64 x 64, med lige lange rækker og en farve til hvert tegn', () => {
    expect(SPILLER_KAMP).toHaveLength(SPILLERFIGURER.length);
    for (const k of SPILLER_KAMP) {
      expect(k.raekker.length).toBeLessThanOrEqual(64);
      const b = k.raekker[0].length;
      expect(b).toBeLessThanOrEqual(64);
      for (const r of k.raekker) {
        expect(r.length).toBe(b);
        for (const c of r) if (c !== '.') expect(k.palet[c], c).toBeTruthy();
      }
    }
  });
});
