import { describe, expect, it } from 'vitest';
import { FAERDIGHEDER } from './faerdigheder';
import { registrerSvar, START_STATUS, type FaerdighedsStatus } from './tilpasning';
import { KODE_LAENGDE, KODE_LAENGDE_V1, KODE_LAENGDE_V2, KODE_LAENGDE_V3, KODE_LAENGDE_V4, KODE_LAENGDE_V5, laesGemmekode, lavGemmekode, normaliserKode } from '../data/gemmekode';
import { gemIndstillinger, gemSpil, hentGemtSpil, hentIndstillinger, nytSpil, STANDARD_AVATAR, STANDARD_INDSTILLINGER, validerGemtSpil } from '../data/gem';
import { lavCsv } from './csv';

describe('tilpasning af sværhedsgrad', () => {
  it('går op efter tre rigtige i første forsøg i træk', () => {
    let s = { ...START_STATUS };
    let h;
    for (let i = 0; i < 3; i++) ({ status: s, haendelse: h } = registrerSvar(s, { rigtigt: true, forsoeg: 1 }));
    expect(h).toBe('op');
    expect(s.niveau).toBe(2);
    expect(s.rigtigeIForsoeg1).toBe(3);
  });

  it('går ikke op, når svaret først er rigtigt i andet forsøg', () => {
    let s = { ...START_STATUS };
    for (let i = 0; i < 5; i++) s = registrerSvar(s, { rigtigt: true, forsoeg: 2 }).status;
    expect(s.niveau).toBe(1);
  });

  it('går ned efter to fejl i træk, men aldrig under 1', () => {
    let s: FaerdighedsStatus = { ...START_STATUS, niveau: 3 };
    s = registrerSvar(s, { rigtigt: false, forsoeg: 1 }).status;
    const r = registrerSvar(s, { rigtigt: false, forsoeg: 2 });
    expect(r.haendelse).toBe('ned');
    expect(r.status.niveau).toBe(2);
    let lav = { ...START_STATUS };
    for (let i = 0; i < 6; i++) lav = registrerSvar(lav, { rigtigt: false, forsoeg: 1 }).status;
    expect(lav.niveau).toBe(1);
    expect(lav.fejl).toBe(6);
  });

  it('går aldrig over 5', () => {
    let s: FaerdighedsStatus = { ...START_STATUS, niveau: 5 };
    for (let i = 0; i < 6; i++) s = registrerSvar(s, { rigtigt: true, forsoeg: 1 }).status;
    expect(s.niveau).toBe(5);
  });
});

describe('gemmekode', () => {
  const spil = nytSpil({ ...STANDARD_AVATAR, hud: 7, haar: 5, tilbehoer: 3 }, { adjektiv: 31, dyr: 4 });
  spil.trin = 9;
  spil.laasteOp = ['toej.kappe', 'tilbehoer.lanterne'];
  spil.faerdigeHistorier = 2;
  spil.faerdigheder['stav.stumme'].niveau = 4;
  spil.faerdigheder['fort.struktur'].niveau = 5;
  const maks = () => 16;

  it('kan læses tilbage til det samme', () => {
    const kode = lavGemmekode(spil);
    expect(kode.replace(/-/g, '')).toHaveLength(KODE_LAENGDE);
    const r = laesGemmekode(kode, maks);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spil.avatar).toEqual(spil.avatar);
    expect(r.spil.avatarnavn).toEqual(spil.avatarnavn);
    expect(r.spil.trin).toBe(9);
    expect(r.spil.laasteOp).toEqual(['toej.kappe', 'tilbehoer.lanterne']);
    expect(r.spil.faerdigeHistorier).toBe(2);
    for (const f of FAERDIGHEDER) expect(r.spil.faerdigheder[f].niveau).toBe(spil.faerdigheder[f].niveau);
  });

  it('tåler små bogstaver, mellemrum og forvekslingstegn', () => {
    const kode = lavGemmekode(spil);
    const rodet = kode.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o').replace(/1/g, 'l');
    expect(normaliserKode(rodet)).toBe(kode.replace(/-/g, ''));
    expect(laesGemmekode(rodet, maks).ok).toBe(true);
  });

  it('fanger en tastefejl i langt de fleste tilfælde', () => {
    const kode = lavGemmekode(spil).replace(/-/g, '');
    const alfabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    let fanget = 0;
    let i = 0;
    for (let pos = 0; pos < kode.length; pos++) {
      for (const t of alfabet) {
        if (t === kode[pos]) continue;
        i++;
        const forkert = kode.slice(0, pos) + t + kode.slice(pos + 1);
        if (!laesGemmekode(forkert, maks).ok) fanget++;
      }
    }
    expect(fanget / i).toBeGreaterThan(0.99);
  });

  it('giver en forståelig fejl ved forkert længde og ugyldige tegn', () => {
    expect(laesGemmekode('ABC', maks)).toEqual({ ok: false, fejl: 'laengde', antal: 3 });
    const r = laesGemmekode('ABC!', maks);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fejl).toBe('tegn');
  });

  it('gemmer hukommelsesskår, Klattens venlighed og vigtige valg (version 2)', () => {
    const s2 = { ...spil, skaar: ['k1a', 'k3b', 'k8b'], venlighed: 5, valg: { 'klatten.hjulpet': 'ja', 'taske.noegle': 'Nøgle' } };
    const r = laesGemmekode(lavGemmekode(s2), maks);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spil.skaar).toEqual(['k1a', 'k3b', 'k8b']);
    expect(r.spil.venlighed).toBe(5);
    // Kun de vigtige valg følger med. Ting fra et escape room gør ikke.
    expect(r.spil.valg).toEqual({ 'klatten.hjulpet': 'ja' });
  });

  it('gemmer de nye avatarvalg (version 5), også valg ud over de gamle grænser', () => {
    const ny = nytSpil(
      { ...STANDARD_AVATAR, haar: 11, haarfarve: 10, hoved: 6, toej: 7, bukser: 5, sko: 7, ansigt: 3, oejenfarve: 2, taske: 2 },
      { adjektiv: 3, dyr: 3 },
    );
    const r = laesGemmekode(lavGemmekode(ny), maks);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spil.avatar).toEqual(ny.avatar);
  });

  it('et gemt spil fra før de nye avatardele kan stadig hentes', () => {
    const gammel = JSON.parse(JSON.stringify(nytSpil(STANDARD_AVATAR, { adjektiv: 1, dyr: 1 })));
    for (const d of ['bukser', 'sko', 'ansigt', 'oejenfarve', 'taske']) delete gammel.avatar[d];
    const spil = validerGemtSpil(gammel);
    expect(spil?.avatar).toEqual(STANDARD_AVATAR);
  });

  it('gemmer den valgte spillerfigur (version 6)', () => {
    for (let figur = 0; figur < 6; figur++) {
      const ny = nytSpil({ ...STANDARD_AVATAR, figur }, { adjektiv: 1, dyr: 2 });
      const r = laesGemmekode(lavGemmekode(ny), maks);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.spil.avatar.figur).toBe(figur);
    }
  });

  it('kan stadig læse en kode fra version 5, og figuren får standardvalget', () => {
    // Lavet med gemmekoden fra før version 6 (12. december 2026): kapitel 4, trin 3.
    const r = laesGemmekode('N0C8-D414-GG00-0000-0000-0000-0000-0000-020C-4QM', maks);
    expect(KODE_LAENGDE_V5).toBe(39);
    expect(KODE_LAENGDE).toBe(40);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spil.kapitel).toBe(4);
    expect(r.spil.trin).toBe(3);
    expect(r.spil.avatar).toEqual({ ...STANDARD_AVATAR, haar: 9, sko: 3, taske: 2, figur: 0 });
  });

  it('kan stadig læse en kode fra version 4, og de nye dele får standardvalget', () => {
    // Lavet med gemmekoden fra før version 5 (14. november 2026).
    const r = laesGemmekode('GRMH-6VFV-BQ00-0000-0000-0000-C000-0000-00NK', maks);
    expect(KODE_LAENGDE_V4).toBe(36);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spil.kapitel).toBe(3);
    expect(r.spil.trin).toBe(5);
    expect(r.spil.avatar).toEqual({
      ...STANDARD_AVATAR,
      hud: 5, krop: 2, oejne: 3, mund: 1, haar: 7, haarfarve: 6, hoved: 3, hovedfarve: 2, toej: 3, toejfarve: 5, tilbehoer: 3,
    });
    expect(r.spil.laasteOp).toEqual(['toej.kappe', 'tilbehoer.lanterne']);
  });

  it('kan stadig læse en gammel kode fra version 1', () => {
    // Lavet med gemmekoden fra før version 2: kapitel 2, trin 9, kappe og lanterne låst op.
    const r = laesGemmekode('4H7W-KM54-GKC0-0000-0000-0000-C42R', maks);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(KODE_LAENGDE_V1).toBe(28);
    expect(r.spil.kapitel).toBe(2);
    expect(r.spil.trin).toBe(9);
    expect(r.spil.avatar.hud).toBe(7);
    expect(r.spil.laasteOp).toEqual(['toej.kappe', 'tilbehoer.lanterne']);
    expect(r.spil.faerdigheder['stav.stumme'].niveau).toBe(4);
    expect(r.spil.skaar).toEqual([]);
    expect(r.spil.venlighed).toBe(0);
  });

  it('kan stadig læse en kode fra version 2', () => {
    // Lavet med gemmekoden fra før version 3 (9. november 2026): kapitel 3, trin 11, skår k3a, venlighed 2.
    const r = laesGemmekode('8SCC-KM04-GG00-0000-0001-G000-0000-G80G-X6', () => 20);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(KODE_LAENGDE_V2).toBe(34);
    expect(r.spil.kapitel).toBe(3);
    expect(r.spil.trin).toBe(11);
    expect(r.spil.skaar).toEqual(['k3a']);
    expect(r.spil.venlighed).toBe(2);
    expect(r.spil.valg).toEqual({ 'klatten.hjulpet': 'ja' });
    expect(r.spil.faerdigheder['laes.ordforraad'].niveau).toBe(4);
  });

  it('gemmer slutningens valg fra kapitel 8 (version 4)', () => {
    const valg = { 'aeseloere.tilgivet': 'ja', 'slut.sted.haefte': 'ja', 'slut.hvem.os': 'ja', 'slut.ogsaa.ny': 'ja', 'skygge.navn.fnug': 'ja', 'taske.noegle': 'Nøgle' };
    const r = laesGemmekode(lavGemmekode({ ...spil, valg }), maks);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spil.valg).toEqual({ 'aeseloere.tilgivet': 'ja', 'slut.sted.haefte': 'ja', 'slut.hvem.os': 'ja', 'slut.ogsaa.ny': 'ja', 'skygge.navn.fnug': 'ja' });
    // Uden valg i slutningen kommer der heller ingen med tilbage.
    const r2 = laesGemmekode(lavGemmekode({ ...spil, valg: { 'slut.hvem.laesere': 'ja' } }), maks);
    expect(r2.ok && r2.spil.valg).toEqual({ 'slut.hvem.laesere': 'ja' });
  });

  it('hver mulighed i slutningens valg kan gemmes og læses tilbage', async () => {
    const { SLUT_VALG } = await import('./taske');
    for (const g of SLUT_VALG) {
      expect(g.muligheder.length + 1).toBeLessThanOrEqual(2 ** g.bits);
      for (const m of g.muligheder) {
        const r = laesGemmekode(lavGemmekode({ ...spil, valg: { [`${g.gruppe}.${m}`]: 'ja' } }), maks);
        expect(r.ok && r.spil.valg, `${g.gruppe}.${m}`).toEqual({ [`${g.gruppe}.${m}`]: 'ja' });
      }
    }
  });

  it('kan stadig læse en kode fra version 3', () => {
    // Lavet med gemmekoden fra før version 4 (10. november 2026): kapitel 8, trin 5, tre skår, venlighed 3, Æseløre tilgivet.
    // Slutningens valg (slut.sted.dig) var med i spillet, men ikke i koden.
    const r = laesGemmekode('E0MW-9M04-GG00-0000-0000-0000-004G-GC24-DH', () => 20);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(KODE_LAENGDE_V3).toBe(34);
    expect(r.spil.kapitel).toBe(8);
    expect(r.spil.trin).toBe(5);
    expect(r.spil.skaar).toEqual(['k3a', 'k5b', 'k7a']);
    expect(r.spil.venlighed).toBe(3);
    expect(r.spil.valg).toEqual({ 'aeseloere.tilgivet': 'ja' });
    expect(r.spil.faerdigheder['laes.rim'].niveau).toBe(3);
    expect(r.spil.avatar.hud).toBe(3);
  });

  it('afviser en kode med et trin, der ikke findes', () => {
    const kode = lavGemmekode(spil);
    expect(laesGemmekode(kode, () => 3)).toEqual({ ok: false, fejl: 'indhold' });
  });
});

describe('gemt spil', () => {
  it('gemmer og henter fra lageret', () => {
    const lager = new Map<string, string>();
    const fake = {
      getItem: (k: string) => lager.get(k) ?? null,
      setItem: (k: string, v: string) => void lager.set(k, v),
      removeItem: (k: string) => void lager.delete(k),
    } as unknown as Storage;
    const spil = nytSpil(STANDARD_AVATAR, { adjektiv: 1, dyr: 2 });
    spil.faerdigheder['stav.stumme'].fejl = 3;
    expect(gemSpil(spil, fake)).toBe(true);
    expect(hentGemtSpil(fake)).toEqual(spil);
  });

  it('afviser ødelagte data', () => {
    expect(validerGemtSpil(null)).toBeNull();
    expect(validerGemtSpil({ version: 2 })).toBeNull();
    const spil = nytSpil(STANDARD_AVATAR, { adjektiv: 1, dyr: 2 }) as unknown as Record<string, unknown>;
    expect(validerGemtSpil({ ...spil, avatar: { ...STANDARD_AVATAR, hud: 99 } })).toBeNull();
  });

  it('overlever et lager, der kaster fejl', () => {
    const ondt = {
      getItem: () => {
        throw new Error('nej');
      },
      setItem: () => {
        throw new Error('nej');
      },
    } as unknown as Storage;
    expect(hentGemtSpil(ondt)).toBeNull();
    expect(gemSpil(nytSpil(STANDARD_AVATAR, { adjektiv: 0, dyr: 0 }), ondt)).toBe(false);
  });
});

describe('rumklang', () => {
  const lager = () => {
    const d = new Map<string, string>();
    return { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => void d.set(k, v) } as unknown as Storage;
  };
  it('er slået til fra start, og et fravalg huskes', () => {
    const l = lager();
    expect(hentIndstillinger(l).rumklang).toBe(true);
    gemIndstillinger({ ...STANDARD_INDSTILLINGER, rumklang: false }, l);
    expect(hentIndstillinger(l).rumklang).toBe(false);
  });
});

describe('CSV', () => {
  it('har BOM, semikolon og én linje pr. færdighed', () => {
    const spil = nytSpil(STANDARD_AVATAR, { adjektiv: 0, dyr: 0 });
    const csv = lavCsv(spil, 'Modig Ugle', (id) => id, ['Færdighed', 'Niveau', 'Rigtige', 'Fejl']);
    expect(csv.startsWith('﻿')).toBe(true);
    const linjer = csv.trim().split('\r\n');
    expect(linjer).toHaveLength(FAERDIGHEDER.length + 1);
    expect(linjer[1]).toBe('Modig Ugle;stav.stumme;1;0;0');
  });
});
