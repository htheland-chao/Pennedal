/**
 * Spillerens figur i kampen (12. december 2026): én kampfigur pr. spillerfigur, tegnet i Gemini-appen i 64 x 64
 * og lavet om til tegnkort med scripts/portraet-browser/kamp-til-ts.mjs. Rækkefølgen er den samme som SPILLERFIGURER.
 * Figuren kigger mod højre (mod væsnerne).
 */
import type { Tegnkort } from './sprites';
import { KAMP_PIGE_FLET } from './spillerkamp/pigeFlet';
import { KAMP_DRENG_KROLLER } from './spillerkamp/drengKroller';
import { KAMP_PIGE_TOERKLAEDE } from './spillerkamp/pigeToerklaede';
import { KAMP_DRENG_BRILLER } from './spillerkamp/drengBriller';
import { KAMP_PIGE_REGNFRAKKE } from './spillerkamp/pigeRegnfrakke';
import { KAMP_BARN_HUE } from './spillerkamp/barnHue';

export const SPILLER_KAMP: Tegnkort[] = [KAMP_PIGE_FLET, KAMP_DRENG_KROLLER, KAMP_PIGE_TOERKLAEDE, KAMP_DRENG_BRILLER, KAMP_PIGE_REGNFRAKKE, KAMP_BARN_HUE];

export function spillerKampPixel(nr: number): Tegnkort {
  return SPILLER_KAMP[nr] ?? SPILLER_KAMP[0];
}
