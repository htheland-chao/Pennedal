import { t, type RumTrin } from '../../content';

export type RumTing = { navn: string; fundet: boolean };

/** Det, man skal bruge for at åbne låsen i et escape room, og om det ligger i tasken. */
export const rumTing = (rum: RumTrin, taske: string[]): RumTing[] =>
  rum.laas.kraever.map((id) => ({ navn: rum.fund.find((f) => f.ting === id)?.tingNavn ?? id, fundet: taske.includes(id) }));

/** Huskelisten: hvad er fundet, og hvad mangler (17. december 2026). */
export function Findeliste({ ting }: { ting: RumTing[] }) {
  return (
    <ul className="findeliste">
      {ting.map((x, i) => (
        <li key={i} className={x.fundet ? 'fundet' : undefined}>
          <span className="findeboks" aria-hidden="true" />
          <span>
            {x.navn} <span className="sr-only">({t(x.fundet ? 'rum.liste.fundet' : 'rum.liste.mangler')})</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
