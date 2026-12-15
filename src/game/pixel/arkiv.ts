/**
 * Fodnoternes kælder (kapitel 5, 9. november 2026): Fru Fodnote, Den Tvivlende Sætning, fodnotetal, det grønne hæfte
 * og Den Ufærdige på kortet. Tegnet til Pennedal. Ingen bogstaver eller tal: fodnotetallene er små, hvide lapper.
 */
import type { Tegnkort } from './sprites';

/** Den Tvivlende Sætning: et ark papir, der er to halvdele med hver sit ansigt. */
export const TVIVL: Tegnkort = {
  raekker: [
    '..KKKKKKKKKK..',
    '.KPPPPPPPPPPK.',
    'KPPPPPPPPPPPPK',
    'KPEPPPPKpppppK',
    'KPPPPPPKpEpppK',
    'KPPddPPKppddpK',
    'KPPPPPPKpppppK',
    'KPKKKPPKpKKKpK',
    'KPPPPPPKpppppK',
    'KPPddPPKppddpK',
    'KPPPPPPKpppppK',
    '.KPPPPPKppppK.',
    '..KKPPPKppKK..',
    '....KKKKKK....',
  ],
  palet: { K: '#222222', P: '#f4efe0', p: '#c9dcf2', E: '#222222', d: '#8a8a8a' },
};

/** Et fodnotetal, der er faldet af: en lille, hvid papirlap, der lyser svagt. */
export const FODNOTETAL: Tegnkort = {
  raekker: [
    '..KKKK..',
    '.KWWWWK.',
    'KWWddWWK',
    'KWWWWWWK',
    '.KWdWWK.',
    '..KKKK..',
  ],
  palet: { K: '#8a7656', W: '#f4efe0', d: '#d9b56f' },
};

/** Det grønne hæfte på gulvet med skyggen og de store øjne på forsiden. */
export const HAEFTE_KORT: Tegnkort = {
  raekker: [
    'KKKKKKKKKKKK',
    'KGGGGGGGGGgK',
    'KGGGGGGGGGgK',
    'KGGGsssGGGgK',
    'KGGsEsEsGGgK',
    'KGGsssssGGgK',
    'KGGGsssGGGgK',
    'KGGGGGGGGGgK',
    'KKKKKKKKKKKK',
  ],
  palet: { K: '#222222', G: '#4f9467', g: '#356c4d', s: '#3a3560', E: '#f3ead2' },
};

