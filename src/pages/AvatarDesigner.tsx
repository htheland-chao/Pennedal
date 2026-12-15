import { useEffect, useMemo, useState } from 'react';
import { navne, t, type TekstId } from '../content';
import type { Avatar } from '../data/gem';
import { figurRammer } from '../game/pixel/kampbevaegelser';
import { lerred, tegnkortTilLerred } from '../game/pixel/lerred';
import { avatarPixel, type Retning } from '../game/pixel/sprites';
import { SPILLERFIGURER, spillerPortraetSti } from '../game/pixel/spillerfigurer';

/**
 * Udseende (ny 14. november 2026, figurer fra Gemini 12. december 2026): eleven vælger en af seks færdige figurer.
 * Portrættet (64 x 64) står øverst, og under det står figuren, som den ser ud i spillet. Den trækker vejret og kan
 * drejes. Al tekst er HTML.
 */
type Props = {
  avatar: Avatar;
  navn: { adjektiv: number; dyr: number };
  laasteOp: string[];
  ny: boolean;
  onFaerdig: (avatar: Avatar, navn: { adjektiv: number; dyr: number }) => void;
  onAnnuller?: () => void;
};

/** Rækkefølgen, figuren drejer i. */
const RETNINGER: Retning[] = ['ned', 'venstre', 'op', 'hoejre'];

const spejl = <T,>(r: T[][]): T[][] => r.map((x) => [...x].reverse());

/** Figurens billeder, ét for hvert åndedrag (samme pixelstørrelse som i spillet). Uden canvas (enhedstests) bliver det tomt. */
function billeder(a: Avatar, retning: Retning): { uri: string[]; ms: number } {
  try {
    const kort = avatarPixel(a, retning, 0);
    const { rammer, ms } = figurRammer('avatar', kort, 1);
    const uri = rammer.map((r) => {
      const vendt = retning === 'venstre' ? { ...r, raekker: spejl(r.raekker.map((x) => [...x])).map((x) => x.join('')) } : r;
      const figur = tegnkortTilLerred(vendt);
      const c = lerred(figur.width + 4, figur.height + 2);
      c.getContext('2d')!.drawImage(figur, 2, 1);
      return c.toDataURL('image/png');
    });
    return { uri, ms };
  } catch {
    return { uri: [], ms: 1000 };
  }
}

const roligt = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Figur({ avatar, retning }: { avatar: Avatar; retning: Retning }) {
  const { uri, ms } = useMemo(() => billeder(avatar, retning), [avatar, retning]);
  const [nr, setNr] = useState(0);
  useEffect(() => {
    if (uri.length < 2 || roligt()) return;
    const ur = window.setInterval(() => setNr((n) => (n + 1) % uri.length), ms);
    return () => window.clearInterval(ur);
  }, [uri, ms]);
  if (uri.length === 0) return null;
  return <img className="avatar-pixel" src={uri[nr % uri.length]} alt={t('avatar.billede')} />;
}

export function AvatarDesigner({ avatar: start, navn: startNavn, ny, onFaerdig, onAnnuller }: Props) {
  const [avatar, setAvatar] = useState<Avatar>(start);
  const [navn, setNavn] = useState(startNavn);
  const [retning, setRetning] = useState(0);
  const drej = (frem: 1 | -1) => setRetning((r) => (r + frem + RETNINGER.length) % RETNINGER.length);
  const valgt = SPILLERFIGURER[avatar.figur] ?? SPILLERFIGURER[0];

  return (
    <main className="side avatar-side">
      <h1>{t('avatar.titel')}</h1>
      <div className="avatar-layout">
        <figure className="avatar-billede">
          <img className="avatar-portraet" src={spillerPortraetSti(valgt.navn)} alt={t(`avatar.figur.${valgt.navn}` as TekstId)} width={128} height={128} />
          <div className="avatar-scene">
            <Figur avatar={avatar} retning={RETNINGER[retning]} />
          </div>
          <div className="avatar-drej">
            <button type="button" className="knap knap-lille" onClick={() => drej(-1)} aria-label={t('avatar.drej.venstre')}>
              <span aria-hidden="true">↺</span>
            </button>
            <span className="lille-tekst">{t('avatar.drej')}</span>
            <button type="button" className="knap knap-lille" onClick={() => drej(1)} aria-label={t('avatar.drej.hoejre')}>
              <span aria-hidden="true">↻</span>
            </button>
          </div>
          <figcaption className="avatar-navn">
            {navne.adjektiver[navn.adjektiv]} {navne.dyr[navn.dyr]}
          </figcaption>
        </figure>

        <div className="avatar-valg">
          <fieldset className="avatar-navnevalg">
            <legend>{t('avatar.navn')}</legend>
            <label>
              {t('avatar.adjektiv')}
              <select value={navn.adjektiv} onChange={(e) => setNavn({ ...navn, adjektiv: Number(e.target.value) })}>
                {navne.adjektiver.map((a, i) => (
                  <option key={a} value={i}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('avatar.dyr')}
              <select value={navn.dyr} onChange={(e) => setNavn({ ...navn, dyr: Number(e.target.value) })}>
                {navne.dyr.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>

          <fieldset className="avatar-gruppe">
            <legend>{t('avatar.figurer')}</legend>
            <div className="avatar-figurer" role="radiogroup" aria-label={t('avatar.figurer')}>
              {SPILLERFIGURER.map((f, i) => (
                <button
                  type="button"
                  key={f.navn}
                  role="radio"
                  aria-checked={avatar.figur === i}
                  className={`avatar-figurvalg${avatar.figur === i ? ' valgt' : ''}`}
                  onClick={() => setAvatar({ ...avatar, figur: i })}
                >
                  <img src={spillerPortraetSti(f.navn)} alt="" width={64} height={64} />
                  <span>{t(`avatar.figur.${f.navn}` as TekstId)}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="knaprad">
            {onAnnuller && (
              <button type="button" className="knap" onClick={onAnnuller}>
                {t('avatar.annuller')}
              </button>
            )}
            <button type="button" className="knap knap-primaer" onClick={() => onFaerdig(avatar, navn)}>
              {ny ? t('avatar.faerdig') : t('avatar.gem')}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
