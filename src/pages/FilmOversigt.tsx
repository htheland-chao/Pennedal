import { harTekst, kapitler, t, type FilmTrin, type TekstId } from '../content';
import { hentIndstillinger, gemIndstillinger } from '../data/gem';
import { filmLinjer, filmTal, type OversigtLinje } from '../engine/film/oversigt';

/**
 * Udviklerside til filmsekvenserne (5. december 2026, fase 6). Åbnes med ?film=1.
 * Viser hver sekvens som en liste af trin og kan afspille den i spillet, også med "Mindre uhygge".
 */

/** Navnet på en figur, en taler eller hovedpersonen. */
function navn(id: string): string {
  if (id === 'spiller') return t('film.side.spiller');
  const n = `taler.${id}`;
  return harTekst(n) ? t(n) : id;
}

function linjeTekst(l: OversigtLinje): string {
  const v: Record<string, string | number> = { ...l.v };
  if (typeof v.figur === 'string') v.figur = navn(v.figur);
  if (typeof v.talere === 'string') v.talere = v.talere.split(',').map(navn).join(', ');
  return t(`film.side.trin.${l.tekst}` as TekstId, v);
}

/** Afspiller sekvensen i spillet: hopper til trinnet, med eller uden "Mindre uhygge". */
function afspil(id: string, mindreUhygge: boolean) {
  gemIndstillinger({ ...hentIndstillinger(), mindreUhygge });
  location.href = `${location.pathname}?hop=${encodeURIComponent(id)}`;
}

export function FilmOversigt() {
  const film = kapitler.flatMap((k) => k.trin.filter((tr): tr is FilmTrin => tr.type === 'film').map((tr) => ({ k, tr })));
  return (
    <main className="lydkorrektur filmoversigt">
      <h1>{t('film.side.titel')}</h1>
      <p>{t('film.side.intro', { antal: film.length })}</p>
      {film.map(({ k, tr }) => {
        const tal = filmTal(tr.handlinger);
        const sted = k.steder[tr.sted];
        return (
          <section key={tr.id} className="film-kort">
            <h2>{t('film.side.overskrift', { kapitel: k.kapitel, id: tr.id })}</h2>
            <p>
              {t('film.side.sted', { sted: sted?.navn ?? tr.sted })}{' '}
              {tr.objekt ? t('film.side.start.objekt', { figur: navn(tr.objekt) }) : t('film.side.start.selv')}
            </p>
            <p className="lille-tekst">{t('film.side.tal', { replikker: tal.replikker, s: tal.billedtid })}</p>
            <ul className="film-trin">
              {filmLinjer(tr.handlinger).map((l, i) => (
                <li key={i} style={{ marginInlineStart: `${l.dybde * 1.5}em` }}>
                  {linjeTekst(l)}
                </li>
              ))}
            </ul>
            <div className="knaprad">
              <button type="button" className="knap knap-primaer" onClick={() => afspil(tr.id, false)}>
                {t('film.side.afspil')}
              </button>
              <button type="button" className="knap" onClick={() => afspil(tr.id, true)}>
                {t('film.side.afspil.mild')}
              </button>
            </div>
          </section>
        );
      })}
    </main>
  );
}
