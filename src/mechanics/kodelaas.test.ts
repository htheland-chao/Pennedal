import { describe, expect, it } from 'vitest';
import { kapitler, ogorm, type RumTrin } from '../content';
import { delLinje, passer, taelI } from './kodelaas';
import { parseOgTekst } from './ogorm';

const rum = kapitler.flatMap((k) => k.trin.filter((x): x is RumTrin => x.type === 'rum').map((r) => [r.id, r] as const));

describe('kodelåsen', () => {
  it('markerer tegnene eller det første ord', () => {
    expect(delLinje('Er det nok?', ['?'])).toEqual([{ tekst: 'Er det nok', markeret: false }, { tekst: '?', markeret: true }]);
    expect(delLinje('Jeg støver.', ['Jeg'])[0]).toEqual({ tekst: 'Jeg', markeret: true });
    expect(delLinje('Skal jeg gå?', ['Jeg']).some((s) => s.markeret)).toBe(false);
  });
  it('siger for hvert hjul, om det passer', () => {
    const hjul = [{ navn: 'a', find: '.', svar: 3 }, { navn: 'b', find: '?', svar: 2 }];
    expect(passer(hjul, [3, 1])).toEqual([true, false]);
  });
  it.each(rum)('%s: tallene på hjulene passer til sedlen, og alt på listen kan findes', (_, r) => {
    const linjer = r.fund.find((f) => f.objekt === r.laas.seddel)!.laesning!;
    for (const h of r.laas.hjul) expect(taelI(linjer, h.find), h.navn).toBe(h.svar);
    for (const id of r.laas.kraever) expect(r.fund.some((f) => f.ting === id && f.tingNavn), id).toBe(true);
    expect(r.fund.find((f) => f.objekt === r.laas.seddel)!.ting).toBeTruthy();
  });
  it('ingen ting hedder det samme i to rum, for tasken huskes mellem kapitlerne', () => {
    const ting = rum.flatMap(([, r]) => r.fund.flatMap((f) => (f.ting ? [f.ting] : [])));
    expect(new Set(ting).size).toBe(ting.length);
  });
});

describe('Og-ormens forklaringer', () => {
  it.each(ogorm.tekster.map((x) => [x.id, x] as const))('%s har en forklaring til hvert og, der skal blive', (_, x) => {
    expect(x.alene?.length ?? 0).toBe(parseOgTekst(x.tekst).filter((o) => o.ogType === 'b').length);
  });
  it('øveormen har ét sted at klippe og ét og, der skal blive', () => {
    expect(parseOgTekst(ogorm.oevelse).flatMap((o) => o.ogType ?? [])).toEqual(['b', 's']);
  });
});
