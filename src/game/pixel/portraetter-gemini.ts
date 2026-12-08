/**
 * Dialogportrætter fra Gemini (8. december 2026, Henrik: så meget grafik som muligt i den nye Gemini-stil).
 * Billederne er lavet i Gemini-appen ud fra docs/gemini-billeder.md og gjort klar med
 * scripts/portraet-til-palet.mjs: 64 x 64, gennemsigtig baggrund og kun masterpaletten.
 * Filerne ligger i public/portraetter/<figur>.png, og udtrykkene i <figur>-<udtryk>.png.
 * En figur, der ikke står her, viser stadig det tegnede portræt fra portraetter.ts (med blink og mund).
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

export const harGeminiPortraet = (figur: PortraetFigur) => GEMINI_PORTRAETTER.includes(figur);

/** Filnavnet til et portræt. Uden et Gemini-udtryk bruges det faste portræt. */
export function geminiPortraetFil(figur: PortraetFigur, udtryk?: Udtryk): string {
  return udtryk && GEMINI_UDTRYK.includes(figur) ? `${figur}-${udtryk}.png` : `${figur}.png`;
}

export const geminiPortraetSti = (figur: PortraetFigur, udtryk?: Udtryk) =>
  `${import.meta.env.BASE_URL}portraetter/${geminiPortraetFil(figur, udtryk)}`;
