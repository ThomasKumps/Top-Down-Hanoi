import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { compileerInk } from './inkCompile';
import { leesInkMap } from './inkPlugin';
import { Gesprek, koppel, leesActies, type Regel, type Stap, type TafelStand, type Wereld } from './reader';

/** Hoofdstuk 8 stap 3: de tafeltags in de lezer. */

const WERELD: Wereld = {
  meter: () => 0,
  verschuif: () => {},
  maand: () => 1,
  dag: () => 1,
  uur: () => 9,
  weer: () => 'droog',
  jubileum: () => 0,
  gestolen: () => false,
  klus: () => {},
  spoor: () => {},
  bied: () => {},
  gelukt: () => {},
  mislukt: () => {},
  missie: () => 'verborgen',
  lot: () => 'gunstig',
  kieu: () => 'rustig',
  magLot: () => true,
  envelop: () => true,
  aanhouding: () => 'gestolen',
  boete: () => 2,
  inbeslag: () => 'geen',
};

function gesprekUit(json: string, knoop: string) {
  const story = new Story(json);
  koppel(story, WERELD);
  return new Gesprek(story, knoop);
}

function speel(g: Gesprek, keuzes: number[]) {
  const stappen: Stap[] = [];
  for (let i = 0; i < 100; i++) {
    const s = g.volgende();
    stappen.push(s);
    if (s.soort === 'einde') break;
    if (s.soort === 'keuzes') g.kies(keuzes.shift() ?? 0);
  }
  return stappen;
}

const regels = (stappen: Stap[]) => stappen.flatMap((s) => (s.soort === 'regel' ? [s.regel] : []));
const acties = (r: Regel[]) => r.flatMap((x) => x.acties ?? []);

function eigen(ink: string, knoop = 'start') {
  const r = compileerInk({ 'main.ink': ink });
  expect(r.fouten).toEqual([]);
  return gesprekUit(r.json!, knoop);
}

describe('leesActies', () => {
  const stand = (): TafelStand => ({ open: false, gastheer: '' });

  it('tafel open en dicht; schenken voor de ander, of voor wie genoemd wordt', () => {
    const s = stand();
    const m: string[] = [];
    const meld = (t: string) => m.push(t);
    expect(leesActies(['tafel: zilverwinkel, hanh'], s, meld)).toEqual([{ soort: 'tafel', plek: 'zilverwinkel', gastheer: 'hanh' }]);
    expect(leesActies(['schenk: duc', 'schenk: Hạnh', 'schenk: hanh, hanh', 'drink: duc', 'envelop'], s, meld)).toEqual([
      { soort: 'schenk', wie: 'duc', voor: 'gast' },
      { soort: 'schenk', wie: 'gast', voor: 'duc' },
      { soort: 'schenk', wie: 'gast', voor: 'gast' },
      { soort: 'drink', wie: 'duc' },
      { soort: 'envelop' },
    ]);
    expect(leesActies(['tafel: uit'], s, meld)).toEqual([{ soort: 'tafel-uit' }]);
    expect(m).toEqual([]);
    expect(s.open).toBe(false);
  });

  it('leest het tempelbeeld (12.1): # tempel: vraag, # schud, # tempel: uit', () => {
    const s = stand();
    const m: string[] = [];
    const meld = (t: string) => m.push(t);
    expect(leesActies(['schud'], s, meld)).toEqual([]);
    expect(m).toHaveLength(1);
    expect(leesActies(['tempel: Thanh'], s, meld)).toEqual([{ soort: 'tempel', vraag: 'thanh' }]);
    expect(leesActies(['schud'], s, meld)).toEqual([{ soort: 'schud' }]);
    // Geen thee in de tempel
    expect(leesActies(['schenk: duc'], s, meld)).toEqual([]);
    expect(leesActies(['tempel: uit'], s, meld)).toEqual([{ soort: 'tafel-uit' }]);
    expect(s.open).toBe(false);
    expect(leesActies(['tempel: geld'], s, meld)).toEqual([]);
    expect(m).toHaveLength(3);
  });

  it('leest het bedbeeld (13.1): # bed: gang|raam, # bed: uit', () => {
    const s = stand();
    const m: string[] = [];
    const meld = (t: string) => m.push(t);
    expect(leesActies(['bed: uit'], s, meld)).toEqual([]);
    expect(leesActies(['bed: Raam'], s, meld)).toEqual([{ soort: 'bed', plek: 'raam' }]);
    expect(s.gastheer).toBe('thanh');
    // Geen thee en geen tempel aan het bed
    expect(leesActies(['schenk: duc', 'tempel: thanh'], s, meld)).toEqual([]);
    expect(leesActies(['bed: uit'], s, meld)).toEqual([{ soort: 'tafel-uit' }]);
    expect(s.open).toBe(false);
    expect(leesActies(['bed: zaal'], s, meld)).toEqual([]);
    expect(leesActies(['bed: gang'], s, meld)).toEqual([{ soort: 'bed', plek: 'gang' }]);
    expect(m).toHaveLength(4);
  });

  it('leest de handelingen aan het bed (13.1): boek, arts, envelop', () => {
    const s = stand();
    const m: string[] = [];
    const meld = (t: string) => m.push(t);
    expect(leesActies(['boek: geef', 'arts'], s, meld)).toEqual([]);
    expect(m).toHaveLength(2);
    leesActies(['bed: gang'], s, meld);
    expect(leesActies(['boek: tas', 'boek: geef', 'boek: open', 'boek: open, Duc', 'boek: dicht'], s, meld)).toEqual([
      { soort: 'boek', wat: 'tas' },
      { soort: 'boek', wat: 'geef' },
      { soort: 'boek', wat: 'open', wie: 'thanh' },
      { soort: 'boek', wat: 'open', wie: 'duc' },
      { soort: 'boek', wat: 'dicht' },
    ]);
    // De envelop kan pas als de arts er is; daarna gaat hij weg
    expect(leesActies(['envelop: arts'], s, meld)).toEqual([]);
    expect(leesActies(['arts', 'envelop: arts', 'arts: weg'], s, meld)).toEqual([{ soort: 'arts', weg: false }, { soort: 'bed-envelop' }, { soort: 'arts', weg: true }]);
    expect(leesActies(['arts: weg', 'boek: dicht, duc', 'envelop'], s, meld)).toEqual([]);
    expect(m).toHaveLength(6);
  });

  it('meldt handelingen zonder tafel, onbekende personen en wie niet aan tafel zit', () => {
    const s = stand();
    const m: string[] = [];
    const meld = (t: string) => m.push(t);
    expect(leesActies(['drink: duc', 'tafel: uit'], s, meld)).toEqual([]);
    leesActies(['tafel: zilverwinkel, hanh'], s, meld);
    expect(leesActies(['schenk: thanh', 'drink: nobody', 'tafel: x, hanh', 'tafel: x'], s, meld)).toEqual([]);
    expect(m).toEqual([
      '# drink zonder tafelbeeld (eerst # tafel: plek, gastheer)',
      '# tafel: uit, maar het tafelbeeld is niet open',
      'Thanh zit niet aan tafel',
      'onbekend personage "nobody" aan tafel',
      '# tafel, maar het tafelbeeld is al open',
      '# tafel verwacht "plek, gastheer" of "uit", niet "x"',
    ]);
  });
});

describe('Gesprek met tafeltags', () => {
  it('een tag zonder tekst wordt een stille regel; acties staan vóór de tekst van hun regel', () => {
    const g = eigen('=== start ===\n# tafel: zilverwinkel, hanh\nHạnh: Sit.\n# schenk: hanh\n# drink: duc\nĐức: Thank you.\n# tafel: uit\n-> END\n');
    const st = speel(g, []);
    const r = regels(st);
    expect(r.map((x) => [x.soort, x.tekst, (x.acties ?? []).map((a) => a.soort)])).toEqual([
      ['zin', 'Sit.', ['tafel']],
      ['zin', 'Thank you.', ['schenk', 'drink']],
      ['stil', '', ['tafel-uit']],
    ]);
    expect(st.at(-1)).toEqual({ soort: 'einde' });
    expect(g.meldingen).toEqual([]);
  });

  it('een voorwerp op een keuze (binnen de haken)', () => {
    const g = eigen('=== start ===\n# tafel: zilverwinkel, hanh\nHi.\n+ [Pour #voorwerp: theepot] # schenk: duc\n+ [Wait #voorwerp: kopje]\n+ [Leave]\n- # tafel: uit\n-> END\n');
    const st = speel(g, [0]);
    expect(st.find((s) => s.soort === 'keuzes')).toEqual({
      soort: 'keuzes',
      keuzes: [
        { tekst: 'Pour', voorwerp: 'theepot' },
        { tekst: 'Wait', voorwerp: 'kopje' },
        { tekst: 'Leave', voorwerp: null },
      ],
      tijd: null,
    });
    expect(acties(regels(st)).map((a) => a.soort)).toEqual(['tafel', 'schenk', 'tafel-uit']);
    expect(g.meldingen).toEqual([]);
  });

  it('meldt een voorwerp buiten de haken, twee keuzes op één voorwerp, een onbekend voorwerp, en een tafel die open blijft', () => {
    const g = eigen(
      '=== start ===\n# tafel: zilverwinkel, hanh\nHi.\n+ [A] # voorwerp: theepot\n  Ok.\n- Again.\n+ [B #voorwerp: kopje]\n+ [C #voorwerp: kopje]\n+ [D #voorwerp: lepel]\n- -> END\n',
    );
    speel(g, [0, 0]);
    expect(g.meldingen.map((m) => m.tekst)).toEqual([
      '# voorwerp hoort binnen de haken van een keuze: * [Tekst # voorwerp: theepot]',
      'onbekend voorwerp "lepel" (theepot, kopje, envelop)',
      'twee keuzes op hetzelfde voorwerp "kopje"',
      'het gesprek eindigt met het tafelbeeld nog open (# tafel: uit ontbreekt)',
    ]);
  });

  it('test_tafel in ink/ speelt langs elk pad zonder meldingen', () => {
    const json = compileerInk(leesInkMap('ink')).json!;
    for (const pad of [[0, 0], [1, 1], [2, 0]]) {
      const g = gesprekUit(json, 'test_tafel');
      const r = regels(speel(g, [...pad]));
      expect(g.meldingen).toEqual([]);
      const a = acties(r);
      expect(a[0]).toEqual({ soort: 'tafel', plek: 'zilverwinkel', gastheer: 'hanh' });
      expect(a.at(-1)).toEqual({ soort: 'tafel-uit' });
    }
  });
});

describe('een slokje (8.4 stap 6)', () => {
  it('# drink: duc, slok; een andere tweede waarde is een melding', () => {
    const s: TafelStand = { open: true, gastheer: 'hanh' };
    const m: string[] = [];
    expect(leesActies(['drink: duc, slok', 'drink: hanh, veel'], s, (t) => m.push(t))).toEqual([{ soort: 'drink', wie: 'duc', slok: true }]);
    expect(m).toEqual(['# drink: tweede waarde moet "slok" zijn, niet "veel"']);
  });
});
