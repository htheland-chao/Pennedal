import { useMemo, useState } from 'react';
import { t, type OgTekst } from '../content';
import { klip, klippetFaerdig, parseOgTekst, tomOgTilstand, visOrd, visTekst, type OgTilstand } from '../mechanics/ogorm';
import { OgormOevelse } from './ogorm/OgormOevelse';
import { Orm } from './ogorm/Orm';
import type { OpgaveApi } from './OpgaveRamme';
import { LaesOpKnap } from './Tekst';

/** Øveormen vises, første gang eleven møder Og-ormen, efter at spillet er åbnet. Den kan altid ses igen med knappen. */
let harOevet = false;

const TRIN = ['ogorm.trin.1', 'ogorm.trin.2', 'ogorm.trin.3'] as const;

/**
 * Og-ormen: klip ormen i stykker (Henrik, 8. november 2026). Ormen er én lang sætning, og hvert "og" er et led.
 * Eleven trykker på et "og", hvor en ny sætning begynder. Det store begyndelsesbogstav kommer selv, med en forklaring.
 * Et "og", der binder to ting sammen, kan ikke klippes: så viser spillet, hvad der ville stå alene, og reglen (krav 6).
 */
export function OgormOpgave({ tekst, api }: { tekst: OgTekst; api: OpgaveApi }) {
  const tokens = useMemo(() => parseOgTekst(tekst.tekst), [tekst]);
  const [oever, setOever] = useState(!harOevet);
  const [tilstand, setTilstand] = useState<OgTilstand>(tomOgTilstand);
  const [nytStort, setNytStort] = useState<number | null>(null);
  const [av, setAv] = useState<{ i: number; nr: number } | null>(null);
  const alle = tokens.filter((x) => x.ogType === 's').length;
  const klippet = tilstand.punktummer.length;

  if (oever)
    return (
      <OgormOevelse
        onFaerdig={() => {
          harOevet = true;
          setOever(false);
        }}
      />
    );

  function klipVed(i: number) {
    if (api.laast) return;
    const r = klip(tokens, tilstand, i);
    if (!r.ok) {
      setAv((x) => ({ i, nr: (x?.nr ?? 0) + 1 }));
      const nr = tokens.slice(0, i).filter((x) => x.ogType === 'b').length;
      api.tjek(false, t('ogorm.fejl.alene', { stykke: tekst.alene?.[nr] ?? '' }));
      return;
    }
    setAv(null);
    setTilstand(r.tilstand);
    setNytStort(r.stort);
    if (klippetFaerdig(tokens, r.tilstand)) api.tjek(true);
  }

  return (
    <div className="ogorm ogorm-klip" data-tekst-id={tekst.id}>
      <div className="ogorm-hoved">
        <p className="instruks">{t('ogorm.klip.instruks')}</p>
        <LaesOpKnap auto dele={(['ogorm.klip.instruks', ...TRIN] as const).map((id) => ({ tekst: t(id), figur: 'fortaeller' as const }))} />
        {!api.laast && (
          <button type="button" className="knap knap-lille" onClick={() => setOever(true)}>
            {t('ogorm.oev.igen')}
          </button>
        )}
      </div>
      <ol className="ogorm-trin">
        {TRIN.map((id) => (
          <li key={id}>{t(id)}</li>
        ))}
      </ol>

      <Orm
        tokens={tokens}
        tilstand={tilstand}
        onKlip={klipVed}
        laast={api.laast}
        kryber={api.loest}
        nytStort={nytStort}
        av={av}
        efter={(s) => <LaesOpKnap tekst={visTekst(tokens.filter((_, i) => s.includes(i)), tomOgTilstand())} figur="fortaeller" ikon />}
      />

      <div aria-live="polite">
        {!api.loest && <p className="ogorm-ny">{t('ogorm.klip.tilbage', { antal: klippet, alle })}</p>}
        {nytStort !== null && !api.loest && <p>{t('ogorm.klip.stort', { ord: visOrd(tokens, tilstand, nytStort) })}</p>}
        {api.loest && <p className="facit">{visTekst(tokens, tilstand)}</p>}
      </div>
    </div>
  );
}
