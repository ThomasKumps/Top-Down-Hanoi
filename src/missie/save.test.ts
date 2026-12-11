import { describe, expect, it } from 'vitest';
import { createGameState } from '../game/state';
import { saveGame } from '../game/save';
import { laadMissies, noteer, startMissie, stapMissies } from './spel';
import { kies } from './model';

const ver = { duc: { x: 0, z: 0 }, plek: () => undefined };
const rond = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

describe('missies in de save (hoofdstuk 11, stap 6)', () => {
  it('stand, lopende stap, keuze, notities en wachtende knopen gaan mee', () => {
    const g = createGameState();
    g.clock.minuut = 10 * 60;
    stapMissies(g, ver);
    startMissie(g, 'bun_cha');
    g.missieRij = [];
    // Tot de overdracht (stap 6): ophalen, stalletje, eten, bar, karaoke
    g.missies.stap = 5;
    kies(g.missies, 'toilet');
    noteer(g, 'Lâm: hand over the envelope.');
    g.missies.stand.og_aflossing = 'aangeboden';
    const data = rond(saveGame(g, 1010, null));

    const h = createGameState();
    laadMissies(h, data.missie);
    expect(h.missies).toEqual(g.missies);
    expect(h.missies.keuze).toBe('toilet');
    expect(h.notities).toEqual(g.notities);
    expect(h.missieRij).toEqual([]); // een geefstap heeft geen gesprek
    expect(h.maandWacht).toBeNull();
  });

  it('midden in een praatstap: na laden begint haar gesprek opnieuw', () => {
    const g = createGameState();
    g.clock.minuut = 10 * 60;
    stapMissies(g, ver);
    startMissie(g, 'bun_cha');
    g.missies.stap = 4; // de karaokekeuze
    g.missieRij = [];
    const h = createGameState();
    laadMissies(h, rond(saveGame(g, 1010, null)).missie);
    expect(h.missieRij).toEqual(['bun_karaoke']);
  });

  it('een mislukking die op de maandafsluiting wachtte, blijft wachten', () => {
    const g = createGameState();
    g.missies.stand.og_aflossing = 'mislukt';
    g.missieRij = ['og_mislukt'];
    g.maandWacht = 0;
    const h = createGameState();
    laadMissies(h, rond(saveGame(g, 1010, null)).missie);
    expect(h.missieRij).toEqual(['og_mislukt']);
    expect(h.maandWacht).toBe(0);
  });

  it('oude of kapotte saves: alles begint opnieuw, onbekende knopen vallen weg', () => {
    const h = createGameState();
    laadMissies(h, undefined);
    expect(h.missies.lopend).toBeNull();
    expect(h.notities).toEqual([]);
    laadMissies(h, { missies: { stand: { bun_cha: 'raar' }, lopend: 'bestaat_niet', stap: 9 }, notities: [{ tekst: 3 }, 'x'], rij: ['geen_knoop', 'bun_mislukt', 4], maandWacht: 'nee' });
    expect(h.missies.stand.bun_cha).toBe('verborgen');
    expect(h.missies.lopend).toBeNull();
    expect(h.notities).toEqual([]);
    expect(h.missieRij).toEqual(['bun_mislukt']);
    expect(h.maandWacht).toBeNull();
  });
});
