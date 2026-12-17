import type { ReactNode } from 'react';
import { t } from '../../content';
import { tegnkortTilLerred } from '../../game/pixel/lerred';
import { ORM_HALE, ORM_HOVED, SAKS } from '../../game/pixel/ogorm';
import type { Tegnkort } from '../../game/pixel/sprites';
import { stykker, visOrd, type OgTilstand, type OgToken } from '../../mechanics/ogorm';

const billeder = new Map<string, string>();
export function uri(navn: string, kort: Tegnkort): string {
  if (!billeder.has(navn)) {
    try {
      billeder.set(navn, tegnkortTilLerred(kort).toDataURL('image/png'));
    } catch {
      billeder.set(navn, '');
    }
  }
  return billeder.get(navn) ?? '';
}

export function Saks() {
  const src = uri('saks', SAKS);
  return src ? <img className="orm-saks" src={src} alt="" aria-hidden="true" /> : null;
}

type Props = {
  tokens: OgToken[];
  tilstand: OgTilstand;
  onKlip: (i: number) => void;
  laast: boolean;
  /** Ormen kryber væk, når den er klippet færdig. */
  kryber?: boolean;
  /** Det ord, der lige har fået stort begyndelsesbogstav. */
  nytStort?: number | null;
  /** Lim to stykker sammen igen ved og'et på plads i. Uden den er der ingen limknapper (øvelsen). */
  onLim?: (i: number) => void;
  /** Det sted, tjekket pegede på: en limknap, der skal bruges, eller et stykke, der er for langt. */
  fejl?: number | null;
  /** I øvelsen: kun dette "og" kan klippes, og det lyser. */
  kun?: number;
  /** Noget efter hvert stykke, fx oplæsning. */
  efter?: (stykke: number[]) => ReactNode;
};

/** Selve ormen: ét stykke for hver sætning. Hvert "og" er en knap med en saks, så man kan se, at den kan trykkes på. */
export function Orm({ tokens, tilstand, onKlip, laast, kryber, nytStort, onLim, fejl, kun, efter }: Props) {
  const dele = stykker(tokens, tilstand);
  const hoved = uri('orm-hoved', ORM_HOVED);
  const hale = uri('orm-hale', ORM_HALE);
  return (
    <div className={`orm-bane${kryber ? ' kryber' : ''}`}>
      {dele.map((stykke, si) => (
        <div className={`orm-stykke${dele.length > 1 ? ' delt' : ''}${fejl != null && stykke.includes(fejl) ? ' for-langt' : ''}`} key={stykke[0]} style={{ animationDelay: `${(kryber ? 0.9 : 0) + si * 0.15}s` }}>
          {hale && <img className="orm-hale" src={hale} alt="" aria-hidden="true" />}
          <div className="orm-krop">
            {stykke.map((i) =>
              tokens[i].erOg ? (
                <button
                  key={i}
                  type="button"
                  data-token={i}
                  className={`orm-led${kun === i ? ' lyser' : ''}`}
                  aria-label={t('ogorm.klip.her')}
                  disabled={laast || (kun !== undefined && kun !== i)}
                  onClick={() => onKlip(i)}
                >
                  <Saks />
                  og
                </button>
              ) : (
                <span key={i} className={`orm-ord${i === nytStort ? ' nyt-stort' : ''}`}>
                  {visOrd(tokens, tilstand, i)}
                  {tokens[i].tegn}
                </span>
              ),
            )}
            {si < dele.length - 1 && <span className="orm-punktum">.</span>}
          </div>
          {hoved && <img className="orm-hoved" src={hoved} alt="" aria-hidden="true" />}
          {efter?.(stykke)}
          {onLim && !laast && si < dele.length - 1 && (
            <button
              type="button"
              className={`knap knap-lille orm-lim${fejl === stykke[stykke.length - 1] + 1 ? ' her' : ''}`}
              aria-label={t('ogorm.lim.her')}
              data-lim={stykke[stykke.length - 1] + 1}
              onClick={() => onLim(stykke[stykke.length - 1] + 1)}
            >
              {t('ogorm.lim')}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
