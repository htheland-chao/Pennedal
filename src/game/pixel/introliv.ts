/**
 * De levende billeder i startmenuen og introen (Henrik, 16. december 2026). Lagene er klippet ud af Gemini-billederne
 * med scripts/intro-lag.mjs og ligger i public/intro/liv/. Hver funktion tegner ét øjeblik: `t` er sekunder, siden
 * scenen startede. Introen afslører intet (docs/historie.md): man ser aldrig, hvad der ligger i skufferne.
 */
import { INTRO_B, INTRO_H } from './intro';
import { hash } from './lerred';
import { bloed, forloeb, kasse, klip, stoev, tegnLag, type Lag } from './lagtegning';

type G = CanvasRenderingContext2D;
const rod = import.meta.env.BASE_URL;
const liv = (navn: string) => `${rod}intro/liv/${navn}.png`;

/** Billederne til hver scene. Navnene er dem, tegnefunktionerne bruger. */
export const TITEL_LAG = { bund: liv('titel-bund'), skygge: liv('titel-skygge'), blyant: liv('titel-blyant') };
export const RUM_LAG = {
  aaben: liv('rum-aaben'),
  halv: liv('rum-halv'),
  lukket: liv('rum-lukket'),
  ark1: liv('rum-ark1'),
  ark2: liv('rum-ark2'),
  ark3: liv('rum-ark3'),
};
export const LAND_LAG = { land: `${rod}intro/land.png`, sluk: liv('land-sluk'), skitse: liv('land-skitse') };
export const KAELDER_LAG = { bund: liv('kaelder-bund'), paere: liv('kaelder-paere'), skuffe: liv('kaelder-skuffe') };
export const INTRO_LAG = [RUM_LAG, LAND_LAG, KAELDER_LAG];

const prik = (g: G, farve: string, x: number, y: number, b = 1, h = 1) => {
  g.fillStyle = farve;
  g.fillRect(Math.round(x), Math.round(y), b, h);
};

/** Linjerne, som blyanten skriver på bogens højre side: start (x, y) og længde. */
const LINJER = [
  [86, 132, 9],
  [87, 136, 12],
  [87, 140, 14],
] as const;
const TITEL_LAENGDE = 22;
/** Hvornår (sekunder) hver linje skrives. */
const SKRIV = [4, 5.6, 7.4] as const;

/** Startmenuen: den lille skygge hopper og blinker, og blyanten skriver i bogen af sig selv. */
export function tegnTitel(g: G, l: Lag, sek: number) {
  const t = sek % TITEL_LAENGDE;
  g.clearRect(0, 0, INTRO_B, INTRO_H);
  tegnLag(g, l.bund);
  // Månens glimt i vandet.
  for (let i = 0; i < 12; i++)
    if (Math.floor(sek * 2.5 + hash(i, 1) * 9) % 4 === 0) prik(g, '#f3ead2', 222 + hash(i, 2) * 14, 119 + hash(i, 3) * 24, 2 + Math.round(hash(i, 4) * 3));
  // Linjerne og blyantens spids.
  let spids: [number, number] | null = null;
  g.globalAlpha = 1 - forloeb(t, 17, 19);
  LINJER.forEach(([x, y, n], i) => {
    const p = forloeb(t, SKRIV[i], SKRIV[i] + 1.3);
    const slut = Math.round(p * n);
    for (let k = 0; k < slut; k++) if (k % 5 !== 4) prik(g, '#7a7468', x + k, y - Math.floor(k / 7));
    if (t >= SKRIV[i] - 0.3) spids = [x + slut, y - Math.floor(slut / 7)];
  });
  g.globalAlpha = 1;
  // Skyggen på bogen.
  const hopper = (t > 1 && t < 1.9) || (t > 12 && t < 13.8) || (t > 19.5 && t < 20.4);
  const hop = hopper ? -Math.abs(Math.sin((t - 1) * Math.PI * 2.22)) * 6 : 0;
  const aande = !hopper && Math.sin(sek * 1.7) > 0.3 ? -1 : 0;
  const dy = Math.round(hop + aande);
  tegnLag(g, l.skygge, 0, dy);
  const blinker = [0.6, 3.2, 8.2, 11, 14.6, 15, 18.4].some((b) => t > b && t < b + 0.16);
  const foelger = t > 3.6 && t < 10;
  if (blinker)
    for (const x of [59, 71]) {
      prik(g, '#2a2f48', x, 118 + dy, 8, 8);
      prik(g, '#a7aab8', x + 1, 122 + dy, 5);
    }
  else if (foelger)
    // Øjnene følger blyanten.
    for (const x of [60, 72]) {
      prik(g, '#f3ead2', x + 1, 120 + dy, 4, 4);
      prik(g, '#1b1b24', x + 3, 121 + dy, 2, 3);
    }
  // Blyanten ligger i græsset, rejser sig, skriver og lægger sig igen. Dens spids er ved (88, 165).
  const fremme = bloed(forloeb(t, 2.8, 3.9)) - bloed(forloeb(t, 9.1, 10.3));
  const [sx, sy] = spids ?? [LINJER[0][0], LINJER[0][1]];
  const skriver = SKRIV.some((s) => t > s && t < s + 1.3);
  tegnLag(g, l.blyant, (sx - 88) * fremme, (sy - 165) * fremme + (skriver && Math.floor(t * 10) % 2 ? -1 : 0));
}

/** Arkenes vej ned i skuffen: hvor langt hvert ark skal til siden. */
const ARK = [
  ['ark1', 42],
  ['ark2', 18],
  ['ark3', -16],
] as const;
/** Skuffen lukkes, når det sidste ark er nede. */
export const SKUFFE_LUKKES = 4.3;

/** Værelset. Først ligger de ufærdige ark på bordet. I næste scene glider de ned i skuffen, som lukkes. */
export function tegnRum(g: G, l: Lag, t: number, fase: string) {
  const gemmes = fase === 'skuffe';
  const bund = !gemmes || t < SKUFFE_LUKKES ? l.aaben : t < SKUFFE_LUKKES + 0.35 ? l.halv : l.lukket;
  tegnLag(g, bund);
  ARK.forEach(([navn, side], i) => {
    if (!gemmes) {
      // Trækken fra vinduet løfter et ark ad gangen en enkelt pixel.
      tegnLag(g, l[navn], 0, Math.floor(t * 3) % 7 === i * 2 ? -1 : 0);
      return;
    }
    const p = forloeb(t, 0.5 + i * 1.1, 1.6 + i * 1.1);
    if (p >= 1) return;
    const q = bloed(p);
    // Op i en lille bue og ned bag skuffens forside, som er ved y = 119.
    klip(g, kasse(0, 0, INTRO_B, p > 0 ? 119 : INTRO_H), () => tegnLag(g, l[navn], side * q, q * 30 - Math.sin(p * Math.PI) * 14));
  });
}

const FELT = 2;
const FB = INTRO_B / FELT;
const FH = INTRO_H / FELT;
/** En rækkefølge: hvornår (0-1) hvert felt på 2 x 2 pixel kommer. Regnes ud én gang. */
const raekkefoelge = (naar: (x: number, y: number) => number) =>
  Float32Array.from({ length: FB * FH }, (_, i) => naar((i % FB) * FELT, Math.floor(i / FB) * FELT));

/** Tegner et billede felt for felt: alle felter under `p` er med. Nabofelter tegnes samlet, så det er let for en Chromebook. */
function feltvis(g: G, billede: CanvasImageSource, p: number, orden: Float32Array) {
  if (p <= 0) return;
  if (p >= 1) {
    tegnLag(g, billede);
    return;
  }
  g.save();
  g.beginPath();
  for (let y = 0; y < FH; y++)
    for (let x = 0; x < FB; x++) {
      const fra = x;
      while (x < FB && orden[y * FB + x] < p) x++;
      if (x > fra) g.rect(fra * FELT, y * FELT, (x - fra) * FELT, FELT);
    }
  g.clip();
  tegnLag(g, billede);
  g.restore();
}
/** Byen midt i landet: herfra breder farverne sig. */
const BY = [112, 116] as const;
const afstand = (x: number, y: number) => Math.min(1, Math.hypot(x - BY[0], (y - BY[1]) * 1.3) / 235);
/** Ujævn kant som blæk, der trækker ud i papir: store klatter og lidt fint korn. */
const blaek = (x: number, y: number, froe: number) =>
  hash(Math.floor((x + 4 * Math.sin(y / 5)) / 14), Math.floor((y + 4 * Math.sin(x / 6)) / 10) + froe) * 0.13 +
  hash(Math.floor(x / 6), Math.floor(y / 6) + froe + 40) * 0.05 +
  hash(x, y + froe) * 0.02;
const MALES = raekkefoelge((x, y) => afstand(x, y) * 0.8 + blaek(x, y, 3));
const VISKES = raekkefoelge((x, y) => (1 - afstand(x, y)) * 0.8 + blaek(x, y, 9));
const SLUKKES = raekkefoelge((x, y) => (y < 78 ? 0.95 : hash(Math.floor(x / 12), Math.floor(y / 8) + 70)));

/**
 * Landet: først en blyantstegning, som bliver malet til live fra byen og ud.
 * I "moerke" slukkes vinduerne ét efter ét, og så viskes landet ud igen udefra og ind.
 */
export function tegnLand(g: G, l: Lag, t: number, fase: string) {
  if (fase === 'moerke') {
    tegnLag(g, l.land);
    feltvis(g, l.sluk, forloeb(t, 0.3, 2.2), SLUKKES);
    feltvis(g, l.skitse, forloeb(t, 1.8, 6) * 0.86, VISKES);
    return;
  }
  if (fase !== 'land') {
    tegnLag(g, l.land);
    return;
  }
  tegnLag(g, l.skitse);
  feltvis(g, l.land, forloeb(t, 0.9, 4.4), MALES);
}

/** Kælderen: pæren svinger svagt i træk, og når historien siger, at det er din skole, går skuffen på klem. */
export function tegnKaelder(g: G, l: Lag, t: number, fase: string) {
  tegnLag(g, l.bund);
  const aaben = fase !== 'kaelder' && (fase !== 'opgave' || t > 0.9);
  if (aaben) tegnLag(g, l.skuffe);
  // Pæren hænger i (71, 12). Hver række forskydes lidt mere end den over.
  const sving = Math.sin((performance.now() / 1000) * 1.25) * 6;
  const px = 71 + sving * 0.93;
  for (const [r, styrke] of [[17, 0.1], [12, 0.14], [8, 0.2]] as const) {
    g.globalAlpha = styrke;
    g.fillStyle = '#ffe9a8';
    g.beginPath();
    g.arc(Math.round(px), 63, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  for (let y = 12; y < 71; y++) g.drawImage(l.paere, 0, y, INTRO_B, 1, Math.round((sving * (y - 12)) / 55), y, INTRO_B, 1);
  if (!aaben) return;
  // Gyldne gnister stiger op af skuffen.
  for (let i = 0; i < 18; i++) {
    const p = (t * (0.16 + hash(i, 1) * 0.14) + hash(i, 2)) % 1;
    g.globalAlpha = (1 - p) * 0.9;
    prik(g, i % 3 ? '#ffe9a8' : '#f0c45a', 127 + (hash(i, 3) - 0.5) * 18 + Math.sin(p * 7 + i) * 4, 131 - p * 62, i % 4 ? 1 : 2);
  }
  g.globalAlpha = 1;
  stoev(g, t, 96, 60, 60, 70, 6);
}
