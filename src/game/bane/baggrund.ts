/**
 * Banernes baggrunde. Et tema kan have et billede fra Gemini-appen i public/baner/<tema>.png (320 x 180 i masterpaletten,
 * se docs/gemini-billeder.md). Temaer uden billede tegnes i koden som før.
 */
import { tegnArkivBaggrund, tegnBjergBaggrund, tegnByBaggrund, tegnHalvBaggrund, tegnSkovBaggrund, tegnSoeBaggrund } from '../pixel/banetegn';

/** Temaer med et billede i public/baner/. */
export const BANE_BILLEDER: readonly string[] = ['tage', 'viskesti', 'rimbjerg', 'arkiv', 'blaeksoe', 'halve'];

export const harBaneBillede = (tema: string) => BANE_BILLEDER.includes(tema);
export const baneBilledeNoegle = (tema: string) => `bane-billede-${tema}`;
export const baneBilledeSti = (tema: string) => `${import.meta.env.BASE_URL}baner/${tema}.png`;

const TEGNET: Record<string, (bredde: number, hoejde: number) => HTMLCanvasElement> = {
  tage: tegnByBaggrund,
  viskesti: tegnSkovBaggrund,
  rimbjerg: tegnBjergBaggrund,
  arkiv: tegnArkivBaggrund,
  blaeksoe: tegnSoeBaggrund,
  halve: tegnHalvBaggrund,
};

/**
 * Baggrunden i banens bredde. Billedet er smallere end banen, så det gentages. Hver anden gang er det spejlet,
 * så kanterne altid passer sammen.
 */
export function baneBaggrund(tema: string, bredde: number, hoejde: number, billede?: HTMLImageElement): HTMLCanvasElement {
  if (!billede) return (TEGNET[tema] ?? tegnByBaggrund)(bredde, hoejde);
  const c = document.createElement('canvas');
  c.width = bredde;
  c.height = hoejde;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  for (let nr = 0; nr * billede.width < bredde; nr++) {
    const spejlet = nr % 2 === 1;
    g.setTransform(spejlet ? -1 : 1, 0, 0, 1, (nr + (spejlet ? 1 : 0)) * billede.width, 0);
    g.drawImage(billede, 0, 0);
  }
  return c;
}
