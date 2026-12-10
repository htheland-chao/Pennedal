import { useEffect, useMemo, useState } from 'react';
import type { TingId } from '../engine/taske';
import { tegnkortTilLerred } from '../game/pixel/lerred';
import { portraetBilleder, type Billeder, type PortraetFigur } from '../game/pixel/levende';
import { PORTRAETTER } from '../game/pixel/portraetter';
import { geminiPortraetSti, harGeminiBillede, harGeminiPortraet, PORTRAET_STR, type GeminiBillede } from '../game/pixel/portraetter-gemini';
import type { Tegnkort } from '../game/pixel/sprites';
import { TING_IKONER } from '../game/pixel/ting';
import { medUdtryk, type Udtryk } from '../game/pixel/udtryk';

const cache = new Map<string, string | null>();

function useBillede(noegle: string, kort: Tegnkort): string | null {
  return useMemo(() => {
    if (!cache.has(noegle)) {
      let u: string | null = null;
      try {
        u = tegnkortTilLerred(kort).toDataURL('image/png');
      } catch {
        u = null;
      }
      cache.set(noegle, u);
    }
    return cache.get(noegle) ?? null;
  }, [noegle, kort]);
}

/** Et pixelportræt som billede. Tegnes én gang og gemmes. Rent pynt: skærmlæsere springer det over. */
export function PixelPortraet({ figur }: { figur: keyof typeof PORTRAETTER }) {
  const url = useBillede(`portraet.${figur}`, PORTRAETTER[figur]);
  if (!url) return null;
  return <img className="pixel-portraet" src={url} alt="" width={24} height={24} />;
}

const billedCache = new Map<string, Billeder>();
function billederFor(figur: PortraetFigur, udtryk?: Udtryk): Billeder {
  const noegle = `${figur}.${udtryk ?? ''}`;
  if (!billedCache.has(noegle)) billedCache.set(noegle, portraetBilleder(figur, medUdtryk(figur, udtryk)));
  return billedCache.get(noegle)!;
}

function brugerMindreBevaegelse(): boolean {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  } catch {
    return false;
  }
}

type PortraetProps = { figur: PortraetFigur; taler: boolean; udtryk?: Udtryk };

/**
 * Portrættet i dialogen. Figurer med et billede fra Gemini (8. december 2026) vises med det, ellers det tegnede.
 * To komponenter, så skiftet mellem talere ikke blander deres hooks sammen. Rent pynt.
 */
export function LevendePortraet(props: PortraetProps) {
  return harGeminiPortraet(props.figur) ? <GeminiPortraet {...props} /> : <TegnetPortraet {...props} />;
}

/** Blinker en gang imellem (ca. hvert 2-5 sekund, 140 ms). Står stille, når `aktiv` er falsk. */
function useBlink(aktiv: boolean, figur: PortraetFigur): boolean {
  const [blinker, setBlinker] = useState(false);
  useEffect(() => {
    if (!aktiv) {
      setBlinker(false);
      return;
    }
    let tid: ReturnType<typeof setTimeout>;
    const naeste = () => {
      tid = setTimeout(() => {
        setBlinker(true);
        tid = setTimeout(() => {
          setBlinker(false);
          naeste();
        }, 140);
      }, 2200 + Math.random() * 3300);
    };
    naeste();
    return () => clearTimeout(tid);
  }, [aktiv, figur]);
  return blinker;
}

/** Åbner og lukker munden skiftevis, mens figuren taler. */
function useMund(aktiv: boolean): boolean {
  const [aaben, setAaben] = useState(false);
  useEffect(() => {
    if (!aktiv) {
      setAaben(false);
      return;
    }
    let tid: ReturnType<typeof setTimeout>;
    const skift = () => {
      setAaben((a) => !a);
      tid = setTimeout(skift, 110 + Math.random() * 110);
    };
    skift();
    return () => clearTimeout(tid);
  }, [aktiv]);
  return aaben;
}

/**
 * Gemini-portrættet: 64 x 64 med udtryk. Det vipper let, mens figuren taler (CSS-klassen taler).
 * Det faste portræt blinker en gang imellem og åbner munden under tale (10. december 2026), hvis billederne findes.
 * Udtrykkene (glad, bange, vred) blinker og åbner munden, hvor billederne findes. Under "reduceret bevægelse" står portrættet helt stille.
 */
function GeminiPortraet({ figur, taler, udtryk }: PortraetProps) {
  const stille = brugerMindreBevaegelse();
  const kanBlinke = !stille && harGeminiBillede(figur, 'blink', udtryk);
  const kanTale = !stille && taler && harGeminiBillede(figur, 'tale', udtryk);
  const blinker = useBlink(kanBlinke, figur);
  const aaben = useMund(kanTale);
  // Hent blink- og talebilledet på forhånd, så det første skift ikke blinker hvidt.
  useEffect(() => {
    for (const b of ['blink', 'tale'] as const)
      if (!stille && harGeminiBillede(figur, b, udtryk)) new Image().src = geminiPortraetSti(figur, udtryk, b);
  }, [figur, udtryk, stille]);
  const navn: GeminiBillede = blinker ? 'blink' : aaben ? 'tale' : 'hvile';
  return (
    <img
      className={`pixel-portraet levende gemini${taler && !stille ? ' taler' : ''}`}
      src={geminiPortraetSti(figur, udtryk, navn)}
      alt=""
      width={PORTRAET_STR}
      height={PORTRAET_STR}
      data-billede={navn}
    />
  );
}

/**
 * Et levende, tegnet portræt (13. november 2026): figuren blinker en gang imellem og bevæger munden,
 * mens den taler. Under "reduceret bevægelse" i styresystemet står portrættet stille. Rent pynt.
 */
function TegnetPortraet({ figur, taler, udtryk }: PortraetProps) {
  const b = billederFor(figur, udtryk);
  const stille = brugerMindreBevaegelse();
  const blinker = useBlink(!stille, figur);
  const aaben = useMund(taler && !stille);

  const navn = blinker ? (aaben ? 'blinkTale' : 'blink') : aaben ? 'tale' : 'hvile';
  const u = udtryk ? `.${udtryk}` : '';
  const hvile = useBillede(`portraet.${figur}${u}`, b.hvile);
  const blink = useBillede(`portraet.${figur}${u}.blink`, b.blink);
  const tale = useBillede(`portraet.${figur}${u}.tale`, b.tale);
  const blinkTale = useBillede(`portraet.${figur}${u}.blinkTale`, b.blinkTale);
  const url = { hvile, blink, tale, blinkTale }[navn] ?? hvile;
  if (!url) return null;
  return (
    <img
      className={`pixel-portraet levende${taler && !stille ? ' taler' : ''}`}
      src={url}
      alt=""
      width={24}
      height={24}
      data-billede={navn}
    />
  );
}

/** Ikonet for en ting i tasken. Navnet står altid ved siden af som tekst. */
export function TingIkon({ ting }: { ting: TingId }) {
  const url = useBillede(`ting.${ting}`, TING_IKONER[ting]);
  if (!url) return null;
  return <img className="ting-ikon" src={url} alt="" width={12} height={12} />;
}
