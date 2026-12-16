/** Ikonerne i public/menu/ (Gemini, 17. december 2026, klippet af scripts/menu-til-png.mjs). */
export const IKONER = ['taske', 'bog', 'tandhjul', 'kort', 'slaa', 'lyt', 'skjold', 'venner', 'lygte', 'stoevler', 'noegle', 'rulle', 'hjerte', 'stjerne', 'film', 'laerer'] as const;
export type IkonNavn = (typeof IKONER)[number];
export const ikonSti = (navn: IkonNavn): string => `${import.meta.env.BASE_URL}menu/ikon-${navn}.png`;

/** Et lille pixelikon ved siden af teksten på en knap. Teksten siger det hele, så ikonet læses ikke op. */
export function Ikon({ navn }: { navn: IkonNavn }) {
  return <img className="ikon" src={ikonSti(navn)} alt="" aria-hidden="true" width={40} height={40} draggable={false} />;
}
