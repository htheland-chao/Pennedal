/**
 * Alle pixelfigurer samlet i grupper, til grafikarket og til testen (src/ark/tjek.test.ts).
 * Ny pixelgrafik tilføjes her, så den kommer med på arket og bliver tjekket.
 */
import { AVATAR_GRAENSER, STANDARD_AVATAR } from '../data/gem';
import { PORTRAETTER } from '../game/pixel/portraetter';
import { figurRammer, type FigurId } from '../game/pixel/kampbevaegelser';
import { BORGER_FIGUR, FORM_FIGUR, PERSON_FIGUR } from '../game/pixel/kortfigurer';
import { lukOejne } from '../game/pixel/liv';
import { OEJNE } from '../game/kort/figurer';
import { HOLD_KAMP, VAESEN_KAMP } from '../game/pixel/kampfigurer';
import { SPILLER_KAMP } from '../game/pixel/spillerkamp';
import { portraetBilleder, type PortraetFigur } from '../game/pixel/levende';
import {
  avatarPixel,
  BLADE,
  LANTERNE,
  PIL,
  PLANKE,
  SKILT,
  SKYGGE,
  STOLPE,
  TALEBOBLE,
  voksen,
  type Retning,
  type Tegnkort,
} from '../game/pixel/sprites';
import { MARKOER } from '../game/pixel/kampscene';
import { TING_IKONER } from '../game/pixel/ting';
import { FODNOTETAL, HAEFTE_KORT } from '../game/pixel/arkiv';
import { BREV, hytte } from '../game/pixel/blaeksoe';
import { SPOR } from '../game/pixel/halvelande';
import { PAPIRGRAN_FORMER, papirgran } from '../game/pixel/papirgraner';
import { SKOVBUND_TING, STRAA_MAERKER } from '../game/pixel/laant/ninja-skovbund';

export type Element = { navn: string; kort: Tegnkort };
export type Gruppe = {
  id: string;
  titel: string;
  /** Hvor mange gange pixlerne forstørres på arket. */
  skala: number;
  /** Alle figurer i gruppen skal have denne størrelse. */
  forventet?: { b: number; h: number };
  /** Alle figurer i gruppen skal have samme størrelse som den første. */
  ensStoerrelse?: boolean;
  elementer: Element[];
};

const RETNINGER: Retning[] = ['ned', 'op', 'hoejre', 'venstre'];

export function grupper(): Gruppe[] {
  const avatarValg: Element[] = [];
  for (let figur = 0; figur < AVATAR_GRAENSER.figur; figur++)
    for (const r of ['ned', 'hoejre', 'op'] as Retning[])
      for (const ramme of [0, 1, 2] as const)
        avatarValg.push({ navn: `figur ${figur} ${r} ${ramme}`, kort: avatarPixel({ ...STANDARD_AVATAR, figur }, r, ramme) });
  const retninger: Element[] = [];
  for (const r of RETNINGER) for (const ramme of [0, 1, 2] as const) retninger.push({ navn: `${r} ${ramme}`, kort: avatarPixel(STANDARD_AVATAR, r, ramme) });

  return [
    {
      id: 'portraetter',
      titel: 'Portrætter i dialogen (24 x 24)',
      skala: 6,
      forventet: { b: 24, h: 24 },
      elementer: Object.entries(PORTRAETTER).map(([navn, kort]) => ({ navn, kort })),
    },
    {
      id: 'portraetter-liv',
      titel: 'Levende portrætter: blink og åben mund',
      skala: 6,
      forventet: { b: 24, h: 24 },
      elementer: (Object.keys(PORTRAETTER) as PortraetFigur[]).flatMap((navn) => {
        const b = portraetBilleder(navn);
        return [
          { navn: `${navn} blink`, kort: b.blink },
          { navn: `${navn} tale`, kort: b.tale },
        ];
      }),
    },
    {
      id: 'avatar-valg',
      titel: 'Spillerfigurerne fra Gemini (12. december 2026) i alle retninger og gangbilleder',
      skala: 4,
      ensStoerrelse: true,
      elementer: avatarValg,
    },
    {
      id: 'kamp-liv',
      titel: 'Liv i kampen: hver figur sin egen bevægelse (alle billeder i rækkefølge)',
      skala: 4,
      elementer: (Object.entries({ avatar: SPILLER_KAMP[0], ...HOLD_KAMP, ...VAESEN_KAMP }) as [FigurId, Tegnkort][]).flatMap(([navn, kort]) =>
        figurRammer(navn, kort).rammer.map((k, i) => ({ navn: `${navn} ${i}`, kort: k })),
      ),
    },
    {
      id: 'avatar-retninger',
      titel: 'Avataren i fire retninger og tre billeder',
      skala: 4,
      ensStoerrelse: true,
      elementer: retninger,
    },
    {
      id: 'kortfigurer',
      titel: 'Kortets figurer fra Gemini (15. december 2026), åbne og lukkede øjne',
      skala: 6,
      elementer: Object.entries({ ...FORM_FIGUR, ...PERSON_FIGUR, ...BORGER_FIGUR }).flatMap(([navn, kort]) => {
        const lukket = lukOejne(kort, OEJNE);
        return [{ navn, kort }, ...(lukket ? [{ navn: `${navn} blink`, kort: lukket }] : [])];
      }),
    },
    {
      id: 'figurer',
      titel: 'Andre figurer og ting på kortet',
      skala: 5,
      elementer: [
        { navn: 'fodnotetal', kort: FODNOTETAL },
        { navn: 'det grønne hæfte', kort: HAEFTE_KORT },
        { navn: 'et vådt brev', kort: BREV },
        { navn: 'Klattens hytte', kort: hytte() },
        { navn: 'et spor', kort: SPOR },
        { navn: 'skygge', kort: SKYGGE },
        { navn: 'voksen', kort: voksen('#603979') },
      ],
    },
    {
      id: 'ting',
      titel: 'Ikoner i tasken (12 x 12)',
      skala: 6,
      forventet: { b: 12, h: 12 },
      elementer: Object.entries(TING_IKONER).map(([navn, kort]) => ({ navn, kort })),
    },
    {
      id: 'laant-skovbund',
      titel: 'Lånt (Ninja Adventure, CC0): småting og strå i Pennedal-skoven',
      skala: 4,
      elementer: [...SKOVBUND_TING, ...STRAA_MAERKER].map((kort, i) => ({ navn: `ting ${i}`, kort })),
    },
    {
      id: 'papirgraner',
      titel: 'Papirgraner: fem former i to højder',
      skala: 4,
      elementer: [22, 34].flatMap((h) => PAPIRGRAN_FORMER.map((form) => ({ navn: `${form} ${h}`, kort: papirgran(h, form) }))),
    },
    {
      id: 'smaating',
      titel: 'Små ting',
      skala: 6,
      elementer: [
        { navn: 'lanterne', kort: LANTERNE },
        { navn: 'blade', kort: BLADE },
        { navn: 'stolpe', kort: STOLPE },
        { navn: 'planke', kort: PLANKE },
        { navn: 'taleboble', kort: TALEBOBLE },
        { navn: 'pil', kort: PIL },
        { navn: 'skilt', kort: SKILT },
        { navn: 'markør i kamp', kort: MARKOER },
      ],
    },
  ];
}
