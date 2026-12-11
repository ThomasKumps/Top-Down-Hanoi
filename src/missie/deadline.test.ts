import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { createGameState } from '../game/state';
import { endDay } from '../game/clock';
import { naKlok, wachtendeMaand } from '../game/maandSpel';
import { compileerInk } from '../dialog/inkCompile';
import { leesInkMap } from '../dialog/inkPlugin';
import { Gesprek, koppel } from '../dialog/reader';
import { spelWereld } from '../dialog/story';
import { bezoekNu, kanBezoeken, naBezoek, notitieRegel, stapMissies, startMissie, volgendeKnoop } from './spel';
import { controleer, inVenster, zoek } from './model';
import { MISSIES } from './missies';

const JSON_ = compileerInk(leesInkMap('ink')).json!;
type G = ReturnType<typeof createGameState>;

/** Speel een knoop af met de echte spelwereld; bij keuzes telkens keuze `k`. */
function speel(g: G, knoop: string, k = 0) {
  const story = new Story(JSON_);
  koppel(story, spelWereld(g, () => 0));
  const gs = new Gesprek(story, knoop);
  for (let i = 0; i < 200; i++) {
    const s = gs.volgende();
    if (s.soort === 'einde') return;
    if (s.soort === 'keuzes') gs.kies(Math.min(k, s.keuzes.length - 1));
  }
}

function volgendeDag(g: G) {
  const m = g.clock.maand, d = g.clock.dag;
  endDay(g.clock);
  naKlok(g, m, d);
}

const ver = { duc: { x: 0, z: 0 }, plek: () => undefined };

describe('deadline en mislukking (hoofdstuk 11, stap 5)', () => {
  it('de gegevensblokken kloppen; de klus van Cô Lan kan alleen vrijdag- en zaterdagavond', () => {
    expect(controleer(MISSIES)).toEqual([]);
    const og = zoek(MISSIES, 'og_aflossing');
    expect(inVenster(og, 20, 0)).toBe(false); // donderdag
    expect(inVenster(og, 20, 1)).toBe(true);
    expect(inVenster(og, 25, 2)).toBe(true); // 1 uur 's nachts
    expect(inVenster(og, 12, 1)).toBe(false);
  });

  it('wat open staat na de laatste dag mislukt; de maand sluit pas af na de mislukkingsknoop', () => {
    const g = createGameState();
    stapMissies(g, ver); // begin van mei: de kernmissie wordt aangeboden
    expect(g.missies.stand.bun_cha).toBe('aangeboden');
    volgendeDag(g);
    volgendeDag(g);
    expect(g.missies.stand.bun_cha).toBe('aangeboden'); // de deadline is zaterdag
    const rep = g.meters.ng;
    volgendeDag(g); // zaterdag voorbij
    expect(g.missies.stand.bun_cha).toBe('mislukt');
    expect(g.maandWacht).toBe(0);
    expect(g.maandStand.afgesloten).toBe(0); // nog niet afgesloten
    wachtendeMaand(g, false);
    expect(g.maandStand.afgesloten).toBe(0); // de knoop wacht nog
    const k = volgendeKnoop(g);
    expect(k).toBe('bun_mislukt');
    speel(g, k!);
    expect(g.meters.ng).toBe(rep - 1);
    wachtendeMaand(g, false);
    expect(g.maandStand.afgesloten).toBe(0); // het ziekenhuisbezoek (13.1) komt nog
    expect(volgendeKnoop(g)).toBe('zh_mei');
    expect(g.missies.lopend).toBe('zh_mei');
    const geld = g.meters.geld;
    speel(g, 'zh_mei');
    expect(g.meters.geld).toBe(geld - 2); // de envelop in het bezoek
    stapMissies(g, { ...ver, knoopUit: 'zh_mei' });
    expect(g.missies.stand.zh_mei).toBe('gelukt');
    wachtendeMaand(g, true); // gesprek loopt nog
    expect(g.maandStand.afgesloten).toBe(0);
    wachtendeMaand(g, false);
    expect(g.maandStand.afgesloten).toBe(1);
    expect(g.maandWacht).toBeNull();
  });

  it('een lopende missie mislukt ook; zonder open missies sluit de maand meteen af', () => {
    const g = createGameState();
    g.clock.minuut = 10 * 60;
    stapMissies(g, ver);
    expect(startMissie(g, 'bun_cha')).toBe(true);
    for (let i = 0; i < 3; i++) volgendeDag(g);
    expect(g.missies.lopend).toBe('zh_mei'); // het bezoek begint vanzelf (13.1)
    expect(g.missies.stand.bun_cha).toBe('mislukt');
    expect(g.missieRij).toEqual(['bun_mislukt', 'zh_mei']);

    // Zonder open missies: alleen het bezoek, dan de afsluiting
    const h = createGameState();
    for (let i = 0; i < 3; i++) volgendeDag(h);
    expect(h.maandWacht).toBe(0);
    expect(volgendeKnoop(h)).toBe('zh_mei');
    speel(h, 'zh_mei');
    stapMissies(h, { ...ver, knoopUit: 'zh_mei' });
    wachtendeMaand(h, false);
    expect(h.maandStand.afgesloten).toBe(1);
    expect(h.maandWacht).toBeNull();
  });

  it('K2 komt na de kernmissie en biedt de eerste aflossing aan; laat je die liggen, dan OG −2 en Geld −2', () => {
    const g = createGameState();
    stapMissies(g, ver);
    speel(g, 'hanh_praten');
    expect(g.missies.stand.og_aflossing).toBe('verborgen'); // bún chả loopt nog: "Come back when it is done."
    g.missies.stand.bun_cha = 'gelukt';
    speel(g, 'hanh_praten');
    expect(g.missies.stand.og_aflossing).toBe('aangeboden');
    expect(g.notities.length).toBe(0); // notities schrijft dialoog.ts, niet de lezer
    g.clock.dag = 1;
    g.clock.minuut = 12 * 60;
    expect(notitieRegel(g, 'og_aflossing')?.regel).toBe('Friday or Saturday, from 18:00. Before Saturday ends.');
    g.clock.dag = 0;
    g.clock.minuut = 7 * 60;
    const { og, geld } = g.meters;
    for (let i = 0; i < 3; i++) volgendeDag(g);
    expect(g.missies.stand.og_aflossing).toBe('mislukt');
    speel(g, volgendeKnoop(g)!);
    expect(g.meters.og).toBe(og - 2);
    expect(g.meters.geld).toBe(geld - 2);
  });

  it('Cô Lan: elke keuze is een gedane klus; de missie loopt tot Tùng', () => {
    for (const [k, og] of [[0, 2], [1, 1], [2, -1]] as const) {
      const g = createGameState();
      g.missies.stand.og_aflossing = 'aangeboden';
      g.clock.dag = 1;
      g.clock.minuut = 20 * 60;
      expect(startMissie(g, 'og_aflossing')).toBe(true);
      const voor = g.meters.og;
      speel(g, volgendeKnoop(g)!, k);
      expect(g.meters.og - voor).toBe(og);
      expect(g.maandStand.verloop.klussen.og).toBe(true);
      stapMissies(g, { ...ver, knoopUit: 'og_lan' });
      expect(g.missies.stap).toBe(1); // naar de zilverwinkel
    }
  });
});

describe('rustmissie (12.1)', () => {
  it('de toeristenklus aan het meer verloopt na de deadline zonder mislukkingsknoop', () => {
    const g = createGameState();
    stapMissies(g, ver);
    expect(g.missies.stand.tempel_meer).toBe('aangeboden');
    for (let i = 0; i < 3; i++) volgendeDag(g);
    expect(g.missies.stand.tempel_meer).toBe('mislukt');
    expect(g.missieRij).not.toContain('tempel_mislukt');
  });
});

describe('het ziekenhuisbezoek als verplichte missie (13.1)', () => {
  it('Đức kan alleen op de laatste speldag zelf gaan; daarna eindigt de maand', () => {
    const g = createGameState();
    stapMissies(g, ver);
    expect(g.missies.stand.zh_mei).toBe('aangeboden');
    expect(notitieRegel(g, 'zh_mei')?.regel).toBe('On Saturday. The month ends after it.');
    expect(kanBezoeken(g)).toBeNull();
    expect(bezoekNu(g)).toBe(false);
    volgendeDag(g);
    volgendeDag(g);
    expect(notitieRegel(g, 'zh_mei')?.regel).toBe('Today. The month ends after it.');
    expect(kanBezoeken(g)).toBe('zh_mei');
    // Een lopende missie gaat voor
    g.clock.minuut = 10 * 60;
    expect(startMissie(g, 'bun_cha')).toBe(true);
    expect(kanBezoeken(g)).toBeNull();
    g.missies.lopend = null;
    g.missies.stand.bun_cha = 'aangeboden';
    g.missieRij = [];
    expect(bezoekNu(g)).toBe(true);
    expect(volgendeKnoop(g)).toBe('zh_mei');
    speel(g, 'zh_mei');
    const r = stapMissies(g, { ...ver, knoopUit: 'zh_mei' });
    expect(r && 'gelukt' in r && naBezoek(g, r.gelukt)).toBe(true);
    // Game.tsx laat Đức dan slapen: de dag eindigt, de kernmissie mislukt, en de maand sluit af
    volgendeDag(g);
    expect(g.missies.stand.bun_cha).toBe('mislukt');
    expect(g.missies.stand.zh_mei).toBe('gelukt');
    expect(g.missieRij).toEqual(['bun_mislukt']);
    speel(g, volgendeKnoop(g)!);
    wachtendeMaand(g, false);
    expect(g.maandStand.afgesloten).toBe(1);
    // De envelop werd in het bezoek betaald, niet nog eens bij de afsluiting
    expect(g.maandStand.log?.regels.filter((x) => x.regel.startsWith('Envelop')).length ?? 0).toBe(0);
  });
});
