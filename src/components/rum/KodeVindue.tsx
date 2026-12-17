import { useState } from 'react';
import { t, type RumTrin } from '../../content';
import { spilEffekt } from '../../lyd/effekter';
import { delLinje, passer } from '../../mechanics/kodelaas';
import { Modal } from '../Modal';
import { beskedDele } from '../OpgaveRamme';
import { LaesOpKnap } from '../Tekst';

type Props = {
  titel: string;
  rum: RumTrin;
  onSvar: (rigtigt: boolean, forsoeg: number) => void;
  onAaben: () => void;
  onLuk: () => void;
};

/** Efter så mange forkerte forsøg kan eleven få vist, hvor der skal tælles. */
const VIS_EFTER = 2;

/**
 * Kodelåsen (lavet om 17. december 2026, fordi flere elever ikke forstod den): sedlen står ved siden af låsen, og hvert
 * tal-hjul har navn på det, der skal tælles. Efter et forsøg kan man se, hvilke hjul der passer. Ingen tidsgrænse og
 * intet antal forsøg.
 */
export function KodeVindue({ titel, rum, onSvar, onAaben, onLuk }: Props) {
  const { laas } = rum;
  const hjul = laas.hjul;
  const linjer = rum.fund.find((f) => f.objekt === laas.seddel)?.laesning ?? [];
  const [tal, setTal] = useState<number[]>(() => hjul.map(() => 0));
  /** Svaret på sidste forsøg for hvert hjul. null: ikke prøvet, siden hjulet blev drejet. */
  const [svar, setSvar] = useState<(boolean | null)[]>(() => hjul.map(() => null));
  const [forkerte, setForkerte] = useState(0);
  const [viser, setViser] = useState(false);
  const [aaben, setAaben] = useState(false);

  function drej(i: number, nyt: number) {
    if (svar[i] === true) return;
    setTal(tal.map((x, j) => (j === i ? Math.min(9, Math.max(0, nyt)) : x)));
    setSvar(svar.map((x, j) => (j === i ? null : x)));
  }

  function tjek() {
    const resultat = passer(hjul, tal);
    const ok = resultat.every(Boolean);
    onSvar(ok, forkerte + 1);
    spilEffekt(ok ? 'rigtig' : 'forkert');
    setSvar(resultat);
    if (ok) setAaben(true);
    else setForkerte(forkerte + 1);
  }

  if (aaben)
    return (
      <Modal titel={titel} onLuk={onLuk} klasse="rum-vindue">
        <h2>{titel}</h2>
        <p className="fortaeller besked-god">{laas.aabnet}</p>
        <div className="regel">
          <p>
            <strong>{t('feedback.regel')}:</strong> {laas.regel}
          </p>
          <p>
            <strong>{t('feedback.eksempel')}:</strong> {laas.eksempel}
          </p>
        </div>
        <LaesOpKnap
          auto
          dele={[{ tekst: laas.aabnet, figur: 'fortaeller' }, ...beskedDele('', { regel: laas.regel, eksempel: laas.eksempel }, null, false).slice(1)]}
        />
        <div className="knaprad">
          <button type="button" className="knap knap-primaer" onClick={onAaben} autoFocus>
            {t('rum.videre')}
          </button>
        </div>
      </Modal>
    );

  const find = viser ? hjul.filter((_, i) => svar[i] !== true).map((h) => h.find) : [];
  return (
    <Modal titel={titel} onLuk={onLuk} klasse="rum-vindue kode-vindue" bred>
      <h2>{titel}</h2>
      <p className="instruks">{laas.gaade}</p>
      <LaesOpKnap auto tekst={laas.gaade} figur="fortaeller" />
      <form
        className="kode-flade"
        onSubmit={(e) => {
          e.preventDefault();
          tjek();
        }}
      >
        <div className="seddel">
          {linjer.map((l, i) => (
            <p key={i}>{delLinje(l, find).map((s, j) => (s.markeret ? <mark key={j}>{s.tekst}</mark> : <span key={j}>{s.tekst}</span>))}</p>
          ))}
          <LaesOpKnap dele={linjer.map((l) => ({ tekst: l, figur: 'fortaeller' as const }))} />
        </div>
        <div className="tal-hjul-raekke">
          {hjul.map((h, i) => (
            <div key={h.navn} className={`tal-hjul${svar[i] === true ? ' passer' : svar[i] === false ? ' passer-ikke' : ''}`} role="group" aria-label={h.navn}>
              <span className="hjul-tegn" aria-hidden="true">
                {h.find}
              </span>
              <span className="hjul-navn">{h.navn}</span>
              <button type="button" className="knap" aria-label={t('rum.hjul.mindre', { navn: h.navn })} disabled={svar[i] === true || tal[i] === 0} onClick={() => drej(i, tal[i] - 1)}>
                -
              </button>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label={t('rum.hjul.antal', { navn: h.navn })}
                value={tal[i]}
                readOnly={svar[i] === true}
                onFocus={(e) => e.target.select()}
                onChange={(e) => drej(i, Number(e.target.value.replace(/\D/g, '').slice(-1)))}
              />
              <button type="button" className="knap" aria-label={t('rum.hjul.mere', { navn: h.navn })} disabled={svar[i] === true || tal[i] === 9} onClick={() => drej(i, tal[i] + 1)}>
                +
              </button>
              <span className="hjul-svar" aria-live="polite">
                {svar[i] === true ? t('rum.hjul.passer') : svar[i] === false ? t('rum.hjul.igen') : ''}
              </span>
            </div>
          ))}
        </div>
        <div className="knaprad">
          <button type="button" className="knap" onClick={onLuk}>
            {t('rum.senere')}
          </button>
          {forkerte >= VIS_EFTER && !viser && (
            <button type="button" className="knap" onClick={() => setViser(true)}>
              {t('rum.vis')}
            </button>
          )}
          <button type="submit" className="knap knap-primaer">
            {t('rum.proev')}
          </button>
        </div>
      </form>
      {forkerte > 0 && (
        <div className="besked besked-fejl" aria-live="polite">
          <p>{t('rum.forkert')}</p>
          <div className="regel">
            <p>
              <strong>{t('feedback.regel')}:</strong> {laas.regel}
            </p>
            <p>
              <strong>{t('feedback.eksempel')}:</strong> {laas.eksempel}
            </p>
          </div>
          <LaesOpKnap key={forkerte} auto dele={beskedDele(t('rum.forkert'), { regel: laas.regel, eksempel: laas.eksempel }, null, false)} />
        </div>
      )}
    </Modal>
  );
}
