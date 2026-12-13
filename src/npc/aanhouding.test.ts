import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { compileerInk } from '../dialog/inkCompile';
import { leesInkMap } from '../dialog/inkPlugin';
import { Gesprek, koppel, type Regel, type Wereld } from '../dialog/reader';
import { createGameState } from '../game/state';
import { DAG_EINDE } from '../game/clock';
import { leesGeheugen, nieuwGeheugen, telAanhouding } from './agenten';
import {
  BAO_TOT_MINUUT,
  BESLAG_MINUTEN,
  baoGemist,
  baoWacht,
  envelopPrijs,
  naTelling,
  OP_HET_BUREAU,
  opHetBureau,
  redenNu,
  zwaarste,
} from './aanhouding';
import { neemInBeslag, stapAanhouding } from './aanhoudingSpel';
import { npc } from './store';

describe('de aanhouding, puur (16.1)', () => {
  it('de zwaarste reden telt', () => {
    expect(redenNu({ gestolen: true, rennen: true })).toBe('gestolen');
    expect(redenNu({ daad: true, tegenrichting: true })).toBe('botsing');
    expect(redenNu({ tegenrichting: true, claxon: true })).toBe('eenrichting');
    expect(redenNu({ stoep: true })).toBe('verdacht');
    expect(redenNu({})).toBeNull();
    expect(zwaarste('verdacht', 'botsing')).toBe('botsing');
    expect(zwaarste('gestolen', 'eenrichting')).toBe('gestolen');
    expect(zwaarste(null, 'verdacht')).toBe('verdacht');
  });

  it('de envelop: 2, met een gestolen scooter 3, dubbel als hij herkend werd', () => {
    expect(envelopPrijs(false, false)).toBe(2);
    expect(envelopPrijs(true, false)).toBe(3);
    expect(envelopPrijs(false, true)).toBe(4);
    expect(envelopPrijs(true, true)).toBe(6);
  });

  it('twee aanhoudingen op een dag: de volgende ochtend wacht Bảo tot 11:00, daarna het bonnetje', () => {
    const g = nieuwGeheugen();
    naTelling(g, telAanhouding(g, 4), 4);
    expect(g.bao).toBeNull();
    naTelling(g, telAanhouding(g, 4), 4);
    expect(g.bao).toBe(5);
    expect(baoWacht(g, 4, 9 * 60)).toBe(false);
    expect(baoWacht(g, 5, 9 * 60)).toBe(true);
    expect(baoGemist(g, 5, 9 * 60)).toBe(false);
    expect(baoWacht(g, 5, BAO_TOT_MINUUT)).toBe(false);
    expect(baoGemist(g, 5, BAO_TOT_MINUUT)).toBe(true);
    expect(baoGemist(g, 6, 7 * 60)).toBe(true);
  });

  it('geheugen met scooter op het bureau en Bảo gaat mee in de save', () => {
    const g = nieuwGeheugen();
    g.beslag = { tot: 3, x: 1, z: 2, yaw: 0.5 };
    g.bao = 4;
    const terug = leesGeheugen(JSON.parse(JSON.stringify(g)));
    expect(terug).toEqual(g);
    expect(opHetBureau(terug, 3)).toBe(true);
    expect(opHetBureau(terug, 4)).toBe(false);
    expect(leesGeheugen({}).beslag).toBeNull();
  });
});

describe('inbeslag in het spel', () => {
  it('eigen scooter: tot morgen op het bureau, Đức te voet, twee uur weg; de ochtend erna staat hij er weer', () => {
    const g = createGameState();
    npc.verkeer = null;
    g.mode = 'rijden';
    Object.assign(g.scooter, { x: 10, z: -3, yaw: 1 });
    g.clock.minuut = 15 * 60;
    expect(neemInBeslag(g)).toBe('eigen');
    expect(g.mode).toBe('lopen');
    expect(g.duc.x).toBe(10);
    expect(g.scooter.x).toBe(OP_HET_BUREAU.x);
    expect(g.clock.minuut).toBe(15 * 60 + BESLAG_MINUTEN);
    stapAanhouding(g, null, null);
    expect(g.scooter.x).toBe(OP_HET_BUREAU.x);
    g.clock.dag += 1;
    g.clock.minuut = 7 * 60;
    stapAanhouding(g, null, null);
    expect(g.scooter.x).toBe(10);
    expect(g.agentGeheugen.beslag).toBeNull();
  });

  it('te voet: niets in beslag, wel twee uur (nooit voorbij het einde van de dag)', () => {
    const g = createGameState();
    g.clock.minuut = DAG_EINDE - 30;
    expect(neemInBeslag(g)).toBe('geen');
    expect(g.clock.minuut).toBe(DAG_EINDE - 1);
  });

  it('Bảo staat bij de bia hơi als hij wacht, en het bonnetje als Đức niet kwam', () => {
    const g = createGameState();
    npc.personen = [];
    g.agentGeheugen.bao = 0;
    g.clock.minuut = 8 * 60;
    stapAanhouding(g, null, { x: 1, z: 2, yaw: 0 });
    expect(npc.personen.map((p) => p.id)).toEqual(['bao']);
    g.clock.minuut = BAO_TOT_MINUUT;
    stapAanhouding(g, null, { x: 1, z: 2, yaw: 0 });
    expect(npc.personen).toEqual([]);
    expect(g.missieRij).toContain('agent_bao_bon');
    expect(g.agentGeheugen.bao).toBeNull();
  });

  it('het gesprek voorbij: de aanhouding is weg', () => {
    const g = createGameState();
    g.aanhouding = { reden: 'verdacht', prijs: 2, herkend: false, agent: 'kruispunt', gestart: false, knoop: 'agent_aanhouding' };
    stapAanhouding(g, null, null);
    expect(g.aanhouding).not.toBeNull(); // nog niet begonnen
    stapAanhouding(g, 'agent_aanhouding', null);
    stapAanhouding(g, null, null);
    expect(g.aanhouding).toBeNull();
  });
});

const JSON_ = compileerInk(leesInkMap('ink')).json!;

function speel(knoop: string, o: { reden?: string; geld?: number; ng?: number; prijs?: number; keuze?: string }) {
  const schuif: [string, number][] = [];
  let beslag = 0;
  const meters: Record<string, number> = { geld: o.geld ?? 0, ng: o.ng ?? 0 };
  const wereld: Wereld = {
    meter: (n) => meters[n] ?? 5,
    verschuif: (n, s) => void schuif.push([n, s]),
    maand: () => 1,
    dag: () => 1,
    uur: () => 15,
    weer: () => 'droog',
    jubileum: () => 1,
    gestolen: () => o.reden === 'gestolen',
    klus: () => {},
    spoor: () => {},
    bied: () => {},
    gelukt: () => {},
    mislukt: () => {},
    missie: () => 'verborgen',
    lot: () => 'gemiddeld',
    kieu: () => 'rustig',
    magLot: () => true,
    envelop: () => true,
    aanhouding: () => o.reden ?? 'verdacht',
    boete: () => o.prijs ?? 2,
    inbeslag: () => {
      beslag++;
      return o.reden === 'gestolen' ? 'gestolen' : 'eigen';
    },
  };
  const story = new Story(JSON_);
  koppel(story, wereld);
  const g = new Gesprek(story, knoop);
  const regels: Regel[] = [];
  let keuzes: string[] = [];
  for (let i = 0; i < 200; i++) {
    const s = g.volgende();
    if (s.soort === 'einde') break;
    if (s.soort === 'regel') regels.push(s.regel);
    else {
      keuzes = s.keuzes.map((k) => k.tekst);
      const i = o.keuze ? keuzes.indexOf(o.keuze) : 0;
      expect(i).toBeGreaterThanOrEqual(0);
      g.kies(i);
    }
  }
  expect(g.meldingen).toEqual([]);
  return { tekst: regels.map((r) => r.tekst), schuif, beslag, keuzes };
}

describe('ink/agent.ink (16.1)', () => {
  it('elke reden een eigen eerste zin', () => {
    const eerste = ['gestolen', 'botsing', 'eenrichting', 'lading', 'verdacht'].map((reden) => speel('agent_aanhouding', { reden }).tekst[0]);
    expect(new Set(eerste).size).toBe(5);
  });

  it('met geld: envelop of weigeren; zonder geld: niets hebben; de naam van Bảo pas vanaf NG 6', () => {
    expect(speel('agent_aanhouding', { geld: 5 }).keuzes).toEqual(['Slide an envelope', 'Refuse']);
    expect(speel('agent_aanhouding', { geld: 0 }).keuzes).toEqual(['I have nothing']);
    expect(speel('agent_aanhouding', { geld: 0, ng: 6 }).keuzes).toEqual(["Say Captain Bảo's name", 'I have nothing']);
    expect(speel('agent_aanhouding', { geld: 3, prijs: 4 }).keuzes).toEqual(['I have nothing']);
  });

  it('de envelop kost de prijs, de naam NG −2, weigeren of niets: inbeslag en Rep −1', () => {
    expect(speel('agent_aanhouding', { geld: 9, prijs: 6, keuze: 'Slide an envelope' }).schuif).toEqual([['geld', -6]]);
    expect(speel('agent_aanhouding', { ng: 7, keuze: "Say Captain Bảo's name" }).schuif).toEqual([['ng', -2]]);
    for (const keuze of ['Refuse', 'I have nothing']) {
      const r = speel('agent_aanhouding', { geld: keuze === 'Refuse' ? 5 : 0, keuze });
      expect(r.beslag).toBe(1);
      expect(r.schuif).toEqual([['rep', -1]]);
    }
  });

  it('Bảo bij de bia hơi en het bonnetje: NG −1, Ag +1', () => {
    for (const k of ['agent_bao', 'agent_bao_bon']) expect(speel(k, {}).schuif).toEqual([['ng', -1], ['ag', 1]]);
  });
});
