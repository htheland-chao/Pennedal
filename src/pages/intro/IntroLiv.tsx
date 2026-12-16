/**
 * Små levende detaljer i introens scener (8. december 2026): lyn i vinduet, en lampe der blafrer,
 * stjerner der blinker, blækgnister over floden, fyrtårnets lys, støv i kælderen og skuffen, der rasler.
 * Kun CSS-bevægelse på små lag, så det er let for en Chromebook. Placering i pixels af billedet (320 x 180).
 * Med "reducer bevægelse" står alt stille, og med "Mindre uhygge" rasler skuffen ikke.
 */
import type { CSSProperties } from 'react';
import { hash } from '../../game/pixel/lerred';
import { INTRO_B, INTRO_H, STED } from '../../game/pixel/intro';

/** Placering i procent af billedet, så alt skalerer med skærmen. */
export const pos = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  left: `${(x / INTRO_B) * 100}%`,
  top: `${(y / INTRO_H) * 100}%`,
  ...(w !== undefined ? { width: `${(w / INTRO_B) * 100}%` } : {}),
  ...(h !== undefined ? { height: `${(h / INTRO_H) * 100}%` } : {}),
});

/** Faste tilfældige tal (samme hver gang), så scenen ser ens ud ved hver visning. */
const tal = (i: number, k: number, fra: number, til: number) => fra + hash(i, k) * (til - fra);
const forsink = (s: number): CSSProperties => ({ animationDelay: `${s.toFixed(2)}s` });

/** Værelset: lyn i vinduet, lampens lys og et grønt skær fra skuffen, der slukker, når den lukkes. */
export function VaerelsesLiv({ lukket }: { lukket: boolean }) {
  return (
    <>
      <span className="intro-lag intro-lyn" style={pos(...STED.vindue)} />
      <span className="intro-lag intro-lyn-rum" />
      <span className="intro-lag intro-lampelys" style={pos(STED.lampe[0] - 37, STED.lampe[1] - 17, 76, 56)} />
      <span className={`intro-lag intro-skuffeskaer${lukket ? ' slukker' : ''}`} style={pos(...STED.skuffe)} />
    </>
  );
}

/** Landet om natten: stjerner der blinker, et stjerneskud, glimt i floden, blækgnister og fyrtårnets lys. */
export function LandLiv({ moerke }: { moerke: boolean }) {
  return (
    <>
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={`s${i}`}
          className={`intro-lag intro-stjerne${hash(i, 33) > 0.7 ? ' gul' : ''}`}
          style={{ ...pos(Math.floor(tal(i, 31, 4, 316)), Math.floor(tal(i, 32, 4, 60)), 1, 1), ...forsink(tal(i, 34, 0, 4)) }}
        />
      ))}
      {!moerke && <span className="intro-lag intro-stjerneskud" style={pos(150, 14, 34, 1)} />}
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={`f${i}`}
          className="intro-lag intro-flodglimt"
          style={{ ...pos(Math.floor(tal(i, 41, 30, 250)), 124 + Math.floor(tal(i, 42, 0, 16)), 3, 1), ...forsink(tal(i, 43, 0, 3)) }}
        />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={`g${i}`}
          className={`intro-lag intro-gnist${moerke ? ' slukker' : ''}`}
          style={{
            ...pos(Math.floor(tal(i, 51, 10, 310)), Math.floor(tal(i, 52, 118, 168)), 1, 1),
            animationDelay: moerke ? `0s, ${(0.3 + i * 0.25).toFixed(2)}s` : `${tal(i, 53, 0, 6).toFixed(2)}s`,
          }}
        />
      ))}
      <span className="intro-lag intro-fyrstraale" style={pos(STED.fyr[0], STED.fyr[1] - 3, 110, 6)} />
    </>
  );
}

/** Kælderen: pæren blafrer, støv svæver i skuffens lys, og skuffen rasler, når den hvisker. `front` er null, når skuffen er åben. */
export function KaelderLiv({ front, rasler }: { front: string | null; rasler: boolean }) {
  return (
    <>
      <span className="intro-lag intro-paerelys" style={pos(STED.paere[0] - 40, STED.paere[1] - 40, 80, 80)} />
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="intro-lag intro-stoev"
          style={{ ...pos(Math.floor(tal(i, 61, 96, 224)), Math.floor(tal(i, 62, 50, 150)), 1, 1), ...forsink(tal(i, 63, 0, 9)) }}
        />
      ))}
      {front && <img className={`intro-lag intro-skuffefront${rasler ? ' rasler' : ''}`} src={front} alt="" style={pos(...STED.kaelderskuffe)} />}
    </>
  );
}
