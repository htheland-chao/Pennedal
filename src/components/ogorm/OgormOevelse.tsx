import { useState } from 'react';
import { ogorm, t } from '../../content';
import { spilEffekt } from '../../lyd/effekter';
import { klip, parseOgTekst, tomOgTilstand, type OgTilstand } from '../../mechanics/ogorm';
import { LaesOpKnap } from '../Tekst';
import { Orm } from './Orm';

const tokens = parseOgTekst(ogorm.oevelse);
const RIGTIGT = tokens.findIndex((x) => x.ogType === 's');

/**
 * Øveormen (17. december 2026, fordi eleverne ikke vidste, hvad de skulle gøre): ét klip sammen med spillet.
 * Det rigtige "og" lyser. Bagefter kan man se, hvad der skete, og hvorfor det andet "og" blev stående. Tæller ikke som svar.
 */
export function OgormOevelse({ onFaerdig }: { onFaerdig: () => void }) {
  const [tilstand, setTilstand] = useState<OgTilstand>(tomOgTilstand);
  const klippet = tilstand.punktummer.length > 0;
  const ider = klippet ? (['ogorm.oev.efter.1', 'ogorm.oev.efter.2'] as const) : (['ogorm.oev.foer.1', 'ogorm.oev.foer.2'] as const);
  return (
    <div className="ogorm ogorm-oevelse">
      <p className="oev-maerke">{t('ogorm.oev.titel')}</p>
      <div aria-live="polite">
        {ider.map((id, i) => (
          <p key={id} className={i === (klippet ? 0 : 1) ? 'instruks' : undefined}>
            {t(id)}
          </p>
        ))}
      </div>
      <LaesOpKnap key={String(klippet)} auto dele={ider.map((id) => ({ tekst: t(id), figur: 'fortaeller' as const }))} />
      <Orm
        tokens={tokens}
        tilstand={tilstand}
        laast={klippet}
        kun={klippet ? undefined : RIGTIGT}
        nytStort={klippet ? RIGTIGT + 1 : null}
        onKlip={(i) => {
          const r = klip(tokens, tilstand, i);
          if (!r.ok) return;
          spilEffekt('rigtig');
          setTilstand(r.tilstand);
        }}
      />
      {klippet && (
        <div className="knaprad">
          <button type="button" className="knap knap-primaer" onClick={onFaerdig} autoFocus>
            {t('ogorm.oev.videre')}
          </button>
        </div>
      )}
    </div>
  );
}
