/** Kodelåsen i et escape room: ét tal-hjul til hver ting, eleven skal tælle i sedlen. Ingen React her. */
export type Hjul = {
  /** Det, der tælles, fx "Punktummer" eller "Jeg-sætninger". */
  navn: string;
  /** Det, der står på hjulet og tælles i sedlen: et sætningstegn (. ? !) eller det første ord i en sætning. */
  find: string;
  svar: number;
};

const ER_TEGN = /^[.?!]$/;

/** En linje i sedlen delt i stykker. De stykker, hjulet tæller, er markeret. */
export function delLinje(linje: string, find: string[]): { tekst: string; markeret: boolean }[] {
  const foersteOrd = /^\p{L}+/u.exec(linje)?.[0] ?? '';
  if (foersteOrd && find.includes(foersteOrd)) return [{ tekst: foersteOrd, markeret: true }, { tekst: linje.slice(foersteOrd.length), markeret: false }];
  const ud: { tekst: string; markeret: boolean }[] = [];
  for (const tegn of linje) {
    const markeret = ER_TEGN.test(tegn) && find.includes(tegn);
    const sidste = ud[ud.length - 1];
    if (sidste && sidste.markeret === markeret && !markeret) sidste.tekst += tegn;
    else ud.push({ tekst: tegn, markeret });
  }
  return ud;
}

/** Så mange gange står det, hjulet tæller, i sedlen. Bruges af testen, så koden altid passer til sedlen. */
export const taelI = (linjer: string[], find: string): number => linjer.reduce((n, l) => n + delLinje(l, [find]).filter((s) => s.markeret).length, 0);

export const passer = (hjul: Hjul[], tal: number[]): boolean[] => hjul.map((h, i) => tal[i] === h.svar);
