/**
 * Figurerne på kortet og i banerne (15. december 2026), tegnet i Gemini-appen og lavet om til tegnkort med
 * scripts/portraet-browser/kort-til-ts.mjs. Samme pixelstørrelse som spillerens gå-figur (mennesker cirka 16 x 24).
 * Øjnene har tegnene E og W, så figurerne kan blinke (lukOejne i liv.ts).
 */
import { KORT_AESELOERE } from './kortfigurer/aeseloere';
import { KORT_BEDSTEMOR } from './kortfigurer/bedstemor';
import { KORT_BIP } from './kortfigurer/bip';
import { KORT_BLAAKJOLE } from './kortfigurer/blaakjole';
import { KORT_BONDE } from './kortfigurer/bonde';
import { KORT_BORGMESTER } from './kortfigurer/borgmester';
import { KORT_EKKO } from './kortfigurer/ekko';
import { KORT_FODNOTE } from './kortfigurer/fodnote';
import { KORT_GRUMSEN } from './kortfigurer/grumsen';
import { KORT_GULKJOLE } from './kortfigurer/gulkjole';
import { KORT_HALVFUGL } from './kortfigurer/halvfugl';
import { KORT_HALVSAETNING } from './kortfigurer/halvsaetning';
import { KORT_HOLM } from './kortfigurer/holm';
import { KORT_KLATTEN } from './kortfigurer/klatten';
import { KORT_KRUSEDULLE } from './kortfigurer/krusedulle';
import { KORT_LANTERNE } from './kortfigurer/lanterne';
import { KORT_LUP } from './kortfigurer/lup';
import { KORT_PORTVAGT } from './kortfigurer/portvagt';
import { KORT_PRINSESSE } from './kortfigurer/prinsesse';
import { KORT_RAABER } from './kortfigurer/raaber';
import { KORT_RIMFOD } from './kortfigurer/rimfod';
import { KORT_ROEDHAAR } from './kortfigurer/roedhaar';
import { KORT_SKYGGEN } from './kortfigurer/skyggen';
import { KORT_SNEGL } from './kortfigurer/snegl';
import { KORT_STUMMING } from './kortfigurer/stumming';
import { KORT_TOMORDET } from './kortfigurer/tomordet';
import { KORT_TVIVL } from './kortfigurer/tvivl';
import { KORT_UFAERDIGE } from './kortfigurer/ufaerdige';
import { KORT_VIMS } from './kortfigurer/vims';
import type { Tegnkort } from './sprites';

/** Æseløre kigger mod venstre. Scenerne spejler ham, når han flyver mod højre. */
export const KORT_FUGL = KORT_AESELOERE;
export { KORT_KLATTEN };

/** Figuren for hver form på et sted (feltet form i kapitlernes JSON). */
export const FORM_FIGUR: Record<string, Tegnkort> = {
  gnom: KORT_KLATTEN,
  fugl: KORT_AESELOERE,
  vims: KORT_VIMS,
  tomord: KORT_TOMORDET,
  stumming: KORT_STUMMING,
  halvfugl: KORT_HALVFUGL,
  rimfod: KORT_RIMFOD,
  ekko: KORT_EKKO,
  fodnote: KORT_FODNOTE,
  tvivl: KORT_TVIVL,
  ufaerdige: KORT_UFAERDIGE,
  snegl: KORT_SNEGL,
  krusedulle: KORT_KRUSEDULLE,
  prinsesse: KORT_PRINSESSE,
  lup: KORT_LUP,
  grumsen: KORT_GRUMSEN,
  bip: KORT_BIP,
  halvsaetning: KORT_HALVSAETNING,
  skygge: KORT_SKYGGEN,
};

/** Navngivne mennesker (formen person) ud fra deres id. */
export const PERSON_FIGUR: Record<string, Tegnkort> = {
  holm: KORT_HOLM,
  borgmester: KORT_BORGMESTER,
  lanterne: KORT_LANTERNE,
  portvagt: KORT_PORTVAGT,
  raaber: KORT_RAABER,
};

/** Borgerne på torvet (formen borger) ud fra tøjets farve i kapitlet, så to naboer ikke ligner hinanden. */
export const BORGER_FIGUR: Record<string, Tegnkort> = {
  '#3d7a57': KORT_BONDE,
  '#e5c03a': KORT_GULKJOLE,
  '#e67e22': KORT_ROEDHAAR,
  '#7b4bb3': KORT_BEDSTEMOR,
  '#2c6fbb': KORT_BLAAKJOLE,
};
