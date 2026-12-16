/**
 * Kampfigurernes stillinger (Henrik, 16. december 2026: "animationerne i kampene er meget stive"). Gemini har tegnet fire
 * stillinger til hver figur, og scripts/stillinger-til-png.mjs har klippet dem ud. Alle er 96 x 80 med fodpunktet
 * nederst i midten, så de kan skiftes med den faste figur (kampfigurer.ts og spillerkamp.ts) uden at springe.
 */
import type { FigurId } from './kampbevaegelser';

/** ned: tung vejrtrækning. klar: tager tilløb. slag: slår. ramt: bliver ramt. */
export type Stilling = 'ned' | 'klar' | 'slag' | 'ramt';
export const STILLINGER: readonly Stilling[] = ['ned', 'klar', 'slag', 'ramt'];
export const STILLING_B = 96;
export const STILLING_H = 80;

/** Samme rækkefølge som SPILLER_KAMP. */
const SPILLERE = ['pige-flet', 'dreng-kroller', 'pige-toerklaede', 'dreng-briller', 'pige-regnfrakke', 'barn-hue'] as const;
/** Navnet på figurens filer i public/kampfigurer/stillinger/. `spiller` er nummeret på spillerens figur. */
export const stillingFil = (id: FigurId, spiller = 0): string => (id === 'avatar' ? (SPILLERE[spiller] ?? SPILLERE[0]) : id === 'fugl' ? 'aeseloere' : id);
export const ALLE_STILLING_FILER: readonly string[] = [
  ...SPILLERE,
  ...(['fugl', 'vims', 'klatten', 'tomordet', 'stumming', 'ekko', 'tvivl', 'krusedulle', 'halvsaetning', 'blaekling'] as const).map((id) => stillingFil(id)),
];
export const stillingSti = (fil: string, st: Stilling): string => `${import.meta.env.BASE_URL}kampfigurer/stillinger/${fil}-${st}.png`;

/**
 * Hvilen mellem turene. Et tal er billedet fra figurens egen bevægelse (kampbevaegelser.ts), et navn er en stilling.
 * Figurer, der ikke står her, bruger deres egen bevægelse og synker ned i "ned" til sidst.
 */
export type HvileBillede = number | Stilling;
const HVILE: Partial<Record<FigurId, { billeder: HvileBillede[]; ms: number }>> = {
  // Æseløre basker rigtigt: vingerne op, midt, ned og midt.
  fugl: { billeder: ['klar', 0, 'ned', 0], ms: 130 },
  // Halvsætningen løber på stedet med begge benstillinger.
  halvsaetning: { billeder: [0, 'ned'], ms: 190 },
};
export function hvile(id: FigurId, antal: number, ms: number): { billeder: HvileBillede[]; ms: number } {
  return HVILE[id] ?? { billeder: [...Array.from({ length: antal }, (_, i) => i), 'ned', 'ned'], ms };
}
