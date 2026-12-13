import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { compileerInk } from './inkCompile';
import { leesInkMap } from './inkPlugin';
import { Gesprek, koppel, type Regel, type Wereld } from './reader';

/** Hoofdstuk 13 stap 5: De eerste envelop (zh_mei), met en zonder Geld, met en zonder fooi. */

const JSON_ = compileerInk(leesInkMap('ink')).json!;

function speel(opts: { geld: boolean; fooi: boolean; keuze?: number }) {
  const schuif: [string, number][] = [];
  const wereld: Wereld = {
    meter: () => 0,
    verschuif: (n, s) => void schuif.push([n, s]),
    maand: () => 1,
    dag: () => 3,
    uur: () => 20,
    weer: () => 'droog',
    jubileum: () => 1,
    gestolen: () => false,
    klus: () => {},
    spoor: () => {},
    bied: () => {},
    gelukt: () => {},
    mislukt: () => {},
    missie: () => 'aangeboden',
    lot: () => 'gemiddeld',
    kieu: () => 'rustig',
    magLot: () => true,
    envelop: () => opts.geld,
    aanhouding: () => 'gestolen',
    boete: () => 2,
    inbeslag: () => 'geen',
  };
  const story = new Story(JSON_);
  koppel(story, wereld);
  story.variablesState.$('opening_fooi', opts.fooi);
  const g = new Gesprek(story, 'zh_mei');
  const regels: Regel[] = [];
  let keuzes = 0;
  for (let i = 0; i < 200; i++) {
    const s = g.volgende();
    if (s.soort === 'einde') break;
    if (s.soort === 'regel') regels.push(s.regel);
    else {
      keuzes++;
      g.kies(opts.keuze ?? 0);
    }
  }
  expect(g.meldingen).toEqual([]);
  const tekst = regels.map((r) => r.tekst).join('\n');
  const acties = regels.flatMap((r) => r.acties ?? []);
  return { tekst, acties, schuif, keuzes, leugens: story.variablesState.$('thanh_leugens') };
}

describe('zh_mei, De eerste envelop', () => {
  it('de plek volgt de fooi: gang of raam', () => {
    expect(speel({ geld: true, fooi: false }).acties[0]).toEqual({ soort: 'bed', plek: 'gang' });
    expect(speel({ geld: true, fooi: true }).acties[0]).toEqual({ soort: 'bed', plek: 'raam' });
  });

  it('met Geld: envelop naar de arts, dan de geldvraag; de leugen telt, de waarheid kost Ag −1', () => {
    const leugen = speel({ geld: true, fooi: false, keuze: 0 });
    expect(leugen.acties).toContainEqual({ soort: 'bed-envelop' });
    expect(leugen.keuzes).toBe(1);
    expect(leugen.leugens).toBe(1);
    expect(leugen.schuif).toEqual([]);
    expect(leugen.tekst).toContain('Tours.');

    const waarheid = speel({ geld: true, fooi: true, keuze: 1 });
    expect(waarheid.leugens).toBe(0);
    expect(waarheid.schuif).toEqual([['ag', -1]]);
    expect(waarheid.tekst).toContain('Careful with his tea.');
  });

  it('zonder Geld: geen envelop, geen geldvraag, wel een eigen zin', () => {
    for (const fooi of [false, true]) {
      const r = speel({ geld: false, fooi });
      expect(r.acties).not.toContainEqual({ soort: 'bed-envelop' });
      expect(r.keuzes).toBe(0);
      expect(r.tekst).toContain('You look tired. Sit.');
      expect(r.tekst).not.toContain('Where does that money');
    }
  });

  it('eindigt altijd met het vers, het boek dicht en het bed uit', () => {
    for (const geld of [false, true]) {
      const r = speel({ geld, fooi: false });
      const soorten = r.acties.map((a) => a.soort);
      expect(soorten.slice(-1)).toEqual(['tafel-uit']);
      expect(r.acties).toContainEqual({ soort: 'boek', wat: 'dicht' });
      expect(r.tekst).toContain('Go and sleep, con.');
    }
  });
});
