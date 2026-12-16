import { useEffect, useMemo, useState, type CSSProperties, type ImgHTMLAttributes } from 'react';
import { figurRammer, type FigurId } from '../../game/pixel/kampbevaegelser';
import { hvile, STILLINGER, stillingSti, type Forloeb } from '../../game/pixel/kampstillinger';
import type { Tegnkort } from '../../game/pixel/sprites';
import { iStillingsramme, stillingPlads, uri } from './figurbilleder';
import { roligBevaegelse } from './tilgaengelighed';

/**
 * Liv i kampen (Henrik, 13.-14. november 2026): hver figur har sin egen bevægelse, der passer til den (Tomordet smasker,
 * Krusedullen bølger, Æseløre basker med vingerne osv.). Billederne laves af figurens tegnkort i src/game/pixel/kampbevaegelser.ts.
 * Når figuren slår eller bliver ramt, vises en af Geminis stillinger (src/game/pixel/kampstillinger.ts, 16. december 2026).
 * Hver figur har sit eget ur, så kun dens billede tegnes om. Står stille under reduceret bevægelse, og når stille er sand.
 * Delt ud af KampVindue.tsx 17. november 2026.
 */
export function LevendeSprite({
  noegle,
  id,
  fil,
  base,
  retning,
  sted,
  forloeb,
  stille,
  fase,
  style,
  ...img
}: {
  noegle: string;
  id: FigurId;
  /** Navnet på figurens stillinger. */
  fil: string;
  base: Tegnkort;
  retning: 1 | -1;
  /** Fodpunktet på scenen. */
  sted: [number, number];
  /** Stillingerne efter hinanden, mens figuren slår eller bliver ramt. Ellers hviler den. */
  forloeb?: Forloeb | null;
  stille: boolean;
  fase: number;
  style?: CSSProperties;
} & ImgHTMLAttributes<HTMLImageElement>) {
  const egen = useMemo(() => figurRammer(id, base, retning), [id, base, retning]);
  const { billeder, ms } = useMemo(() => hvile(id, egen.rammer.length, egen.ms), [id, egen]);
  const [nr, setNr] = useState(fase % billeder.length);
  useEffect(() => {
    // Stillingerne hentes, før de skal bruges, så figuren ikke forsvinder et øjeblik.
    for (const st of STILLINGER) new Image().src = stillingSti(fil, st);
  }, [fil]);
  const [trin, setTrin] = useState(0);
  useEffect(() => {
    setTrin(0);
    const ure = (forloeb ?? []).slice(1).map(([fra], i) => window.setTimeout(() => setTrin(i + 1), fra));
    return () => ure.forEach((u) => window.clearTimeout(u));
  }, [forloeb]);
  useEffect(() => {
    if (stille || forloeb || roligBevaegelse()) return;
    const ur = window.setInterval(() => setNr((x) => (x + 1) % billeder.length), ms);
    return () => window.clearInterval(ur);
  }, [stille, forloeb, ms, billeder.length]);
  const b = forloeb?.[Math.min(trin, forloeb.length - 1)][1] ?? (stille || roligBevaegelse() ? 0 : billeder[nr % billeder.length]);
  // Alle billeder har samme ramme (96 x 80). Ellers strækkes det gamle billede et øjeblik, til det nye er klar.
  const src = typeof b === 'string' ? stillingSti(fil, b) : uri(`${noegle}.liv${b}`, () => iStillingsramme(egen.rammer[b]));
  return <img {...img} src={src} data-stilling={typeof b === 'string' ? b : undefined} data-ramme={typeof b === 'number' ? b : undefined} style={{ ...style, ...stillingPlads(sted) }} />;
}
