/**
 * Hukommelsesskårenes minder er levende (Henrik, 16. december 2026): hvert af de 10 minder har en lille handling,
 * der følger teksten, fx hånden, der visker, eller Skyggen, der glider hen over vejen.
 * Lagene er klippet ud af Gemini-billederne med scripts/minde-lag.mjs og ligger i public/minder/liv/.
 * Alt flyttes i hele pixel. Handlingen gentages med en lang pause, så den ikke trækker øjnene væk fra teksten.
 */
import type { MindeId } from '../../../content/minder';
import { hash } from '../lerred';
import { B, H } from './faelles';

type Lag = Record<string, CanvasImageSource>;
type G = CanvasRenderingContext2D;
export type Liv = {
  /** Filerne: public/minder/liv/<id>-<lag>.png. */
  lag: readonly string[];
  /** Bruger mindet også det faste billede (public/minder/<id>.png)? Det hedder `fast` i lagene. */
  fast?: boolean;
  /** Sekunder, før handlingen starter forfra. */
  laengde: number;
  tegn: (g: G, l: Lag, t: number) => void;
};

export const livSti = (id: MindeId, lag: string) => `${import.meta.env.BASE_URL}minder/liv/${id}-${lag}.png`;

/** Hvor langt er vi fra `fra` til `til`? 0 før, 1 efter. */
export const forloeb = (t: number, fra: number, til: number) => Math.min(1, Math.max(0, (t - fra) / (til - fra)));
const bloed = (v: number) => v * v * (3 - 2 * v);
const lag = (g: G, billede: CanvasImageSource, dx = 0, dy = 0, synlig = 1) => {
  if (synlig <= 0) return;
  g.globalAlpha = synlig;
  g.drawImage(billede, Math.round(dx), Math.round(dy));
  g.globalAlpha = 1;
};
/** Tegner kun inden for et felt eller en form. */
function klip(g: G, form: readonly (readonly [number, number])[], tegn: () => void) {
  g.save();
  g.beginPath();
  form.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.clip();
  tegn();
  g.restore();
}
const kasse = (x: number, y: number, b: number, h: number) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]] as const;

/** Et slør i papirets farve, som er tættest ved `midt`. Det skjuler, at handlingen starter forfra. */
function sloer(g: G, t: number, midt: number) {
  const taet = 1 - Math.abs(t - midt) / 0.7;
  if (taet <= 0) return;
  g.globalAlpha = Math.min(1, taet * 1.2);
  g.fillStyle = '#f3ead2';
  g.fillRect(0, 0, B, H);
  g.globalAlpha = 1;
}

/** Støv, der svæver langsomt i lyset. */
function stoev(g: G, t: number, x0: number, y0: number, b: number, h: number, antal: number) {
  for (let i = 0; i < antal; i++) {
    const fart = 1.5 + hash(i, 3) * 2.5;
    const x = x0 + ((((hash(i, 1) * b + t * fart) % b) + b) % b);
    const y = y0 + ((((hash(i, 2) * h - t * fart * 0.6) % h) + h) % h);
    g.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.7 + i));
    g.fillStyle = '#ffe9a8';
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  g.globalAlpha = 1;
}

/** Dråber, der løber ned ad en rude. */
function regn(g: G, t: number, rude: readonly (readonly [number, number])[], antal: number) {
  const xer = rude.map((p) => p[0]);
  const yer = rude.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xer), Math.max(...xer), Math.min(...yer), Math.max(...yer)];
  klip(g, rude, () => {
    g.fillStyle = '#c9dcf2';
    for (let i = 0; i < antal; i++) {
      const h = y1 - y0 + 12;
      const fart = 14 + hash(i, 6) * 34;
      const y = y0 - 10 + ((hash(i, 5) * h + t * fart) % h);
      const x = x0 + hash(i, 4) * (x1 - x0) + Math.round(Math.sin(y / 9 + i));
      g.globalAlpha = 0.35 + hash(i, 7) * 0.4;
      g.fillRect(Math.round(x), Math.round(y), 1, 2 + Math.round(hash(i, 8) * 4));
    }
    g.globalAlpha = 1;
  });
}

/** Viskelæderet: hånden visker frem og tilbage, og smulerne springer. */
const skaar3a: Liv = {
  lag: ['bund', 'haand'],
  laengde: 8,
  tegn(g, l, t) {
    lag(g, l.bund);
    const visker = t > 0.8 && t < 4;
    const sving = visker ? (1 - Math.cos((t - 0.8) * Math.PI * 3.75)) / 2 : 0;
    if (t > 1 && t < 5)
      for (let i = 0; i < 9; i++) {
        const p = forloeb(t, 1 + i * 0.32, 1.5 + i * 0.32);
        if (p <= 0) continue;
        g.globalAlpha = 1 - forloeb(t, 4.4, 5);
        g.fillStyle = i % 2 ? '#e595a9' : '#c98d63';
        g.fillRect(Math.round(198 - p * (4 + hash(i, 1) * 12)), Math.round(96 + p * (hash(i, 2) * 22 - 4)), i % 3 ? 1 : 2, 1);
      }
    g.globalAlpha = 1;
    const henne = bloed(forloeb(t, 0.2, 0.8)) - bloed(forloeb(t, 4.1, 5));
    // Ærmet bliver stående ved billedets kant, så der ikke kommer en revne, når hånden flytter sig mod venstre.
    klip(g, [[300, 139], [320, 139], [320, 180], [272, 180], [272, 168], [300, 160]], () => lag(g, l.haand));
    const dx = henne * -16 + sving * 9;
    klip(g, kasse(0, 170, 320, 10), () => lag(g, l.haand, dx));
    lag(g, l.haand, dx, henne * -5 + sving * 3);
  },
};

/** Hæftet på gulvet: læreren samler hæftet op og ser på det. Støvet svæver i eftermiddagslyset. */
const skaar3b: Liv = {
  lag: ['skift'],
  fast: true,
  laengde: 14,
  tegn(g, l, t) {
    lag(g, l.fast);
    lag(g, l.skift, 0, 0, t < 13.3 ? forloeb(t, 4, 4.2) : 0);
    stoev(g, t, 0, 40, 170, 120, 26);
    sloer(g, t, 13.3);
  },
};

/** Skyggen i margenen: tegningen kommer frem streg for streg og bliver visket ud igen. */
const skaar4a: Liv = {
  lag: ['bund', 'skygge'],
  laengde: 12,
  tegn(g, l, t) {
    lag(g, l.bund);
    const frem = forloeb(t, 1, 3.5);
    const vaek = forloeb(t, 10, 11.2);
    const hop = t > 5 && t < 7.4 && Math.floor(t * 2.5) % 2 ? -1 : 0;
    const top = 70;
    klip(g, kasse(220, top + vaek * 32, 36, Math.max(0, frem * 32 - vaek * 32)), () => lag(g, l.skygge, 0, hop));
  },
};

/** Døren på klem: nogen træder frem i døråbningen, bliver stående lidt og går igen. */
const skaar4b: Liv = {
  lag: ['bund', 'nogen', 'gulvskygge'],
  laengde: 15,
  tegn(g, l, t) {
    lag(g, l.bund);
    const fremme = bloed(forloeb(t, 1.5, 3.2)) - bloed(forloeb(t, 11.5, 13.2));
    lag(g, l.gulvskygge, 0, 0, Math.round(fremme * 4) / 4);
    const trin = fremme > 0 && fremme < 1 && Math.floor(t * 5) % 2 ? 1 : 0;
    if (fremme > 0) klip(g, kasse(85, 20, 40, 108), () => lag(g, l.nogen, (fremme - 1) * 26, trin));
    klip(g, [[86, 60], [112, 60], [190, 180], [100, 180]], () => stoev(g, t, 86, 60, 100, 110, 16));
  },
};

/** Fodnoten: blyanten tegner stjernen, hånden trækker sig, og stjernen blinker. */
const skaar5a: Liv = {
  lag: ['bund', 'haand', 'stjerne'],
  laengde: 11,
  tegn(g, l, t) {
    lag(g, l.bund);
    const tegnet = forloeb(t, 1.2, 3.8);
    const bort = forloeb(t, 10.3, 11);
    klip(g, kasse(194, 137, Math.ceil(tegnet * 13), 14), () => lag(g, l.stjerne, 0, 0, 1 - bort));
    if (t > 5.5 && t < 10) {
      const n = Math.floor(t * 4) % 6;
      if (n < 3) {
        g.fillStyle = '#ffe9a8';
        const r = n === 1 ? 3 : 2;
        g.fillRect(201, 143 - r, 1, r * 2 + 1);
        g.fillRect(201 - r, 143, r * 2 + 1, 1);
      }
    }
    const tegner = t > 1.2 && t < 3.8;
    const henne = bloed(forloeb(t, 0.3, 1.1)) - bloed(forloeb(t, 4.1, 5.2));
    const krads = tegner ? Math.floor(t * 9) % 3 : 0;
    lag(g, l.haand, (1 - henne) * 16 + krads, (1 - henne) * 9 + (tegner ? Math.floor(t * 7) % 2 : 0));
  },
};

const VINDUE_5B = [
  [[24, 0], [108, 0], [108, 58], [30, 76]],
  [[122, 0], [184, 0], [184, 48], [122, 56]],
] as const;
/** Hvad skriver du? Regnen løber på ruden, og hæftet bliver smækket i. */
const skaar5b: Liv = {
  lag: ['skift'],
  fast: true,
  laengde: 13,
  tegn(g, l, t) {
    lag(g, t > 4.5 && t < 12.3 ? l.fast : l.skift);
    if (t > 4.5 && t < 4.62) lag(g, l.fast, 0, 1);
    for (const rude of VINDUE_5B) regn(g, t, rude, 16);
    sloer(g, t, 12.3);
  },
};

/** Klatten på siden: klatten får ben og øjne, blinker og sprætter lidt. */
const skaar6a: Liv = {
  lag: ['bund', 'ben', 'oejne'],
  laengde: 15,
  tegn(g, l, t) {
    lag(g, l.bund);
    const synlig = 1 - forloeb(t, 14.3, 15);
    const danser = t > 6 && t < 9;
    const slag = Math.floor(t * 5) % 2;
    const ned = 110 + forloeb(t, 1.5, 3.2) * 48;
    klip(g, kasse(130, 108, 37, ned - 108), () => lag(g, l.ben, 0, danser && slag ? -2 : 0, synlig));
    klip(g, kasse(167, 108, 40, ned - 108), () => lag(g, l.ben, 0, danser && !slag ? -2 : 0, synlig));
    if (t < 3.8) return;
    const blinker = (t > 5 && t < 5.18) || (t > 9.6 && t < 9.78) || (t > 10 && t < 10.18) || (t > 12.6 && t < 12.78);
    if (!blinker) lag(g, l.oejne, 0, 0, synlig);
    else {
      g.fillStyle = '#d9d2bd';
      g.fillRect(140, 87, 9, 1);
      g.fillRect(167, 82, 9, 1);
    }
  },
};

/** Kassen ved døren: hæftet lander øverst i kassen. Støvet svæver i lyset fra vinduet. */
const skaar6b: Liv = {
  lag: ['bund', 'haefte'],
  laengde: 13,
  tegn(g, l, t) {
    lag(g, l.bund);
    const fald = forloeb(t, 1.2, 1.85);
    const hop = t > 1.85 && t < 2.2 ? Math.sin(forloeb(t, 1.85, 2.2) * Math.PI) * -4 : 0;
    if (t > 1.2) lag(g, l.haefte, 0, (fald * fald - 1) * 116 + hop, 1 - forloeb(t, 12.3, 13));
    if (t > 1.85 && t < 2.7)
      for (let i = 0; i < 12; i++) {
        const p = forloeb(t, 1.85, 2.7);
        g.globalAlpha = 1 - p;
        g.fillStyle = '#e0c995';
        g.fillRect(Math.round(97 + (i - 5.5) * (3 + p * 6)), Math.round(108 - Math.sin(p * 2) * (5 + hash(i, 1) * 12)), 1, 1);
      }
    g.globalAlpha = 1;
    stoev(g, t, 90, 20, 180, 130, 26);
  },
};

/** Kassens forside på biblioteket: den står foran hæftet, mens hånden løfter det op. */
const KASSE_FORAN = [[128, 118], [139, 117], [220, 99], [236, 119], [220, 125], [220, 180], [128, 180]] as const;
/** Kassen på biblioteket: den rolige hånd løfter hæftet op af kassen. */
const skaar7a: Liv = {
  lag: ['bund', 'haand'],
  laengde: 14,
  tegn(g, l, t) {
    lag(g, l.bund);
    const oppe = bloed(forloeb(t, 0.8, 3.4)) - bloed(forloeb(t, 11, 13.4));
    const svaev = oppe === 1 ? Math.round(Math.sin((t - 3.4) * 1.3)) : 0;
    lag(g, l.haand, 0, (1 - oppe) * 34 + svaev);
    if (oppe < 1) klip(g, KASSE_FORAN, () => lag(g, l.bund));
    stoev(g, t, 20, 20, 90, 120, 14);
  },
};

const RUDE_7B = [[76, 48], [225, 4], [320, 0], [320, 178], [270, 174], [160, 150], [150, 142], [122, 140], [84, 128], [76, 118]] as const;
/** Skyggen på vejen: den lille skygge glider forbi, standser et øjeblik og ser herhen. Regnen løber på ruden. */
const skaar7b: Liv = {
  lag: ['bund', 'skygge'],
  laengde: 14,
  tegn(g, l, t) {
    lag(g, l.bund);
    const dx = -105 + 105 * bloed(forloeb(t, 1, 5)) + 130 * bloed(forloeb(t, 7.5, 12));
    const gaar = (t > 1 && t < 5) || (t > 7.5 && t < 12);
    const dy = dx * 0.1 + (gaar && Math.floor(t * 4) % 2 ? -1 : 0);
    klip(g, RUDE_7B, () => lag(g, l.skygge, dx, dy, forloeb(t, 0.6, 1.8)));
    regn(g, t, RUDE_7B, 34);
  },
};

/** Minderne med liv. De andre tilbageblik viser det faste billede. */
export const MINDE_LIV: Partial<Record<MindeId, Liv>> = { skaar3a, skaar3b, skaar4a, skaar4b, skaar5a, skaar5b, skaar6a, skaar6b, skaar7a, skaar7b };

/** Tegner ét øjeblik. `sek` er tiden, siden mindet blev åbnet. */
export function tegnLiv(g: G, liv: Liv, l: Lag, sek: number) {
  g.clearRect(0, 0, B, H);
  liv.tegn(g, l, sek % liv.laengde);
}
