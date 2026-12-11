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
/** De tempel op het meer: Ingrid, Paul en hun dochter Lotte (opstelling.ts zet ze neer). */
const GEZELSCHAP: Opstelling[] = [
  { id: 'ingrid', soort: 'klant', plek: 'meerhotel' },
  { id: 'paul', soort: 'klant', plek: 'meerhotel' },
  { id: 'lotte', soort: 'klant', plek: 'meerhotel' },
];
const LAM: Opstelling = { id: 'lam', soort: 'contact', plek: 'bar' };

export const MISSIES: readonly MissieDef[] = [
  {
    // Ziekenhuisbezoek mei: De eerste envelop (hoofdstuk 13, ink/ziekenhuis.ink). Verplicht: het laatste van
    // de maand; Đức gaat zelf op de laatste speldag (notitieboek), anders gebeurt het aan het einde van die dag.
    id: 'zh_mei',
    maand: 0,
    soort: 'ziekenhuis',
    titel: 'Ba, at the hospital. The envelope for the doctor.',
    vanzelf: true,
    verplicht: true,
    begin: 'ziekenhuis',
    stappen: [{ soort: 'praat', knoop: 'zh_mei' }],
  },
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
    // Factieklus oude garde mei: Eerste aflossing (verhaalbijbel). Bà Hạnh biedt haar aan in K2 (ink/hanh.ink).
    // Vrijdag- of zaterdagavond, de nachtmarkt (voorstel 18–02 u).
    id: 'og_aflossing',
    maand: 0,
    soort: 'oudeGarde',
    titel: 'Cô Lan, night market. Bà Hạnh is owed.',
    venster: { van: 18, tot: 26, dagen: [1, 2] },
    begin: 'colan',
    mislukt: 'og_mislukt',
    stappen: [
      { soort: 'praat', knoop: 'og_lan' },
      { soort: 'ga', plek: 'zilverwinkel' },
      { soort: 'praat', knoop: 'og_afleveren' },
    ],
  },
  {
    // Toeristenklus mei: De tempel op het meer (hoofdstuk 12, 12.1). Een rustmissie: geen gebeurtenis laat
    // haar mislukken; alleen de deadline. Overdag, als de tempel open is (voorstel 8–18 u). Aan het meer (?plek=meer).
    id: 'tempel_meer',
    maand: 0,
    soort: 'toerist',
    titel: 'Three tourists, the lake temple.',
    vanzelf: true,
    rust: true,
    venster: { van: 8, tot: 18 },
    begin: 'meerhotel',
    mislukt: 'tempel_mislukt',
    stappen: [
      { soort: 'praat', knoop: 'tempel_ophalen', kijkers: GEZELSCHAP },
      { soort: 'begeleid', plek: 'brug', kijkers: GEZELSCHAP, bij: { rusteloos: 'tempel_rusteloos' } },
      { soort: 'praat', knoop: 'tempel_legende', kijkers: GEZELSCHAP },
      { soort: 'begeleid', plek: 'tempel', kijkers: GEZELSCHAP, bij: { rusteloos: 'tempel_rusteloos' } },
      { soort: 'praat', knoop: 'tempel_stokjes', kijkers: GEZELSCHAP },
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
