/**
 * Hver figur sin egen bevægelse i kampen (Henrik, 14. november 2026): "Giv hver figur forskellige animationer, der
 * passer til figuren." Billederne laves af figurens eget tegnkort. Tallene er pixel i kampfigurerne fra Gemini
 * (kampfigurer/, 15. december 2026), talt fra figurens øverste venstre hjørne uden luften omkring.
 */
import { LUFT } from './kampfigurer';
import { kampRammer } from './kampliv';
import { aande } from './liv';
import type { Tegnkort } from './sprites';

const TOM = '.';
/** Tegnet for det mørke omrids (#1a1e36), ens i alle kampfigurer fra kamp-til-ts.mjs. */
const MOERK = 'z';

export type FigurId = 'avatar' | 'vims' | 'klatten' | 'fugl' | 'tomordet' | 'stumming' | 'ekko' | 'tvivl' | 'krusedulle' | 'halvsaetning' | 'blaekling';

type Gitter = string[][];
/** Er pixel (x, y) med i den del, der flyttes? */
type Del = (x: number, y: number) => boolean;
type Kasse = [x0: number, y0: number, x1: number, y1: number];
const gitter = (t: Tegnkort): Gitter => t.raekker.map((r) => [...r]);
const kort = (g: Gitter, palet: Tegnkort['palet']): Tegnkort => ({ raekker: g.map((r) => r.join('')), palet });

/**
 * Flytter en del af figuren dx og dy. Hvor delen forlod resten af figuren, bliver pixlerne fra kanten gentaget,
 * så der ikke kommer et hul.
 */
export function flytDel(t: Tegnkort, del: Del, dx: number, dy: number): Tegnkort {
  const g = gitter(t);
  const med: Del = (x, y) => del(x - LUFT, y - LUFT);
  const ud = g.map((r, y) => r.map((c, x) => {
    if (!med(x, y)) return c;
    // Naboen på den anden side af kanten bliver stående og fylder ud.
    const nabo: [number, number] = [x - Math.sign(dx), y - Math.sign(dy)];
    return med(...nabo) ? TOM : (g[nabo[1]]?.[nabo[0]] ?? TOM);
  }));
  g.forEach((r, y) => r.forEach((c, x) => {
    if (c !== TOM && med(x, y) && ud[y + dy]?.[x + dx] !== undefined) ud[y + dy][x + dx] = c;
  }));
  return kort(ud, t.palet);
}

/** Strækker figuren n pixel ved række y: alt over rækken løftes, og fødderne står. Bruges til munde, der åbner. */
export function straek(t: Tegnkort, y: number, n = 1): Tegnkort {
  const r = [...t.raekker];
  for (let i = 0; i < n; i++) {
    r.splice(y + LUFT, 0, r[y + LUFT]);
    r.shift();
  }
  return { raekker: r, palet: t.palet };
}

/** Trækker figuren en pixel sammen ved række y. Fødderne står. */
const synk = (t: Tegnkort, y: number) => aande(t, y + LUFT);

/** Lukker øjnene: hver kasse får hudens farve med en mørk streg forneden. */
export function lukOejne(t: Tegnkort, oejne: Kasse[], hud: string, streg = MOERK): Tegnkort {
  const g = gitter(t);
  for (const [x0, y0, x1, y1] of oejne)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y + LUFT][x + LUFT] = y === y1 - 1 && x > x0 && x < x1 ? streg : hud;
  return kort(g, t.palet);
}

/** Hver række flyttes lidt til siden i en blød bølge, der løber ned gennem figuren. */
function boelge(t: Tegnkort, fase: number): Tegnkort {
  const raekker = t.raekker.map((r, y) => {
    const dx = [0, 1, 1, 1, 0, -1, -1, -1][(Math.floor(y / 2) + fase * 2) % 8];
    if (dx === 0) return r;
    return dx > 0 ? TOM + r.slice(0, -1) : r.slice(1) + TOM;
  });
  return { raekker, palet: t.palet };
}

/**
 * Billederne og tempoet for en figur. retning er den vej, figuren kigger på scenen (1 mod højre).
 * ms er tiden for hvert billede. Alle billeder er lige store, og det første er figuren, som den er tegnet.
 */
export function figurRammer(id: FigurId, k: Tegnkort, retning: 1 | -1 = 1): { rammer: Tegnkort[]; ms: number } {
  switch (id) {
    case 'tomordet': {
      // Det tomme ord er sultent: munden smasker op og i, og den flossede kant svajer.
      const kant = (dx: number, t: Tegnkort) => flytDel(t, (_x, y) => y >= 42, dx, 0);
      return { rammer: [k, straek(k, 25), kant(-1, straek(k, 25, 2)), straek(k, 25), k, kant(1, synk(k, 26))], ms: 150 };
    }
    case 'stumming': {
      // Stummingen er stille og søvnig: den vugger langsomt, trækker vejret og blinker.
      const vug = (dx: number) => flytDel(k, (_x, y) => y <= 24, dx, 0);
      return { rammer: [k, synk(k, 32), k, vug(-1), lukOejne(k, [[3, 11, 9, 16], [16, 11, 22, 16]], 'K'), vug(1)], ms: 420 };
    }
    case 'ekko': {
      // Ekkoet råber: munden åbner sig, hænderne følger med, og halen svajer.
      const hale = (dx: number, t: Tegnkort) => flytDel(t, (_x, y) => y >= 42, dx, 0);
      return { rammer: [k, hale(1, straek(k, 25)), straek(k, 25, 2), hale(-1, straek(k, 25)), k, synk(k, 36)], ms: 190 };
    }
    case 'tvivl': {
      // Den Tvivlende Sætning kan ikke bestemme sig: de to halvdele rykker skiftevis op.
      const vip = (venstre: boolean) => flytDel(k, (x, y) => y <= 42 && x <= 21 === venstre, 0, -1);
      return { rammer: [k, vip(true), k, vip(false)], ms: 330 };
    }
    case 'krusedulle':
      // Krusedullen er levende krusedulle: stregen bølger hele tiden.
      return { rammer: [k, ...[0, 1, 2, 3].map((f) => boelge(k, f))], ms: 150 };
    case 'halvsaetning': {
      // Halvsætningen løber på stedet, og den flossede ende blafrer.
      const ben = (dx: number, t: Tegnkort) => flytDel(t, (_x, y) => y >= 35, dx, 0);
      const ende = (dy: number, t: Tegnkort) => flytDel(t, (x, y) => x >= 40 && y <= 34, 0, dy);
      const arm = (dy: number, t: Tegnkort) => flytDel(t, (x, y) => x <= 8 && y <= 27, 0, dy);
      return { rammer: [k, ben(1, ende(-1, arm(1, k))), k, ben(-1, ende(1, arm(-1, k)))], ms: 170 };
    }
    case 'blaekling': {
      // Blæklingen er en nervøs klat blæk: den dukker sig, strækker sig og blinker. Pytten ligger stille.
      const blink = lukOejne(k, [[13, 10, 18, 16], [24, 11, 30, 17]], '2');
      return { rammer: [k, synk(k, 8), k, straek(k, 8), k, blink], ms: 200 };
    }
    case 'vims': {
      // Vims letter på hatten, blinker og snakker.
      const hat = flytDel(k, (x, y) => y <= 13 || (x <= 5 && y <= 21) || (x >= 32 && y <= 17), 0, -1);
      const blink = lukOejne(k, [[16, 20, 19, 23], [26, 20, 29, 23]], 'U');
      const g = gitter(k);
      for (const y of [24, 25]) for (const x of [20, 21, 22]) g[y + LUFT][x + LUFT] = MOERK;
      return { rammer: [k, hat, k, blink, kort(g, k.palet), k], ms: 260 };
    }
    case 'klatten': {
      // Klattens spids blafrer som en flamme, og han truer med næven.
      const flamme = (dx: number, t: Tegnkort) => flytDel(t, (_x, y) => y <= 7, dx, 0);
      const naeve = (dy: number, t: Tegnkort) => flytDel(t, (x, y) => x >= 33 && y >= 20 && y <= 31, 0, dy);
      return { rammer: [k, flamme(-retning, naeve(-1, k)), synk(k, 30), flamme(retning, naeve(1, k))], ms: 180 };
    }
    case 'fugl': {
      // Æseløre basker med begge vinger.
      const vinger = (dy: number) => flytDel(k, (x, y) => (x <= 19 && y <= 17) || (x >= 20 && x <= 26 && y <= 10), 0, dy);
      return { rammer: [k, vinger(1), vinger(3), vinger(1)], ms: 140 };
    }
    default:
      return { rammer: kampRammer(k, retning), ms: 320 };
  }
}
