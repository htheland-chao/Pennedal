import { useEffect, useMemo, useRef, useState } from 'react';
import type { MindeId } from '../../content/minder';
import { mindeBillede } from '../../game/pixel/minder';
import { B, H } from '../../game/pixel/minder/faelles';
import { MINDE_LIV, livSti, tegnLiv } from '../../game/pixel/minder/liv';

/** 15 billeder i sekundet er nok til pixelgrafik og let for en Chromebook. */
const PR_BILLEDE = 1000 / 15;

const hent = (sti: string) =>
  new Promise<HTMLImageElement>((ok, fejl) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = fejl;
    i.src = sti;
  });

/**
 * Billedet i et tilbageblik. Hukommelsesskårenes minder er levende (game/pixel/minder/liv.ts).
 * Det faste billede vises, til lagene er hentet, hvis de mangler, og altid med "reducer bevægelse".
 */
export function MindeBillede({ id }: { id: MindeId }) {
  const fast = useMemo(() => mindeBillede(id), [id]);
  const lerred = useRef<HTMLCanvasElement>(null);
  const [lever, setLever] = useState(false);
  const liv = MINDE_LIV[id];

  useEffect(() => {
    setLever(false);
    const g = lerred.current?.getContext('2d');
    if (!liv || !fast || !g || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let stop = false;
    let ramme = 0;
    const navne = [...liv.lag, ...(liv.fast ? ['fast'] : [])];
    Promise.all(navne.map((n) => hent(n === 'fast' ? fast : livSti(id, n))))
      .then((billeder) => {
        if (stop) return;
        const lag = Object.fromEntries(navne.map((n, i) => [n, billeder[i]]));
        let start = 0;
        let sidst = -PR_BILLEDE;
        const tegn = (nu: number) => {
          start ||= nu;
          if (nu - sidst >= PR_BILLEDE - 2) {
            sidst = nu;
            tegnLiv(g, liv, lag, (nu - start) / 1000);
          }
          ramme = requestAnimationFrame(tegn);
        };
        tegnLiv(g, liv, lag, 0);
        setLever(true);
        ramme = requestAnimationFrame(tegn);
      })
      .catch(() => undefined);
    return () => {
      stop = true;
      cancelAnimationFrame(ramme);
    };
  }, [id, liv, fast]);

  if (!fast) return null;
  return (
    <>
      <img src={fast} alt="" hidden={lever} />
      {liv && <canvas ref={lerred} width={B} height={H} hidden={!lever} />}
    </>
  );
}
