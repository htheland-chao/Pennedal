import { useMemo } from 'react';
import type { MindeId } from '../../content/minder';
import { mindeBillede } from '../../game/pixel/minder';
import { MINDE_LIV, livSti, tegnLiv } from '../../game/pixel/minder/liv';
import { LevendeBillede } from '../LevendeBillede';

/** Billedet i et tilbageblik. Hukommelsesskårenes minder er levende (game/pixel/minder/liv.ts), de andre er faste billeder. */
export function MindeBillede({ id }: { id: MindeId }) {
  const fast = useMemo(() => mindeBillede(id), [id]);
  const liv = MINDE_LIV[id];
  const lag = useMemo(() => {
    if (!liv || !fast) return null;
    return { ...Object.fromEntries(liv.lag.map((n) => [n, livSti(id, n)])), ...(liv.fast ? { fast } : {}) };
  }, [id, liv, fast]);
  if (!fast) return null;
  const billede = <img src={fast} alt="" />;
  if (!liv || !lag) return billede;
  return (
    <LevendeBillede lag={lag} tegn={(g, l, sek) => tegnLiv(g, liv, l, sek)}>
      {billede}
    </LevendeBillede>
  );
}
