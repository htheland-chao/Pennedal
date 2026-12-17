import { t, type RumFund } from '../content';
import { Modal } from './Modal';
import { Findeliste, type RumTing } from './rum/Findeliste';
import { LaesOpKnap } from './Tekst';

/** Det, man finder, når man undersøger noget i et escape room: en tekst og måske en seddel at læse. */
export function FundVindue({ titel, fund, onLuk }: { titel: string; fund: RumFund; onLuk: () => void }) {
  return (
    <Modal titel={titel} onLuk={onLuk} klasse="rum-vindue">
      <h2>{titel}</h2>
      <p className="fortaeller">{fund.tekst}</p>
      {fund.laesning && (
        <div className="seddel">
          {fund.laesning.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </div>
      )}
      <LaesOpKnap
        auto
        dele={[{ tekst: fund.tekst, figur: 'fortaeller' }, ...(fund.laesning ?? []).map((l) => ({ tekst: l, figur: 'fortaeller' as const }))]}
      />
      <div className="knaprad">
        <button type="button" className="knap knap-primaer" onClick={onLuk} autoFocus>
          {t('rum.luk')}
        </button>
      </div>
    </Modal>
  );
}

/** Når låsen ikke kan åbnes endnu: hvad man har fundet, og hvad man mangler. */
export function ManglerVindue({ titel, tekst, ting, onLuk }: { titel: string; tekst: string; ting: RumTing[]; onLuk: () => void }) {
  return (
    <Modal titel={titel} onLuk={onLuk} klasse="rum-vindue">
      <h2>{titel}</h2>
      <p className="fortaeller">{tekst}</p>
      <LaesOpKnap auto tekst={tekst} figur="fortaeller" />
      <Findeliste ting={ting} />
      <div className="knaprad">
        <button type="button" className="knap knap-primaer" onClick={onLuk} autoFocus>
          {t('rum.luk')}
        </button>
      </div>
    </Modal>
  );
}
