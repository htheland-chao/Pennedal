import { describe, expect, it } from 'vitest';
import { ogorm } from '../content';
import { automatiskStort, facit, klipEllerLim, parseOgTekst, stykker, tjekOgorm, tomOgTilstand, visTekst } from './ogorm';

const tokens = parseOgTekst('Vi spiste brød og{b} smør og{s} så gik Klatten{n} hjem og{s} han sov.');
const efter = (...i: number[]) => i.reduce((s, x) => klipEllerLim(tokens, s, x), tomOgTilstand());

describe('klip ormen i stykker', () => {
  it('klipper ved et og og giver det næste ord stort begyndelsesbogstav af sig selv', () => {
    expect(visTekst(tokens, efter(5))).toBe('Vi spiste brød og smør. Så gik Klatten hjem og han sov.');
  });

  it('kan også klippe forkert, og så siger tjekket hvor', () => {
    expect(visTekst(tokens, efter(3))).toBe('Vi spiste brød. Smør og så gik Klatten hjem og han sov.');
    expect(tjekOgorm(tokens, efter(3, 5, 10))).toEqual({ ok: false, fejl: 'bliv', indeks: 3 });
  });

  it('kan lime ormen sammen igen', () => {
    expect(efter(3, 3)).toEqual(tomOgTilstand());
    expect(efter(5, 3, 3)).toEqual(efter(5));
  });

  it('siger til, når et sted mangler, også hvis intet er klippet', () => {
    expect(tjekOgorm(tokens, tomOgTilstand())).toMatchObject({ fejl: 'mangler', indeks: 5 });
    expect(tjekOgorm(tokens, efter(5))).toMatchObject({ fejl: 'mangler', indeks: 10 });
  });

  it('er rigtig, når alle de rigtige steder er klippet, uanset rækkefølgen', () => {
    const s = efter(10, 5);
    expect(tjekOgorm(tokens, s)).toEqual({ ok: true });
    expect(visTekst(tokens, s)).toBe(facit(tokens));
    expect(stykker(tokens, s)).toHaveLength(3);
  });

  it('ændrer aldrig navne eller første ord', () => {
    expect(automatiskStort(tokens, [5, 10])).not.toContain(0);
    expect(automatiskStort(tokens, [5, 10])).not.toContain(8);
  });

  it.each(ogorm.tekster.map((x) => [x.id, x.tekst]))('%s har både et og, der skal klippes, og et, der skal blive', (_, tekst) => {
    const typer = parseOgTekst(tekst).map((x) => x.ogType);
    expect(typer).toContain('s');
    expect(typer).toContain('b');
  });
});
