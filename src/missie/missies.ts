/**
 * Alle missies (hoofdstuk 11): één lijst gegevensblokken. Ink: ink/<id>.ink. De opstelling per stap
 * staat in opstelling.ts, de plekken in plekken.ts. `proef` is een proefmissie voor het testpaneel.
 */
import type { MissieDef, Opstelling } from './model';

/** Mei: Mark en Jodie als klanten (hun plek zet opstelling.ts per stap). */
const KLANTEN: Opstelling[] = [
  { id: 'mark', soort: 'klant', plek: 'hotel' },
  { id: 'jodie', soort: 'klant', plek: 'hotel' },
];
const LAM: Opstelling = { id: 'lam', soort: 'contact', plek: 'bar' };

export const MISSIES: readonly MissieDef[] = [
  {
    // Kernmissie mei (verhaalbijbel; 11.1). Venster: overdag (voorstel 7–19 u; het spel begint om 7:00)
    id: 'bun_cha',
    maand: 0,
    soort: 'kern',
    titel: 'Mark and Jodie: bún chả. And an envelope.',
    vanzelf: true,
    venster: { van: 7, tot: 19 },
    begin: 'hotel',
    mislukt: 'bun_mislukt',
    stappen: [
      { soort: 'praat', knoop: 'bun_ophalen', kijkers: KLANTEN },
      { soort: 'begeleid', plek: 'buncha', kijkers: KLANTEN, bij: { rusteloos: 'bun_rusteloos' } },
      { soort: 'praat', knoop: 'bun_eten', kijkers: KLANTEN },
      { soort: 'begeleid', plek: 'bar', kijkers: KLANTEN, bij: { rusteloos: 'bun_rusteloos' } },
      { soort: 'praat', knoop: 'bun_karaoke', kijkers: [...KLANTEN, LAM] },
      {
        soort: 'geef',
        aan: 'lam',
        kijkers: [...KLANTEN, LAM],
        // Geen zin bij argwanend: een gesprek zou het vasthouden onderbreken; de gele kegel waarschuwt
        bij: { rusteloos: 'bun_rusteloos_bar', gezien: 'bun_gezien' },
      },
      { soort: 'praat', knoop: 'bun_pakje', kijkers: [...KLANTEN, LAM] },
      { soort: 'praat', knoop: 'bun_boodschapper', kijkers: [...KLANTEN, LAM, { id: 'tung', soort: 'contact', plek: 'bar' }] },
      { soort: 'praat', knoop: 'bun_fooi', kijkers: KLANTEN },
    ],
  },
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
