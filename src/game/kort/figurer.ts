import { type StedObjekt } from '../../content';
import { BORGER_FIGUR, FORM_FIGUR, PERSON_FIGUR } from '../pixel/kortfigurer';
import { type Tegnkort, voksen } from '../pixel/sprites';

/**
 * Faste tal og tabeller for stedets figurer: hvilke former man ikke kan gå igennem, hvor pilen svæver, hvilke figurer der lever, og tegnkortet bag hver figur.
 * Delt ud af KortScene.ts 16. november 2026 (Henriks regel: ingen fil over 500 linjer, én opgave pr. fil).
 */
export const FART = 70; // pixel pr. sekund i pixelverdenen
export const NAER = 24;
export const FASTE_FORMER = new Set([
  'gnom',
  'skilt',
  'person',
  'skab',
  'port',
  'kasse',
  'presse',
  'borger',
  'doer',
  'stige',
  'vims',
  'tomord',
  'stumming',
  'halvfugl',
  'grenport',
  'rimfod',
  'ekko',
  'digtsten',
  'fodnote',
  'tvivl',
  'ufaerdige',
  'hytte',
  'snegl',
  'krusedulle',
  'fugl',
  'prinsesse',
  'lup',
  'grumsen',
  'bip',
  'halvsaetning',
  'skygge',
]);
/** Hvor højt over feltets midte pilen svæver for hver ting. Over figurer følger den figurens højde. */
const PIL_HOEJDE: Record<string, number> = {
  skilt: 16,
  bog: 12,
  doer: 22,
  skab: 24,
  port: 22,
  kasse: 14,
  presse: 16,
  stige: 24,
  ordblad: 10,
  grenport: 16,
  digtsten: 20,
  fodnotetal: 9,
  haefte: 10,
  hytte: 38,
  brev: 9,
  spor: 10,
};

export type Lyskilde = { x: number; y: number; billede: HTMLCanvasElement };
/** Tegnene for øjne i figurernes tegnkort. */
export const OEJNE = ['E', 'W'];
/** Former, der lever: de blinker (hvis de har øjne) og trækker vejret, når de står stille. */
export const LEVENDE = new Set([
  'gnom', 'person', 'borger', 'vims', 'tomord', 'stumming', 'halvfugl', 'rimfod', 'ekko', 'fodnote', 'tvivl', 'snegl',
  'krusedulle', 'prinsesse', 'lup', 'grumsen', 'bip', 'halvsaetning', 'skygge',
]);

/** Tegnkortet for en figur på stedet. null, hvis formen er en ting (et skilt, en dør) og ikke en figur. */
export function figurTegnkort(o: StedObjekt): Tegnkort | null {
  if (o.form === 'person') return PERSON_FIGUR[o.id] ?? voksen(o.farve);
  if (o.form === 'borger') return BORGER_FIGUR[o.farve] ?? voksen(o.farve);
  return FORM_FIGUR[o.form] ?? null;
}

/** Hvor højt over feltets midte pilen svæver: lige over figuren eller tingen. */
export function pilHoejde(o: StedObjekt): number {
  const figur = figurTegnkort(o);
  return figur ? figur.raekker.length + 2 : (PIL_HOEJDE[o.form] ?? 6);
}
