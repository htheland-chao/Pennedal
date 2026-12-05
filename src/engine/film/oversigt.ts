/**
 * Oversigt over filmsekvenserne til udviklersiden ?film=1 (5. december 2026, fase 6).
 * Ren logik: laver hver sekvens om til linjer, som siden viser med teksterne i da.json (film.side.trin.*).
 */
import { billedtid } from './afspiller';
import { STILLE, type Handling } from './typer';

/** Én linje i oversigten. tekst er en nøgle i da.json under film.side.trin, v er værdierne til den. */
export type OversigtLinje = { dybde: number; tekst: string; v: Record<string, string | number> };

/** Figurens navn som nøgle i da.json (taler.*), eller "spiller" for hovedpersonen. */
const figurNoegle = (id: string) => (id === 'spiller' ? 'spiller' : id);

function linjer(h: Handling, dybde: number): OversigtLinje[] {
  const l = (tekst: string, v: Record<string, string | number> = {}): OversigtLinje[] => [{ dybde, tekst, v }];
  switch (h.type) {
    case 'samtidig':
      return [{ dybde, tekst: 'samtidig', v: {} }, ...h.handlinger.flatMap((x) => linjer(x, dybde + 1))];
    case 'vent':
      return l('vent', { s: sekunder(h.ms) });
    case 'kamera': {
      const zoom: Record<string, number> = h.zoom ? { zoom: h.zoom } : {};
      if (!h.ms) return 'figur' in h.til ? l('kamera.figur.hop', { figur: figurNoegle(h.til.figur) }) : l('kamera.felt.hop', { x: h.til.felt[0], y: h.til.felt[1] });
      if ('figur' in h.til) return l(h.zoom ? 'kamera.figur.zoom' : 'kamera.figur', { figur: figurNoegle(h.til.figur), s: sekunder(h.ms), ...zoom });
      return l(h.zoom ? 'kamera.felt.zoom' : 'kamera.felt', { x: h.til.felt[0], y: h.til.felt[1], s: sekunder(h.ms), ...zoom });
    }
    case 'figur':
      if (h.toner) return l(`figur.${h.toner}`, { figur: figurNoegle(h.id) });
      if (h.gaaTil) return l('figur.gaa', { figur: figurNoegle(h.id), x: h.gaaTil[0], y: h.gaaTil[1] });
      return l('figur.vend', { figur: figurNoegle(h.id) });
    case 'replikker': {
      const talere = [...new Set(h.replikker.map((r) => r.taler))];
      return l('replikker', { antal: h.replikker.length, talere: talere.join(',') });
    }
    case 'bjaelker':
      return l(h.til ? 'bjaelker.ind' : 'bjaelker.ud');
    case 'ton':
      return l(h.til === 'sort' ? 'ton.sort' : 'ton.billede', { s: sekunder(h.ms ?? 0) });
    case 'musik':
      return l(h.tema === null ? 'musik.sted' : h.tema === STILLE ? 'musik.stille' : 'musik.tema', { tema: h.tema ?? '' });
    case 'stemning':
      return [
        ...(h.moerke !== undefined ? l(h.moerke ? 'stemning.moerke' : 'stemning.lys') : []),
        ...(h.partikler !== undefined ? l(h.partikler ? 'stemning.partikler' : 'stemning.ingen.partikler') : []),
      ];
    case 'lyd':
      return l('lyd', { effekt: h.effekt });
    case 'ryst':
      return l('ryst');
    case 'blink':
      return l('blink');
    case 'saet':
      return l('saet', { valg: h.valg });
  }
}

/** Sekunder med én decimal og komma, som på dansk (fx "1,5"). */
export function sekunder(ms: number): string {
  return (Math.round(ms / 100) / 10).toString().replace('.', ',');
}

/** Hele sekvensen som linjer, i rækkefølge. Handlinger, der sker samtidig, står rykket ind under "samtidig". */
export function filmLinjer(handlinger: Handling[]): OversigtLinje[] {
  return handlinger.flatMap((h) => linjer(h, 0));
}

/** Antal replikker og hvor længe billederne varer i alt (sekunder, uden dialog). */
export function filmTal(handlinger: Handling[]): { replikker: number; billedtid: string } {
  const replikker = filmLinjer(handlinger).reduce((n, x) => n + (x.tekst === 'replikker' ? Number(x.v.antal) : 0), 0);
  return { replikker, billedtid: sekunder(billedtid(handlinger)) };
}
