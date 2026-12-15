/**
 * Kampscenen (3. november 2026): en slette set skråt fra siden, væsner til venstre og holdet til højre.
 * 320 x 180 som resten af spillet. Tegnes én gang pr. kamp. Ingen bogstaver (docs/grafik.md).
 */
import { blegt, halvtTegnet, hash, linjeretPapir, lerred, sne, tegnkortTilLerred } from './lerred';
import { granMedSne } from './rimbjerg';
import { papirtrae, type Tegnkort } from './sprites';

export const KAMP_B = 320;
export const KAMP_H = 180;

const hx = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x: number, y: number) => BAYER[(y % 4) * 4 + (x % 4)] / 16;

const HIMMEL = ['#c9dcf2', '#f3ead2'].map(hx);
const HIMMEL_MOERK = ['#2a2f48', '#3a3560', '#4f4a57'].map(hx);
const GRAES = ['#3d7a57', '#468a60', '#356c4d', '#4f9467'].map(hx);
const STRAA = hx('#5aa572');
const LYSNING = ['#4f9467', '#5aa572'].map(hx);
const SKYGGE = hx('#24503a');
const HORISONT = 74;

/** Baggrunden. moerk giver en truende himmel (uhygge), mild en lysere udgave. */
/**
 * Kampbaggrunde fra Gemini-appen (8. december 2026) i `public/kamp/`, farvet om til paletten.
 * Temaer, der ikke står her, tegnes stadig af tegnKampBaggrund.
 */
export const KAMP_GEMINI = ['pennedal', 'viskeskov', 'rimbjerg', 'arkiv', 'blaeksoe', 'halve', 'siden', 'dybet'] as const;
export const kampBillede = (tema: string): string | null =>
  (KAMP_GEMINI as readonly string[]).includes(tema) ? `${import.meta.env.BASE_URL}kamp/${tema}.png` : null;

export function tegnKampBaggrund(tema: string, moerk: boolean): HTMLCanvasElement {
  const c = lerred(KAMP_B, KAMP_H);
  const g = c.getContext('2d')!;
  const d = g.createImageData(KAMP_B, KAMP_H);
  const p = d.data;
  const saet = (x: number, y: number, f: [number, number, number]) => {
    const i = (y * KAMP_B + x) * 4;
    p[i] = f[0];
    p[i + 1] = f[1];
    p[i + 2] = f[2];
    p[i + 3] = 255;
  };
  if (tema === 'arkiv') return tegnArkivKamp(c, moerk);
  if (tema === 'blaeksoe') return tegnBlaeksoeKamp(c, moerk);
  if (tema === 'dybet') return tegnDybetKamp(c, moerk);
  const himmel = moerk ? HIMMEL_MOERK : HIMMEL;
  for (let y = 0; y < KAMP_H; y++)
    for (let x = 0; x < KAMP_B; x++) {
      if (y < HORISONT) {
        // Bånd med dither imellem, ingen bløde overgange.
        const t = (y / HORISONT) * (himmel.length - 1);
        const a = Math.floor(t);
        saet(x, y, himmel[Math.min(himmel.length - 1, a + (t - a > bay(x, y) ? 1 : 0))]);
        continue;
      }
      // Græs med en lysere lysning i midten, hvor kampen står.
      const dx = (x - 160) / 150;
      const dy = (y - 128) / 42;
      const lysning = dx * dx + dy * dy < 1;
      const h = hash(x, y);
      let f = GRAES[Math.floor(h * GRAES.length) % GRAES.length];
      if (lysning) f = LYSNING[(h > 0.55 ? 1 : 0) as 0 | 1];
      if (!lysning && h > 0.93) f = STRAA;
      if (y > 168 && bay(x, y) < (y - 168) / 14) f = SKYGGE;
      saet(x, y, f);
    }
  g.putImageData(d, 0, 0);
  // Rimbjerget: sne i stedet for græs, og graner med sne langs horisonten.
  const bjerg = tema === 'rimbjerg';
  if (bjerg) sne(c);
  // Papirtræer langs horisonten.
  for (let i = 0; i < 14; i++) {
    const h = 22 + Math.floor(hash(i, 7) * 12);
    const trae = tegnkortTilLerred(bjerg ? granMedSne(h) : papirtrae(h));
    g.drawImage(trae, Math.round(i * 24 - 6 + hash(i, 3) * 10), HORISONT + 6 - trae.height);
  }
  if (tema === 'viskeskov') blegt(c, moerk ? 0.25 : 0.5);
  if (tema === 'halve') halvtTegnet(c, 0.4);
  if (tema === 'siden') linjeretPapir(c);
  return c;
}

/**
 * Kampen i Fodnoternes kælder (kapitel 5): et stengulv med en lyskreds i midten og reoler langs den bagerste væg.
 * moerk gør væggen mørkere (uhygge).
 */
function tegnArkivKamp(c: HTMLCanvasElement, moerk: boolean): HTMLCanvasElement {
  const g = c.getContext('2d')!;
  const d = g.createImageData(KAMP_B, KAMP_H);
  const p = d.data;
  const VAEG = (moerk ? ['#070912', '#1b1b24'] : ['#2a2f48', '#3a3560']).map(hx);
  const STEN = ['#4f4a57', '#5b5663', '#3a3560'].map(hx);
  const LYS = ['#6a6487', '#7a7468'].map(hx);
  const FUGE = hx('#222222');
  const RYGGE = ['#7a2e1f', '#28467c', '#356c4d', '#8a7656', '#603979'].map(hx);
  for (let y = 0; y < KAMP_H; y++)
    for (let x = 0; x < KAMP_B; x++) {
      const i = (y * KAMP_B + x) * 4;
      let f: [number, number, number];
      if (y < HORISONT) {
        // Reoler: hylder hver 12. pixel med bogrygge, mørke stolper imellem.
        const stolpe = x % 64 < 3;
        const hylde = y % 12 >= 10;
        if (stolpe || hylde || y < 8) f = VAEG[0];
        else {
          const bog = Math.floor(x / 3);
          const top = 1 + Math.floor(hash(bog, Math.floor(y / 12)) * 4);
          f = y % 12 < top ? VAEG[1] : x % 3 === 0 ? VAEG[0] : RYGGE[Math.floor(hash(bog, 3 + Math.floor(y / 12)) * RYGGE.length) % RYGGE.length];
        }
      } else {
        // Stenfliser med fuger og en lyskreds, hvor kampen står.
        const dx = (x - 160) / 150;
        const dy = (y - 128) / 42;
        const lys = dx * dx + dy * dy < 1;
        const raekke = Math.floor((y - HORISONT) / 10);
        const fuge = (y - HORISONT) % 10 === 9 || (x + raekke * 8) % 20 === 0;
        const h = hash(x, y);
        f = fuge ? FUGE : lys ? LYS[h > 0.6 ? 1 : 0] : STEN[Math.floor(h * STEN.length) % STEN.length];
        if (y > 168 && bay(x, y) < (y - 168) / 14) f = FUGE;
      }
      p[i] = f[0];
      p[i + 1] = f[1];
      p[i + 2] = f[2];
      p[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  return c;
}

/**
 * Kampen ved Blæksøen (kapitel 6): aftenhimmel, en sort sø med violette glimt langs horisonten og en græsbred,
 * hvor kampen står. moerk gør himlen mørkere (uhygge).
 */
function tegnBlaeksoeKamp(c: HTMLCanvasElement, moerk: boolean): HTMLCanvasElement {
  const g = c.getContext('2d')!;
  const d = g.createImageData(KAMP_B, KAMP_H);
  const p = d.data;
  const HIMMEL_AFTEN = (moerk ? ['#1a1e36', '#2a2f48', '#3a3560'] : ['#2a2f48', '#3a3560', '#6a6487']).map(hx);
  const SOE = ['#070912', '#1b1b24'].map(hx);
  const GLIMT = hx('#6a6487');
  const BRED = hx('#1a1e36');
  const SOE_BUND = HORISONT + 26;
  for (let y = 0; y < KAMP_H; y++)
    for (let x = 0; x < KAMP_B; x++) {
      const i = (y * KAMP_B + x) * 4;
      let f: [number, number, number];
      if (y < HORISONT) {
        const t = (y / HORISONT) * (HIMMEL_AFTEN.length - 1);
        const a = Math.floor(t);
        f = HIMMEL_AFTEN[Math.min(HIMMEL_AFTEN.length - 1, a + (t - a > bay(x, y) ? 1 : 0))];
      } else if (y < SOE_BUND) {
        f = SOE[hash(x >> 2, y >> 1) < 0.5 ? 0 : 1];
        if (hash(Math.floor(x / 5), y) > 0.94) f = GLIMT;
        if (y === SOE_BUND - 1 || y === SOE_BUND - 2) f = BRED;
      } else {
        const dx = (x - 160) / 150;
        const dy = (y - 128) / 42;
        const lysning = dx * dx + dy * dy < 1;
        const h = hash(x, y);
        f = GRAES[Math.floor(h * GRAES.length) % GRAES.length];
        if (lysning) f = LYSNING[(h > 0.55 ? 1 : 0) as 0 | 1];
        if (!lysning && h > 0.97) f = SOE[0];
        if (y > 168 && bay(x, y) < (y - 168) / 14) f = SKYGGE;
      }
      p[i] = f[0];
      p[i + 1] = f[1];
      p[i + 2] = f[2];
      p[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  return c;
}

/**
 * Kampen i Blækdybet (14. november 2026): bunden af et hav af blæk. Mørk violet over en blank blækflade med en blød
 * lysplet, hvor kampen står, dryp fra loftet og blege lysfnug, der svæver. Ingen bogstaver. moerk gør det dybere.
 */
function tegnDybetKamp(c: HTMLCanvasElement, moerk: boolean): HTMLCanvasElement {
  const g = c.getContext('2d')!;
  const d = g.createImageData(KAMP_B, KAMP_H);
  const p = d.data;
  const DYB = (moerk ? ['#070912', '#1b1b24', '#1a1e36'] : ['#070912', '#1a1e36', '#2a2f48']).map(hx);
  const FLADE = ['#070912', '#1b1b24'].map(hx);
  const SPEJL = ['#2a2f48', '#3a3560'].map(hx);
  const LYS = ['#3a3560', '#6a6487'].map(hx);
  const KANT = hx('#6a6487');
  const BUND = HORISONT + 4;
  for (let y = 0; y < KAMP_H; y++)
    for (let x = 0; x < KAMP_B; x++) {
      const i = (y * KAMP_B + x) * 4;
      let f: [number, number, number];
      if (y < BUND) {
        // Dybet: fire bånd med dither, mørkest øverst.
        const t = (y / BUND) * (DYB.length - 1);
        const a = Math.floor(t);
        f = DYB[Math.min(DYB.length - 1, a + (t - a > bay(x, y) ? 1 : 0))];
      } else {
        // Blækfladen: mørk og blank, med vandrette striber af genskin og en lysplet i midten.
        const dx = (x - 160) / 140;
        const dy = (y - 130) / 36;
        const r = dx * dx + dy * dy;
        const stribe = hash(Math.floor(x / 9), y) > 0.9 && (y - BUND) % 3 === 0;
        f = FLADE[hash(x >> 3, y >> 1) < 0.5 ? 0 : 1];
        if (stribe) f = SPEJL[0];
        if (r < 1) f = r < 0.45 ? LYS[bay(x, y) < 0.5 ? 1 : 0] : bay(x, y) < 1 - r ? LYS[0] : stribe ? SPEJL[1] : SPEJL[0];
        if (y === BUND) f = KANT;
        if (y > 168 && bay(x, y) < (y - 168) / 14) f = FLADE[0];
      }
      p[i] = f[0];
      p[i + 1] = f[1];
      p[i + 2] = f[2];
      p[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  // Dryp fra loftet: tynde, mørke tråde med en dråbe for enden.
  g.fillStyle = '#070912';
  for (let i = 0; i < 18; i++) {
    const x = Math.round(hash(i, 11) * (KAMP_B - 4)) + 2;
    const l = 4 + Math.floor(hash(i, 5) * 22);
    g.fillRect(x, 0, 1, l);
    g.fillRect(x - 1, l, 3, 2);
    g.fillRect(x, l + 2, 1, 1);
  }
  // Blege lysfnug, der svæver i dybet (som plankton).
  for (let i = 0; i < 40; i++) {
    const x = Math.round(hash(i, 23) * KAMP_B);
    const y = Math.round(10 + hash(i, 29) * (BUND - 14));
    g.fillStyle = i % 3 === 0 ? '#b9bfcf' : '#7b4bb3';
    g.fillRect(x, y, 1, 1);
  }
  return c;
}

/** Markøren: en gylden pennespids, der peger på det valgte væsen (9 x 7). */
export const MARKOER: Tegnkort = {
  raekker: ['KKKK.....', 'KyYYKK...', 'KYYYYYKK.', 'KYYkkkkYK', 'KYYYYYKK.', 'KyYYKK...', 'KKKK.....'],
  palet: { K: '#222222', Y: '#f0c45a', y: '#ffe9a8', k: '#7a2e1f' },
};

/** Pladsen til hvert væsen (venstre side) og hvert medlem af holdet (højre side), som fodpunkt i 320 x 180. */
/**
 * Pladserne på scenen (320 x 180). Holdet står til venstre og væsnerne til højre (Henrik, 10. november 2026).
 */
export const FJENDE_PLADS: [number, number][][] = [
  [[244, 130]],
  // Ingen væsner nede til højre, hvor menuen står (13. november 2026).
  // Rykket fra hinanden 15. december 2026, så et navneskilt ikke dækker et andet væsens ansigt.
  [[274, 114], [190, 138]],
  [[232, 98], [290, 108], [180, 142]],
];
export const HOLD_PLADS: [number, number][] = [
  [96, 114],
  [52, 136],
  [98, 162],
  // Klatten (kapitel 6) står yderst til venstre.
  [28, 166],
];
