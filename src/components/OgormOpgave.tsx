import { useMemo, useState } from 'react';
import { t, type OgTekst } from '../content';
import { spilEffekt } from '../lyd/effekter';
import { klipEllerLim, parseOgTekst, tjekOgorm, tomOgTilstand, visTekst, type OgTilstand } from '../mechanics/ogorm';
import { OgormOevelse } from './ogorm/OgormOevelse';
import { Orm } from './ogorm/Orm';
import type { OpgaveApi } from './OpgaveRamme';
import { LaesOpKnap } from './Tekst';

/** Øveormen vises, første gang eleven møder Og-ormen, efter at spillet er åbnet. Den kan altid ses igen med knappen. */
let harOevet = false;

const TRIN = ['ogorm.trin.1', 'ogorm.trin.2', 'ogorm.trin.3'] as const;

/**
 * Og-ormen: klip ormen i stykker (Henrik, 8. november 2026). Ormen er én lang sætning, og hvert "og" er et led.
 * Alle "og" ser ens ud og kan klippes og limes igen. Spillet siger først, om det er rigtigt, når eleven trykker på
 * Tjek ormen (17. december 2026), så man skal læse stykkerne i stedet for at prøve alle knapper. Det store
 * begyndelsesbogstav kommer selv. Et forkert svar peger på stedet og forklarer hvorfor (krav 6).
 */
export function OgormOpgave({ tekst, api }: { tekst: OgTekst; api: OpgaveApi }) {
  const tokens = useMemo(() => parseOgTekst(tekst.tekst), [tekst]);
  const [oever, setOever] = useState(!harOevet);
  const [tilstand, setTilstand] = useState<OgTilstand>(tomOgTilstand);
  const [nytStort, setNytStort] = useState<number | null>(null);
  const [fejl, setFejl] = useState<number | null>(null);

  if (oever)
    return (
      <OgormOevelse
        onFaerdig={() => {
          harOevet = true;
          setOever(false);
        }}
      />
    );

  function skift(i: number) {
    if (api.laast) return;
    const ny = klipEllerLim(tokens, tilstand, i);
    spilEffekt('knap');
    setTilstand(ny);
    setNytStort(ny.punktummer.includes(i) ? i + 1 : null);
    setFejl(null);
    api.ryd();
  }

  function tjek() {
    const r = tjekOgorm(tokens, tilstand);
    if (r.ok) {
      api.tjek(true);
      return;
    }
    setFejl(r.indeks);
    const nr = tokens.slice(0, r.indeks).filter((x) => x.ogType === 'b').length;
    api.tjek(false, r.fejl === 'bliv' ? t('ogorm.fejl.alene', { stykke: tekst.alene?.[nr] ?? '' }) : t('ogorm.fejl.mangler'));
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
        onKlip={skift}
        onLim={skift}
        laast={api.laast}
        kryber={api.loest}
        nytStort={nytStort}
        fejl={fejl}
        efter={(s) => <LaesOpKnap tekst={visTekst(tokens.filter((_, i) => s.includes(i)), tomOgTilstand())} figur="fortaeller" ikon />}
      />

      {!api.laast && (
        <div className="knaprad">
          <button type="button" className="knap knap-primaer" onClick={tjek}>
            {t('ogorm.tjek')}
          </button>
        </div>
      )}
      <div aria-live="polite">{api.loest && <p className="facit">{visTekst(tokens, tilstand)}</p>}</div>
    </div>
  );
}
