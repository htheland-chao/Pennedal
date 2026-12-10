/**
 * Dialogportrætter fra Gemini (8. december 2026, Henrik: så meget grafik som muligt i den nye Gemini-stil).
 * Billederne er lavet i Gemini-appen ud fra docs/gemini-billeder.md og gjort klar med
 * scripts/portraet-til-palet.mjs: 64 x 64, gennemsigtig baggrund og kun masterpaletten.
 * Filerne ligger i public/portraetter/<figur>.png, og udtrykkene i <figur>-<udtryk>.png.
 * En figur, der ikke står her, viser stadig det tegnede portræt fra portraetter.ts (med blink og mund).
 * Blink og åben mund (9.-10. december 2026) er rettelser af det faste portræt i <figur>-blink.png og <figur>-tale.png,
 * flettet ind med scripts/portraet-flet.mjs, så kun øjne eller mund skifter. De gælder kun det faste (neutrale) udtryk.
 */
import type { PortraetFigur } from './levende';
import type { Udtryk } from './udtryk';

export const PORTRAET_STR = 64;

/** Figurer med et Gemini-portræt. */
export const GEMINI_PORTRAETTER: readonly PortraetFigur[] = [
  'holm',
  'lanterne',
  'klatten',
  'aeseloere',
  'fortaeller',
  'portvagt',
  'raaber',
  'borgmester',
  'ufaerdige',
  'vims',
  'fodnote',
  'prinsesse',
  'lup',
  'tvivl',
  'snegl',
  'grumsen',
  'bip',
  'skyggen',
  'halvsaetning',
  'rimfod',
  'ekko',
  'halvfugl',
  'tomordet',
  'stumming',
];

/** Figurer, hvor Gemini også har lavet glad, bange og vred (de samme ti som i udtryk.ts). */
export const GEMINI_UDTRYK: readonly PortraetFigur[] = [
  'aeseloere',
  'klatten',
  'vims',
  'fodnote',
  'rimfod',
  'ufaerdige',
  'holm',
  'lup',
  'halvfugl',
  'skyggen',
];

/** Figurer med et billede med lukkede øjne. Fortælleren (en bog) og Det Tomme Ord (ingen øjne) blinker ikke. */
export const GEMINI_BLINK: readonly PortraetFigur[] = GEMINI_PORTRAETTER.filter((f) => f !== 'fortaeller' && f !== 'tomordet');

/** Figurer med et billede med åben mund: dem med en mund i LIV i levende.ts. */
export const GEMINI_TALE: readonly PortraetFigur[] = [
  'vims',
  'fodnote',
  'prinsesse',
  'lup',
  'skyggen',
  'ekko',
  'holm',
  'lanterne',
  'klatten',
  'portvagt',
  'borgmester',
];

/** Hvilket billede af portrættet der vises: det faste, med lukkede øjne eller med åben mund. */
export type GeminiBillede = 'hvile' | 'blink' | 'tale';

export const harGeminiPortraet = (figur: PortraetFigur) => GEMINI_PORTRAETTER.includes(figur);

/** Viser figuren sit faste portræt (og ikke et af udtrykkene)? Kun da kan den blinke og åbne munden. */
export const visesNeutral = (figur: PortraetFigur, udtryk?: Udtryk) => !udtryk || !GEMINI_UDTRYK.includes(figur);

/** Findes billedet? Blink og tale findes kun for figurerne i listerne og kun til det faste portræt. */
export function harGeminiBillede(figur: PortraetFigur, billede: GeminiBillede, udtryk?: Udtryk): boolean {
  if (billede === 'hvile') return true;
  if (!visesNeutral(figur, udtryk)) return false;
  return (billede === 'blink' ? GEMINI_BLINK : GEMINI_TALE).includes(figur);
}

/** Filnavnet til et portræt. Uden et Gemini-udtryk bruges det faste portræt. Et billede, der ikke findes, giver det faste. */
export function geminiPortraetFil(figur: PortraetFigur, udtryk?: Udtryk, billede: GeminiBillede = 'hvile'): string {
  if (!visesNeutral(figur, udtryk)) return `${figur}-${udtryk}.png`;
  return billede !== 'hvile' && harGeminiBillede(figur, billede, udtryk) ? `${figur}-${billede}.png` : `${figur}.png`;
}

export const geminiPortraetSti = (figur: PortraetFigur, udtryk?: Udtryk, billede: GeminiBillede = 'hvile') =>
  `${import.meta.env.BASE_URL}portraetter/${geminiPortraetFil(figur, udtryk, billede)}`;
