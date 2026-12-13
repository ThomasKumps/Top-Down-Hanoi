import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { compileerInk } from './inkCompile';
import { leesInkMap } from './inkPlugin';
import { Gesprek, koppel, leesTags, ontleed, type Regel, type Stap, type Wereld } from './reader';

const JSON_ = compileerInk(leesInkMap('ink')).json!;

function testWereld(over: Partial<Wereld> = {}) {
  const meters: Record<string, number> = { test: 0, geld: 0 };
  const w: Wereld = {
    meter: (n) => {
      if (!(n in meters)) throw new Error(`onbekende meter "${n}"`);
      return meters[n];
    },
    verschuif: (n, s) => {
      if (!(n in meters)) throw new Error(`onbekende meter "${n}"`);
      meters[n] += s;
    },
    maand: () => 2,
    dag: () => 3,
    uur: () => 21,
    weer: () => 'bui',
    jubileum: () => 2,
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
    ...over,
  };
  return { w, meters };
}

function gesprek(knoop: string, wereld = testWereld().w) {
  const story = new Story(JSON_);
  koppel(story, wereld);
  return new Gesprek(story, knoop);
}

/** Speelt tot keuzes of het einde; geeft de regels en de laatste stap. */
function tot(g: Gesprek): { regels: Regel[]; stap: Stap } {
  const regels: Regel[] = [];
  for (;;) {
    const s = g.volgende();
    if (s.soort !== 'regel') return { regels, stap: s };
    regels.push(s.regel);
  }
}

describe('ontleed', () => {
  const v = () => new Map<string, string>();

  it('herkent spreker, uitdrukking en tekst', () => {
    const r = ontleed('Hạnh (hard): You are late.', {}, v());
    expect(r).toMatchObject({ soort: 'zin', uitdrukking: 'hard', tekst: 'You are late.' });
    expect(r.soort === 'zin' && r.personage.id).toBe('hanh');
  });

  it('een zin zonder naam is regie', () => {
    expect(ontleed('She does not look up.', {}, v()).soort).toBe('regie');
  });

  it('zonder uitdrukking: de vorige, anders de eerste', () => {
    const vorige = v();
    expect(ontleed('Đức: Hi.', {}, vorige)).toMatchObject({ uitdrukking: 'neutral' });
    ontleed('Đức (guilty): Sorry.', {}, vorige);
    expect(ontleed('Đức: Again.', {}, vorige)).toMatchObject({ uitdrukking: 'guilty' });
  });

  it('meldt een onbekend personage of een onbekende uitdrukking', () => {
    const m: string[] = [];
    expect(ontleed('Nobody: Hello.', {}, v(), (t) => m.push(t)).soort).toBe('regie');
    ontleed('Đức (angry): No.', {}, v(), (t) => m.push(t));
    expect(m).toHaveLength(2);
  });

  it('personages zonder portret hebben geen uitdrukking', () => {
    expect(ontleed('Tourist: Is this the old quarter?', {}, v())).toMatchObject({ soort: 'zin', uitdrukking: null });
  });

  it('leest de tags', () => {
    const r = ontleed('Hạnh: Sit.', leesTags(['wacht: 1.5', 'geluid: thee_schenken', 'stem: zacht']), v());
    expect(r).toMatchObject({ wacht: 1.5, geluid: 'thee_schenken', tags: { stem: 'zacht' } });
  });
});

describe('Gesprek', () => {
  it('speelt test_lezer: regels, tags, keuzes met tijd, vers en meter', () => {
    const { w, meters } = testWereld();
    const g = gesprek('test_lezer', w);
    const a = tot(g);
    expect(a.regels.map((r) => r.soort)).toEqual(['regie', 'zin', 'zin', 'zin', 'regie', 'zin', 'zin']);
    expect(a.regels[3]).toMatchObject({ wacht: 1.5, uitdrukking: 'hard' });
    expect(a.regels[4].tekst).toBe('Rain drums on the awning.'); // weer() == "bui"
    expect(a.regels[5]).toMatchObject({ tekst: 'Month 2, day 3.', geluid: 'thee_schenken' });
    expect(a.stap).toEqual({ soort: 'keuzes', keuzes: [{ tekst: 'Apologise', voorwerp: null }, { tekst: 'Say nothing', voorwerp: null }], tijd: 8 });

    g.kies(0);
    const b = tot(g);
    expect(meters.test).toBe(1);
    const vers = b.regels.find((r) => r.soort === 'vers');
    expect(vers).toMatchObject({ tekst: 'Trăm năm trong cõi người ta,', vertaling: 'A hundred years in this life of ours,' });
    expect(b.regels.at(-1)?.tekst).toBe('The test meter reads 1.');
    expect(b.stap.soort).toBe('einde');
    expect(g.meldingen).toEqual([]);
  });

  it('zonder bui geen regenregel, en de andere keuze verschuift omlaag', () => {
    const { w, meters } = testWereld({ weer: () => 'droog' });
    const g = gesprek('test_lezer', w);
    expect(tot(g).regels.some((r) => r.tekst.includes('Rain'))).toBe(false);
    g.kies(1);
    tot(g);
    expect(meters.test).toBe(-1);
  });

  it('een onbekende meter beëindigt het gesprek met een melding', () => {
    const story = new Story(compileerInk({ 'main.ink': 'EXTERNAL verschuif(n, s)\n=== k ===\nHi.\n~ verschuif("bestaatniet", 1)\nNa.\n-> END\n' }).json!);
    koppel(story, testWereld().w);
    const g = new Gesprek(story, 'k');
    const r = tot(g);
    expect(r.regels.map((x) => x.tekst)).toEqual(['Hi.']);
    expect(r.stap.soort).toBe('einde');
    expect(g.meldingen[0].tekst).toMatch(/bestaatniet/);
  });
});
