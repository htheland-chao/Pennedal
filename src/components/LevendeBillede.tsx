import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Lag } from '../game/pixel/lagtegning';

/** 15 billeder i sekundet er nok til pixelgrafik og let for en Chromebook. */
const PR_BILLEDE = 1000 / 15;

/** Hentede billeder. De bliver liggende, så en scene kan starte uden at vente. */
const hentet = new Map<string, Promise<HTMLImageElement>>();
const klar = new Map<string, HTMLImageElement>();
export function hentLag(sti: string): Promise<HTMLImageElement> {
  let p = hentet.get(sti);
  if (!p) {
    p = new Promise<HTMLImageElement>((ok, fejl) => {
      const i = new Image();
      i.onload = () => {
        klar.set(sti, i);
        ok(i);
      };
      i.onerror = () => {
        hentet.delete(sti);
        fejl(new Error(sti));
      };
      i.src = sti;
    });
    hentet.set(sti, p);
  }
  return p;
}

type Props = {
  /** Navn og adresse på hvert lag. Skal være det samme objekt ved hver tegning. */
  lag: Readonly<Record<string, string>>;
  tegn: (g: CanvasRenderingContext2D, l: Lag, sek: number, fase: string) => void;
  /** Når fasen skifter, starter tiden forfra, uden at billedet forsvinder. */
  fase?: string;
  className?: string;
  /** Det faste billede: vises, til lagene er hentet, hvis de mangler, og altid med "reducer bevægelse". */
  children: ReactNode;
};

/** Et billede på 320 x 180, der tegnes af lag og bevæger sig. */
export function LevendeBillede({ lag, tegn, fase = '', className, children }: Props) {
  const lerred = useRef<HTMLCanvasElement>(null);
  const nu = useRef({ tegn, fase, start: 0 });
  if (nu.current.fase !== fase) nu.current = { tegn, fase, start: 0 };
  nu.current.tegn = tegn;
  const [lever, setLever] = useState(false);

  useLayoutEffect(() => {
    setLever(false);
    const g = lerred.current?.getContext('2d');
    if (!g || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let stop = false;
    let ramme = 0;
    const navne = Object.keys(lag);
    const start = (billeder: HTMLImageElement[]) => {
      if (stop) return;
      const l: Lag = Object.fromEntries(navne.map((n, i) => [n, billeder[i]]));
      let sidst = -PR_BILLEDE;
      const tegnNu = (tid: number) => {
        const n = nu.current;
        n.start ||= tid;
        if (tid - sidst >= PR_BILLEDE - 2) {
          sidst = tid;
          n.tegn(g, l, Math.max(0, tid - n.start) / 1000, n.fase);
        }
        ramme = requestAnimationFrame(tegnNu);
      };
      nu.current.tegn(g, l, 0, nu.current.fase);
      setLever(true);
      ramme = requestAnimationFrame(tegnNu);
    };
    const fra = navne.map((n) => klar.get(lag[n]));
    if (fra.every((i) => i)) start(fra as HTMLImageElement[]);
    else Promise.all(navne.map((n) => hentLag(lag[n]))).then(start, () => undefined);
    return () => {
      stop = true;
      cancelAnimationFrame(ramme);
    };
  }, [lag]);

  return (
    <>
      {!lever && children}
      <canvas ref={lerred} width={320} height={180} className={`levende ${className ?? ''}${lever ? '' : ' skjult'}`} />
    </>
  );
}
