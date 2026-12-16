/**
 * Figurernes billeder i kampen: billedernes adresser, størrelse og placering på scenen.
 * Alle figurer vises i skala 1, så alle pixel er lige store (Henrik, 19. november 2026).
 * Delt ud af KampVindue.tsx 17. november 2026 (Henriks regel: ingen fil over 500 linjer, én opgave pr. fil).
 */
import type { CSSProperties } from 'react';
import { KAMP_B, KAMP_H } from '../../game/pixel/kampscene';
import { STILLING_B, STILLING_H } from '../../game/pixel/kampstillinger';
import { lerred, tegnkortTilLerred } from '../../game/pixel/lerred';
import type { Tegnkort } from '../../game/pixel/sprites';

export const billeder = new Map<string, string>();
export function uri(noegle: string, kort: Tegnkort | (() => HTMLCanvasElement)): string {
  if (!billeder.has(noegle)) {
    try {
      billeder.set(noegle, (typeof kort === 'function' ? kort() : tegnkortTilLerred(kort)).toDataURL('image/png'));
    } catch {
      billeder.set(noegle, '');
    }
  }
  return billeder.get(noegle) ?? '';
}

export const bredde = (kort: Tegnkort) => Math.max(...kort.raekker.map((r) => r.length));

/** Placering af et billede i procent af scenen ud fra fodpunktet, så alt skalerer med skærmen. */
export function plads([x, y]: [number, number], kort: Tegnkort): CSSProperties {
  const b = bredde(kort);
  const h = kort.raekker.length;
  return { left: `${((x - b / 2) / KAMP_B) * 100}%`, top: `${((y - h) / KAMP_H) * 100}%`, width: `${(b / KAMP_B) * 100}%` };
}
/** Den faste figur tegnet i samme ramme som stillingerne, med fødderne nederst i midten. */
export function iStillingsramme(kort: Tegnkort): HTMLCanvasElement {
  const c = lerred(STILLING_B, STILLING_H);
  const l = tegnkortTilLerred(kort);
  c.getContext('2d')?.drawImage(l, Math.floor((STILLING_B - l.width) / 2), STILLING_H - l.height);
  return c;
}
/** Placering af en stilling (96 x 80) ud fra det samme fodpunkt. */
export function stillingPlads([x, y]: [number, number]): CSSProperties {
  return { left: `${((x - STILLING_B / 2) / KAMP_B) * 100}%`, top: `${((y - STILLING_H) / KAMP_H) * 100}%`, width: `${(STILLING_B / KAMP_B) * 100}%` };
}
/** En blød skygge på jorden under en figur (13. november 2026), så figurerne står på scenen. */
export function fodskygge([x, y]: [number, number], kort: Tegnkort): CSSProperties {
  const b = bredde(kort) * 0.8;
  return { left: `${((x - b / 2) / KAMP_B) * 100}%`, top: `${((y - 3) / KAMP_H) * 100}%`, width: `${(b / KAMP_B) * 100}%`, height: `${(6 / KAMP_H) * 100}%` };
}
/** Et punkt i procent af scenen. */
export const procent = ([x, y]: [number, number]): [number, number] => [(x / KAMP_B) * 100, (y / KAMP_H) * 100];

/** Nogle små stykker blæk eller lys, der flyver ud fra et punkt. Retningerne er faste, så det ser ens ud hver gang. */
export const STYKKER = Array.from({ length: 10 }, (_, i) => ({ a: (i / 10) * 360 + (i % 2) * 17, r: 0.7 + (i % 3) * 0.25 }));
