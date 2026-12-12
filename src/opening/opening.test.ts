import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { compileerInk } from '../dialog/inkCompile';
import { leesInkMap } from '../dialog/inkPlugin';
import { Gesprek, koppel, type Wereld } from '../dialog/reader';
import { BEATS, beginVars, eindStand, kaartNa, leesVars, OPENING_KNOPEN, VAR_NAMEN, volgendeBeat } from './opening';
import { startMeters } from '../game/meters';
import { routeStand } from '../game/sprong';

/** Hoofdstuk 15 stap 1: de opening als reeks; de eindstand per keuzepad. */

const JSON_ = compileerInk(leesInkMap('ink')).json!;

const wereld: Wereld = {
  meter: () => 0, verschuif: () => {}, maand: () => 1, dag: () => 1, uur: () => 9, weer: () => 'droog', jubileum: () => 1,
  gestolen: () => false, klus: () => {}, spoor: () => {}, bied: () => {}, gelukt: () => {}, mislukt: () => {},
  missie: () => 'verborgen', lot: () => 'gemiddeld', kieu: () => 'rustig', magLot: () => true, envelop: () => true,
};

/** Speelt de zes knopen na elkaar in één verhaal, zoals het spel (de variabelen gaan mee). */
function speelOpening(kies: (knoop: string, keuzes: string[]) => number) {
  const story = new Story(JSON_);
  koppel(story, wereld);
  const aangeboden: Record<string, string[][]> = {};
  for (const knoop of OPENING_KNOPEN) {
    const g = new Gesprek(story, knoop);
    for (let i = 0; i < 300; i++) {
      const s = g.volgende();
      if (s.soort === 'einde') break;
      if (s.soort === 'keuzes') {
        const t = s.keuzes.map((k) => k.tekst);
        (aangeboden[knoop] ??= []).push(t);
        g.kies(kies(knoop, t));
      }
    }
    expect(g.meldingen).toEqual([]);
  }
  const vars = leesVars(Object.fromEntries(VAR_NAMEN.map((n) => [n, story.variablesState.$(n)])));
  return { vars, aangeboden };
}

const kiesTekst = (voorkeur: string[]) => (_: string, t: string[]) => {
  const i = t.findIndex((x) => voorkeur.includes(x));
  return i >= 0 ? i : t.length - 1;
};

describe('de opening (hoofdstuk 15)', () => {
  it('zes beats over de testplekken, in volgorde, met een kaartje na de koude opening en het kantoor', () => {
    expect(BEATS.map((b) => b.plek)).toEqual(['meer', 'spoorsteeg', 'hangBac', 'meer', 'hangBac', 'hangBac']);
    expect(BEATS[0].maand).toBe(5);
    expect(volgendeBeat(0)).toBe(1);
    expect(volgendeBeat(5)).toBeNull();
    expect(kaartNa(0)?.onder).toBe('May 2010. Five months earlier.');
    expect(kaartNa(2)).toBeNull();
  });

  it('eindstand: fooi geeft Th +1, weglopen Rep −1 en geen fooi; altijd opening_gezien', () => {
    const s = startMeters();
    expect(eindStand(beginVars()).meters).toEqual(s);
    expect(eindStand({ ...beginVars(), opening_fooi: true }).meters.th).toBe(s.th + 1);
    const weg = eindStand({ ...beginVars(), weggelopen: true, opening_fooi: true });
    expect(weg.meters.rep).toBe(s.rep - 1);
    expect(weg.meters.th).toBe(s.th);
    expect(weg.vars.opening_fooi).toBe(false);
    expect(eindStand(beginVars()).vars.opening_gezien).toBe(true);
  });

  it('de balanstest (mei-o1 fooi, mei-o2 nemen) geeft dezelfde meters als de opening met fooi', () => {
    const r = routeStand('familie', 0);
    expect(eindStand({ ...beginVars(), opening_fooi: true }).meters).toEqual(r.meters);
    expect(r.fooi).toBe(true);
  });

  it('leesVars houdt zich aan de soorten en vult aan', () => {
    expect(leesVars(null)).toEqual(beginVars());
    expect(leesVars({ gids_toon: 3, danny_mee: true, x: 1 })).toEqual({ ...beginVars(), danny_mee: true });
  });

  it('Ink: tour afmaken, fooi geven, envelop nemen', () => {
    const { vars } = speelOpening(kiesTekst(['Go', 'Charming', 'Take him along', 'Finish quickly', 'Give him the tip', 'Say nothing', 'Take it']));
    expect(vars).toMatchObject({ gids_toon: 'charmant', danny_mee: true, weggelopen: false, opening_fooi: true, bao_geweigerd: false });
    expect(eindStand(vars).meters.th).toBe(startMeters().th + 1);
  });

  it('Ink: weglopen laat geen fooi over; weigeren wordt onthouden', () => {
    const { vars, aangeboden } = speelOpening(kiesTekst(['Go', 'Quick', 'Send him off', 'Leave them now', 'Not now', 'Ask about his father', 'Refuse']));
    expect(aangeboden.opening_ziekenhuis).toEqual([['Not now']]);
    expect(vars).toMatchObject({ gids_toon: 'snel', weggelopen: true, opening_fooi: false, bao_geweigerd: true });
    expect(eindStand(vars).meters.rep).toBe(startMeters().rep - 1);
  });
});
