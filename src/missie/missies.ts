/**
 * Alle missies (hoofdstuk 11): één lijst gegevensblokken. De missies van mei komen hier in stap 4;
 * `proef` is een proefmissie voor het testpaneel (de overdracht uit 10.4 stap 5 als stap).
 */
import type { MissieDef } from './model';

export const MISSIES: readonly MissieDef[] = [
  {
    id: 'proef',
    maand: 0,
    soort: 'toerist',
    titel: 'A test job for Lâm.',
    begin: 'stalletje',
    mislukt: 'proef_mislukt',
    stappen: [
      { soort: 'praat', knoop: 'proef_begin' },
      {
        soort: 'geef',
        aan: 'lam',
        kijkers: [
          { id: 'mark', soort: 'klant', plek: 'stalletje' },
          { id: 'jodie', soort: 'klant', plek: 'stalletje' },
          { id: 'lam', soort: 'contact', plek: 'deur' },
        ],
        bij: { argwanend: 'proef_argwanend', gezien: 'proef_gezien', rusteloos: 'proef_rusteloos' },
      },
      { soort: 'praat', knoop: 'proef_einde' },
    ],
  },
];

export const MISSIE_IDS: readonly string[] = MISSIES.map((m) => m.id);
