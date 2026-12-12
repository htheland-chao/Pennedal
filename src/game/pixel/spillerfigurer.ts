/**
 * Spillerfigurerne (12. december 2026, Henrik: "få færdige figurer"): seks færdige figurer fra Gemini i stedet for
 * de 16 dele, man før satte sammen. Eleven vælger én i Udseende. Hver figur har tre gå-billeder forfra, fra siden
 * og bagfra (16 x 24). Venstre er spejlet højre. Øjnene har tegnet E, så figuren kan blinke (lukOejne).
 * Figurerne er lavet i Gemini-appen ud fra den gamle figurs gå-ark (samme pixelgitter), se docs/gemini-billeder.md.
 */
import type { Retning, Tegnkort } from './sprites';
import { PIGE_FLET } from './spillerfigurer/pigeFlet';
import { DRENG_KROLLER } from './spillerfigurer/drengKroller';
import { PIGE_TOERKLAEDE } from './spillerfigurer/pigeToerklaede';
import { DRENG_BRILLER } from './spillerfigurer/drengBriller';
import { PIGE_REGNFRAKKE } from './spillerfigurer/pigeRegnfrakke';
import { BARN_HUE } from './spillerfigurer/barnHue';

type Gaa = [string[], string[], string[]];
export type Spillerfigur = { navn: string; palet: Record<string, string>; ned: Gaa; hoejre: Gaa; op: Gaa };

/** Rækkefølgen bruges i gemte spil og gemmekoden: tilføj kun til sidst. */
export const SPILLERFIGURER: readonly Spillerfigur[] = [PIGE_FLET, DRENG_KROLLER, PIGE_TOERKLAEDE, DRENG_BRILLER, PIGE_REGNFRAKKE, BARN_HUE];

/** Et gå-billede af figur nr. (0, 1 eller 2). Venstre tegnes som højre og spejles af scenen. */
export function spillerfigurPixel(nr: number, retning: Retning, ramme: 0 | 1 | 2): Tegnkort {
  const f = SPILLERFIGURER[nr] ?? SPILLERFIGURER[0];
  const r = retning === 'venstre' ? 'hoejre' : retning;
  return { raekker: [...f[r][ramme]], palet: f.palet };
}

/** Portrættet (64 x 64) til Udseende, lavet i Gemini-appen. */
export const spillerPortraetSti = (navn: string) => `${import.meta.env.BASE_URL}spillere/${navn}.png`;
/** Kampfiguren (64 x 64) til kampene, lavet i Gemini-appen. */
export const spillerKampSti = (navn: string) => `${import.meta.env.BASE_URL}spillere/${navn}-kamp.png`;
