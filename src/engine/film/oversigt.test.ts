import { describe, expect, it } from 'vitest';
import { kapitler, harTekst, type FilmTrin } from '../../content';
import { filmLinjer, filmTal, sekunder } from './oversigt';

// Udviklersiden ?film=1 (5. december 2026): hver sekvens bliver til linjer med en tekst i da.json.
describe('oversigten over filmsekvenserne', () => {
  it('skriver sekunder med komma', () => {
    expect(sekunder(1500)).toBe('1,5');
    expect(sekunder(2000)).toBe('2');
  });
  it('rykker samtidige handlinger ind og tæller replikker', () => {
    const l = filmLinjer([
      { type: 'samtidig', handlinger: [{ type: 'bjaelker', til: true }, { type: 'kamera', til: { figur: 'ufaerdige' }, zoom: 2, ms: 1800 }] },
      { type: 'replikker', replikker: [{ taler: 'fortaeller', tekst: 'a' }, { taler: 'ufaerdige', tekst: 'b' }] },
    ]);
    expect(l.map((x) => [x.dybde, x.tekst])).toEqual([[0, 'samtidig'], [1, 'bjaelker.ind'], [1, 'kamera.figur.zoom'], [0, 'replikker']]);
    expect(l[2].v).toEqual({ figur: 'ufaerdige', s: '1,8', zoom: 2 });
    expect(filmTal([{ type: 'replikker', replikker: [{ taler: 'fortaeller', tekst: 'a' }] }, { type: 'vent', ms: 600 }])).toEqual({ replikker: 1, billedtid: '0,6' });
  });
  it('har en tekst til hver linje i alle spillets sekvenser', () => {
    const film = kapitler.flatMap((k) => k.trin.filter((tr): tr is FilmTrin => tr.type === 'film'));
    expect(film.length).toBeGreaterThanOrEqual(8);
    for (const f of film) for (const l of filmLinjer(f.handlinger)) expect(harTekst(`film.side.trin.${l.tekst}`), `${f.id}: ${l.tekst}`).toBe(true);
  });
});
