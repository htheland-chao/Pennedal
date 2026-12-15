import { FAERDIGHEDER, OPLAASNINGER } from '../engine/faerdigheder';
import { AVATAR_DELE, AVATAR_GRAENSER, nytSpil, STANDARD_AVATAR, type Avatar, type GemtSpil } from './gem';
import { MAKS_VENLIGHED, SKAAR, SLUT_VALG, VIGTIGE_VALG } from '../engine/taske';
import type { Niveau } from '../engine/tilpasning';

/**
 * Gemmekoden pakker det vigtigste fra et gemt spil ind i en kort kode.
 * Alfabetet er Crockford base32. Det har ikke bogstaverne I, L, O og U,
 * og hvis eleven taster O, I eller L, læses de som 0 og 1.
 * De sidste to tegn er et kontroltal, der fanger tastefejl.
 *
 * Version 2 (31. oktober 2026) har også hukommelsesskår, Klattens venlighed og vigtige valg.
 * Tasken står ikke i koden, den regnes ud fra kapitel og trin (se taske.ts).
 * Version 4 (10. november 2026) har også slutningens valg fra kapitel 8, så de følger med til en anden computer.
 * Version 5 (14. november 2026) har flere avatarvalg og nye avatardele. De gamle avatarfelter har samme bredde
 * som før. Et valg ud over den gamle bredde gemmes i et ekstra felt til sidst (de høje bit).
 * Version 6 (12. december 2026) har også den færdige figur fra Gemini (avatar.figur).
 * Koder fra ældre versioner kan stadig læses. Versionen står i de første 3 bit.
 */
const ALFABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const VERSION = 6;
/** Færdighederne, der fandtes i version 1 og 2. Nye færdigheder kommer med i version 3 og frem, til sidst i koden. */
const FAERDIGHEDER_V1 = FAERDIGHEDER.slice(0, 19);
const KONTROL_TEGN = 2;

function bitsTil(antal: number): number {
  return Math.max(1, Math.ceil(Math.log2(antal)));
}

type Felt = { navn: string; bits: number };

/** Avatardelene og antallet af valg, som de var i version 1 til 4. Må aldrig ændres, ellers kan gamle koder ikke læses. */
const AVATAR_V1: [keyof Avatar, number][] = [
  ['hud', 8],
  ['krop', 3],
  ['oejne', 4],
  ['mund', 4],
  ['haar', 8],
  ['haarfarve', 8],
  ['hoved', 4],
  ['hovedfarve', 8],
  ['toej', 4],
  ['toejfarve', 8],
  ['tilbehoer', 4],
];
const LAV_BITS = Object.fromEntries(AVATAR_V1.map(([d, n]) => [d, bitsTil(n)])) as Partial<Record<keyof Avatar, number>>;

const FELTER_V1: Felt[] = [
  { navn: 'version', bits: 3 },
  { navn: 'kapitel', bits: 4 },
  { navn: 'trin', bits: 6 },
  { navn: 'adjektiv', bits: 5 },
  { navn: 'dyr', bits: 5 },
  ...AVATAR_V1.map(([d, n]) => ({ navn: `avatar.${d}`, bits: bitsTil(n) })),
  ...FAERDIGHEDER_V1.map((f) => ({ navn: `f.${f}`, bits: 3 })),
  { navn: 'oplaasninger', bits: 16 },
  { navn: 'historier', bits: 6 },
];

/** Version 2: alt fra version 1 og derefter de nye felter. Nye felter kommer kun til sidst. */
const FELTER_V2: Felt[] = [
  ...FELTER_V1,
  { navn: 'skaar', bits: SKAAR.length },
  { navn: 'venlighed', bits: 3 },
  { navn: 'valg', bits: 8 },
];

/**
 * Version 3 (9. november 2026, kapitel 4): alt fra version 2 og derefter de færdigheder, der er kommet til
 * efter version 2 (laes.rim og frem). Kommer der flere færdigheder, laves en ny version på samme måde.
 */
const FELTER_V3: Felt[] = [...FELTER_V2, ...FAERDIGHEDER.slice(FAERDIGHEDER_V1.length).map((f) => ({ navn: `f.${f}`, bits: 3 }))];

/** Version 4 (10. november 2026, kapitel 8): alt fra version 3 og derefter slutningens valg, ét felt pr. gruppe. */
const FELTER_V4: Felt[] = [...FELTER_V3, ...SLUT_VALG.map((g) => ({ navn: g.gruppe, bits: g.bits }))];

/** De nye avatardele i version 5. Må aldrig ændres, ellers kan gamle koder ikke læses. */
const AVATAR_V5_NYE: [keyof Avatar, number][] = [
  ['bukser', 8],
  ['sko', 8],
  ['ansigt', 4],
  ['oejenfarve', 4],
  ['taske', 3],
];

/**
 * Version 5 (14. november 2026): alt fra version 4 og derefter de høje bit for avatardele med flere valg end før,
 * og til sidst de nye avatardele.
 */
const FELTER_V5: Felt[] = [
  ...FELTER_V4,
  ...AVATAR_V1.filter(([d]) => AVATAR_GRAENSER[d] > 2 ** LAV_BITS[d]!).map(([d]) => ({
    navn: `avatar.${d}.hoej`,
    bits: bitsTil(Math.ceil(AVATAR_GRAENSER[d] / 2 ** LAV_BITS[d]!)),
  })),
  ...AVATAR_V5_NYE.map(([d, n]) => ({ navn: `avatar.${d}`, bits: bitsTil(n) })),
];

/** Version 6 (12. december 2026): alt fra version 5 og derefter den færdige figur. */
const FELTER_V6: Felt[] = [...FELTER_V5, { navn: 'avatar.figur', bits: bitsTil(AVATAR_GRAENSER.figur) }];

/** Felterne i hver version. Versionen står i de første 3 bit, så den kan læses, før resten er kendt. */
const FELTER: Record<number, Felt[]> = { 1: FELTER_V1, 2: FELTER_V2, 3: FELTER_V3, 4: FELTER_V4, 5: FELTER_V5, 6: FELTER_V6 };
const NYESTE = FELTER[VERSION];
const tegnFor = (felter: Felt[]) => Math.ceil(felter.reduce((s, f) => s + f.bits, 0) / 5);
const DATA_TEGN = tegnFor(NYESTE);
export const KODE_LAENGDE = DATA_TEGN + KONTROL_TEGN;
/** Længden på gamle koder (version 1 og 2). De kan stadig læses. */
export const KODE_LAENGDE_V1 = tegnFor(FELTER_V1) + KONTROL_TEGN;
export const KODE_LAENGDE_V2 = tegnFor(FELTER_V2) + KONTROL_TEGN;
export const KODE_LAENGDE_V3 = tegnFor(FELTER_V3) + KONTROL_TEGN;
export const KODE_LAENGDE_V4 = tegnFor(FELTER_V4) + KONTROL_TEGN;
export const KODE_LAENGDE_V5 = tegnFor(FELTER_V5) + KONTROL_TEGN;

function kontrol(tegn: string): string {
  // FNV-1a, 32 bit. Vi bruger 10 bit = 2 tegn.
  let h = 0x811c9dc5;
  for (let i = 0; i < tegn.length; i++) {
    h ^= tegn.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const v = h & 0x3ff;
  return ALFABET[v >> 5] + ALFABET[v & 31];
}

export function lavGemmekode(spil: GemtSpil): string {
  const vaerdier: Record<string, number> = {
    version: VERSION,
    kapitel: spil.kapitel,
    trin: spil.trin,
    adjektiv: spil.avatarnavn.adjektiv,
    dyr: spil.avatarnavn.dyr,
    oplaasninger: OPLAASNINGER.reduce((m, id, i) => (spil.laasteOp.includes(id) ? m | (1 << i) : m), 0),
    historier: Math.min(63, spil.faerdigeHistorier),
    skaar: SKAAR.reduce((m, id, i) => (spil.skaar.includes(id) ? m | (1 << i) : m), 0),
    venlighed: Math.max(0, Math.min(MAKS_VENLIGHED, spil.venlighed)),
    valg: VIGTIGE_VALG.reduce((m, id, i) => (spil.valg[id] ? m | (1 << i) : m), 0),
  };
  for (const d of AVATAR_DELE) {
    const lav = LAV_BITS[d];
    if (lav === undefined) vaerdier[`avatar.${d}`] = spil.avatar[d];
    else {
      vaerdier[`avatar.${d}`] = spil.avatar[d] & (2 ** lav - 1);
      vaerdier[`avatar.${d}.hoej`] = spil.avatar[d] >> lav;
    }
  }
  for (const f of FAERDIGHEDER) vaerdier[`f.${f}`] = spil.faerdigheder[f].niveau - 1;
  // Slutningens valg: nummeret på den valgte mulighed i gruppen, 0 når der ikke er valgt.
  for (const g of SLUT_VALG) vaerdier[g.gruppe] = g.muligheder.findIndex((m) => spil.valg[`${g.gruppe}.${m}`] === 'ja') + 1;

  let bits = '';
  for (const felt of NYESTE) {
    const v = vaerdier[felt.navn];
    if (v < 0 || v >= 2 ** felt.bits) throw new Error(`Værdien for ${felt.navn} er uden for området`);
    bits += v.toString(2).padStart(felt.bits, '0');
  }
  bits = bits.padEnd(DATA_TEGN * 5, '0');
  let data = '';
  for (let i = 0; i < bits.length; i += 5) data += ALFABET[parseInt(bits.slice(i, i + 5), 2)];
  const kode = data + kontrol(data);
  return kode.match(/.{1,4}/g)!.join('-');
}

export type LaesResultat =
  | { ok: true; spil: GemtSpil }
  | { ok: false; fejl: 'laengde'; antal: number }
  | { ok: false; fejl: 'tegn'; tegn: string }
  | { ok: false; fejl: 'kontrol' }
  | { ok: false; fejl: 'indhold' };

export function normaliserKode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[\s\-_.]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

export function laesGemmekode(input: string, maksTrin: (kapitel: number) => number): LaesResultat {
  const kode = normaliserKode(input);
  for (const t of kode) {
    if (!ALFABET.includes(t)) return { ok: false, fejl: 'tegn', tegn: t };
  }
  const laengder = Object.values(FELTER).map((f) => tegnFor(f) + KONTROL_TEGN);
  if (!laengder.includes(kode.length)) return { ok: false, fejl: 'laengde', antal: kode.length };
  // Versionen står i de første 3 bit af første tegn.
  const version = ALFABET.indexOf(kode[0]) >> 2;
  const felter = FELTER[version];
  if (!felter || tegnFor(felter) + KONTROL_TEGN !== kode.length) return { ok: false, fejl: kode.length === KODE_LAENGDE ? 'kontrol' : 'indhold' };
  const gammel = version === 1;
  const dataTegn = tegnFor(felter);
  const data = kode.slice(0, dataTegn);
  if (kontrol(data) !== kode.slice(dataTegn)) return { ok: false, fejl: 'kontrol' };

  let bits = '';
  for (const t of data) bits += ALFABET.indexOf(t).toString(2).padStart(5, '0');
  const v: Record<string, number> = {};
  let pos = 0;
  for (const felt of felter) {
    v[felt.navn] = parseInt(bits.slice(pos, pos + felt.bits), 2);
    pos += felt.bits;
  }
  if (v.version !== version) return { ok: false, fejl: 'indhold' };
  // Ubrugte bit til sidst skal være 0, ellers er koden ikke lavet af spillet.
  if (/1/.test(bits.slice(pos))) return { ok: false, fejl: 'indhold' };
  if (v.kapitel < 1) return { ok: false, fejl: 'indhold' };
  const maks = maksTrin(v.kapitel);
  if (maks < 0 || v.trin > maks) return { ok: false, fejl: 'indhold' };

  const avatar = {} as Avatar;
  for (const d of AVATAR_DELE) {
    const lav = LAV_BITS[d];
    // En del, der ikke fandtes i kodens version, får standardvalget.
    if (v[`avatar.${d}`] === undefined) {
      avatar[d] = STANDARD_AVATAR[d];
      continue;
    }
    const x = lav === undefined ? v[`avatar.${d}`] : v[`avatar.${d}`] + ((v[`avatar.${d}.hoej`] ?? 0) << lav);
    if (x >= AVATAR_GRAENSER[d]) return { ok: false, fejl: 'indhold' };
    avatar[d] = x;
  }
  const spil = nytSpil(avatar, { adjektiv: v.adjektiv, dyr: v.dyr });
  spil.kapitel = v.kapitel;
  spil.trin = v.trin;
  spil.faerdigeHistorier = v.historier;
  spil.laasteOp = OPLAASNINGER.filter((_, i) => (v.oplaasninger & (1 << i)) !== 0);
  if (!gammel) {
    spil.skaar = SKAAR.filter((_, i) => (v.skaar & (1 << i)) !== 0);
    spil.venlighed = v.venlighed;
    for (const [i, id] of VIGTIGE_VALG.entries()) if (v.valg & (1 << i)) spil.valg[id] = 'ja';
    // Ubrugte bit skal være 0, ellers er koden ikke lavet af spillet.
    if (v.valg >> VIGTIGE_VALG.length) return { ok: false, fejl: 'indhold' };
  }
  for (const g of SLUT_VALG) {
    const nr = v[g.gruppe];
    // Gruppen fandtes ikke i kodens version, eller der er ikke valgt endnu.
    if (nr === undefined || nr === 0) continue;
    if (nr > g.muligheder.length) return { ok: false, fejl: 'indhold' };
    spil.valg[`${g.gruppe}.${g.muligheder[nr - 1]}`] = 'ja';
  }
  for (const f of FAERDIGHEDER) {
    // Færdigheder, der ikke fandtes i kodens version, starter på niveau 1 (som i et nyt spil).
    if (v[`f.${f}`] === undefined) continue;
    const n = v[`f.${f}`] + 1;
    if (n > 5) return { ok: false, fejl: 'indhold' };
    spil.faerdigheder[f].niveau = n as Niveau;
  }
  return { ok: true, spil };
}
