/**
 * Holdets og væsnernes kampfigurer (15. december 2026), tegnet i Gemini-appen og lavet om til tegnkort med
 * scripts/portraet-browser/kamp-til-ts.mjs --figurer. De har samme fine pixel som spillerens kampfigur og vises i skala 1.
 * Holdet kigger mod højre, og væsnerne kigger mod venstre, så ingen af dem skal spejles.
 */
import type { VaesenId } from '../../mechanics/kamp';
import { KAMP_AESELOERE } from './kampfigurer/aeseloere';
import { KAMP_BLAEKLING } from './kampfigurer/blaekling';
import { KAMP_EKKO } from './kampfigurer/ekko';
import { KAMP_HALVSAETNING } from './kampfigurer/halvsaetning';
import { KAMP_KLATTEN } from './kampfigurer/klatten';
import { KAMP_KRUSEDULLE } from './kampfigurer/krusedulle';
import { KAMP_STUMMING } from './kampfigurer/stumming';
import { KAMP_TOMORDET } from './kampfigurer/tomordet';
import { KAMP_TVIVL } from './kampfigurer/tvivl';
import { KAMP_VIMS } from './kampfigurer/vims';
import type { Tegnkort } from './sprites';

/** Tom plads øverst og i siderne, så bevægelserne (kampbevaegelser.ts) ikke skærer figuren over. Fødderne står nederst. */
export const LUFT = 2;
function medLuft(k: Tegnkort): Tegnkort {
  const side = '.'.repeat(LUFT);
  const tom = '.'.repeat(k.raekker[0].length + 2 * LUFT);
  return { raekker: [...Array<string>(LUFT).fill(tom), ...k.raekker.map((r) => side + r + side)], palet: k.palet };
}

export const HOLD_KAMP = {
  fugl: medLuft(KAMP_AESELOERE),
  vims: medLuft(KAMP_VIMS),
  klatten: medLuft(KAMP_KLATTEN),
};

export const VAESEN_KAMP: Record<VaesenId, Tegnkort> = {
  tomordet: medLuft(KAMP_TOMORDET),
  stumming: medLuft(KAMP_STUMMING),
  ekko: medLuft(KAMP_EKKO),
  tvivl: medLuft(KAMP_TVIVL),
  krusedulle: medLuft(KAMP_KRUSEDULLE),
  halvsaetning: medLuft(KAMP_HALVSAETNING),
  blaekling: medLuft(KAMP_BLAEKLING),
};
