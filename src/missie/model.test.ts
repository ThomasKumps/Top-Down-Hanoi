import { describe, expect, it } from 'vitest';
import {
  bied, controleer, kies, deadline, GA_AFSTAND, kanStarten, knoopBij, knopenVan, leesMissies, lopend, maandBegin,
  nieuweMissies, rond, start, stapMissie, waaromNiet, type MissieDef, type Waarneming,
} from './model';

// Een proefmaand in de vorm van mei (verhaalbijbel): kern eerst, dan K2, dan vrije klussen
const DEFS: MissieDef[] = [
  {
    id: 'kern', maand: 0, soort: 'kern', titel: 'Mark and Jodie. Bún chả, then Lâm.', vanzelf: true, venster: { van: 9, tot: 17 },
    begin: 'hotel', mislukt: 'kern_mislukt',
    stappen: [
      { soort: 'ga', plek: 'hotel' },
      { soort: 'begeleid', plek: 'stalletje' },
      { soort: 'praat', knoop: 'kern_eten' },
      { soort: 'geef', aan: 'lam', kijkers: [{ id: 'mark', soort: 'klant', plek: 'bar' }], bij: { gezien: 'kern_gezien', rusteloos: 'kern_jodie' } },
    ],
  },
  { id: 'k2', maand: 0, soort: 'kernmoment', titel: 'Bà Hạnh wants to see me.', na: ['kern'], begin: 'zilverwinkel', mislukt: 'k2_mislukt', stappen: [{ soort: 'tafel', knoop: 'hanh_praten' }] },
  { id: 'og', maand: 0, soort: 'oudeGarde', titel: 'Cô Lan, night market.', na: ['k2'], deadlineDag: 1, venster: { van: 19, tot: 26 }, begin: 'markt', mislukt: 'og_mislukt', stappen: [{ soort: 'ga', plek: 'markt' }, { soort: 'praat', knoop: 'og_lan' }] },
  { id: 'juni', maand: 1, soort: 'kern', titel: 'June.', vanzelf: true, begin: 'hotel', mislukt: 'juni_mislukt', stappen: [{ soort: 'wacht', uur: 12 }] },
];

const PLEK: Record<string, { x: number; z: number }> = { hotel: { x: 0, z: 0 }, stalletje: { x: 20, z: 0 }, markt: { x: 50, z: 0 } };
const w = (o: Partial<Waarneming> = {}): Waarneming => ({ duc: { x: 100, z: 100 }, plek: (n) => PLEK[n], uur: 10, ...o });

describe('missiemodel (hoofdstuk 11)', () => {
  it('de proefmaand is geldig; fouten worden gemeld', () => {
    expect(controleer(DEFS)).toEqual([]);
    const fout = controleer([...DEFS, { ...DEFS[1], id: 'kern' }, { ...DEFS[2], id: 'x', na: ['bestaatniet'], stappen: [] }]);
    expect(fout).toContain('dubbele missie kern');
    expect(fout).toContain('x: na onbekende missie bestaatniet');
    expect(fout).toContain('x: geen stappen');
    expect(knopenVan(DEFS[0]).sort()).toEqual(['kern_eten', 'kern_gezien', 'kern_jodie', 'kern_mislukt']);
  });

  it('levensloop: verborgen, vanzelf aangeboden, start in het venster, stappen, gelukt', () => {
    const st = nieuweMissies(DEFS);
    expect(st.stand.kern).toBe('verborgen');
    maandBegin(st, DEFS, 0);
    expect(st.stand.kern).toBe('aangeboden');
    expect(st.stand.juni).toBe('verborgen'); // andere maand
    expect(kanStarten(st, DEFS, 'kern', 20)).toBe(false); // buiten het venster
    expect(waaromNiet(st, DEFS, DEFS[0], 20)).toBe('later');
    expect(start(st, DEFS, 'kern', 10)).toBe(true);
    expect(st.stand.kern).toBe('bezig');
    // ga: binnen 3 m van het hotel
    expect(stapMissie(st, DEFS, w({ duc: { x: GA_AFSTAND + 0.5, z: 0 } }))).toBeNull();
    expect(stapMissie(st, DEFS, w({ duc: { x: GA_AFSTAND - 0.5, z: 0 } }))).toEqual({ verder: 1 });
    // begeleid: de klanten (niet Đức) bij het stalletje
    expect(stapMissie(st, DEFS, w({ duc: PLEK.stalletje, klanten: { x: 30, z: 0 } }))).toBeNull();
    expect(stapMissie(st, DEFS, w({ klanten: { x: 22, z: 1 } }))).toEqual({ verder: 2 });
    // praat: de juiste knoop is uit
    expect(stapMissie(st, DEFS, w({ knoopUit: 'iets_anders' }))).toBeNull();
    expect(stapMissie(st, DEFS, w({ knoopUit: 'kern_eten' }))).toEqual({ verder: 3 });
    // gebeurtenissen in deze stap
    expect(knoopBij(st, DEFS, 'gezien')).toBe('kern_gezien');
    expect(knoopBij(st, DEFS, 'kwijt')).toBeNull();
    expect(lopend(st, DEFS)?.stap.kijkers).toHaveLength(1);
    // geef: de overdracht aan Lâm is klaar → laatste stap → gelukt
    expect(stapMissie(st, DEFS, w({ gegevenAan: 'lam' }))).toEqual({ gelukt: 'kern' });
    expect(st.stand.kern).toBe('gelukt');
    expect(st.lopend).toBeNull();
  });

  it('één missie tegelijk, `na` bepaalt de volgorde, bied komt uit Ink', () => {
    const st = nieuweMissies(DEFS);
    maandBegin(st, DEFS, 0);
    bied(st, DEFS, 'k2');
    expect(waaromNiet(st, DEFS, DEFS[1], 10)).toBe('eerst'); // eerst de kernmissie
    start(st, DEFS, 'kern', 10);
    expect(waaromNiet(st, DEFS, DEFS[1], 10)).toBe('bezig');
    rond(st, 'mislukt'); // gezien: de kernmissie mislukt, het verhaal loopt door
    expect(st.stand.kern).toBe('mislukt');
    expect(start(st, DEFS, 'k2', 10)).toBe(true);
    expect(() => bied(st, DEFS, 'bestaatniet')).toThrow(/onbekende missie/);
    // bied op een missie die al loopt verandert niets
    bied(st, DEFS, 'k2');
    expect(st.stand.k2).toBe('bezig');
  });

  it('deadline: wat openstaat mislukt na de deadlinedag, met de mislukkingsknoop', () => {
    const st = nieuweMissies(DEFS);
    maandBegin(st, DEFS, 0);
    start(st, DEFS, 'kern', 10);
    bied(st, DEFS, 'og');
    expect(deadline(st, DEFS, 0, 0)).toEqual([]);
    expect(deadline(st, DEFS, 0, 1)).toEqual(['og_mislukt']); // og: deadline vrijdag
    expect(st.stand.og).toBe('mislukt');
    expect(st.stand.kern).toBe('bezig');
    expect(deadline(st, DEFS, 0, 2)).toEqual(['kern_mislukt']); // de lopende missie ook
    expect(st.lopend).toBeNull();
    expect(st.stand.k2).toBe('verborgen'); // nooit aangeboden: mislukt niet
  });

  it('opslaan en lezen; foute waarden vallen terug', () => {
    const st = nieuweMissies(DEFS);
    maandBegin(st, DEFS, 0);
    start(st, DEFS, 'kern', 10);
    st.stap = 2;
    const terug = leesMissies(JSON.parse(JSON.stringify(st)), DEFS);
    expect(terug).toEqual(st);
    expect(leesMissies(null, DEFS)).toEqual(nieuweMissies(DEFS));
    const raar = leesMissies({ stand: { kern: 'bezig', og: 'iets', k2: 'bezig' }, lopend: 'kern', stap: 99 }, DEFS);
    expect(raar.stap).toBe(3); // begrensd tot de laatste stap
    expect(raar.stand.og).toBe('verborgen');
    expect(raar.stand.k2).toBe('aangeboden'); // bezig maar niet lopend
  });

  it('een keuze in Ink hoort bij de lopende missie: ze gaat mee in de save en verdwijnt na afloop', () => {
    const st = nieuweMissies(DEFS);
    kies(st, 'bia');
    expect(st.keuze).toBeNull(); // geen missie
    maandBegin(st, DEFS, 0);
    start(st, DEFS, 'kern', 10);
    kies(st, 'bia');
    expect(leesMissies(JSON.parse(JSON.stringify(st)), DEFS).keuze).toBe('bia');
    rond(st, 'gelukt');
    expect(st.keuze).toBeNull();
  });
});
