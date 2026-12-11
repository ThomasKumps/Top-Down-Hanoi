import { describe, expect, it } from 'vitest';
import { createGameState } from './state';
import { endDay } from './clock';
import { envelopNu, leesMaandStand, meldKlus, naKlok, wachtendeMaand, zetSpoor } from './maandSpel';
import { rond } from '../missie/model';

/** Een speldag verder, zoals de spellus het doet. */
function volgendeDag(g: ReturnType<typeof createGameState>) {
  const m = g.clock.maand, d = g.clock.dag;
  endDay(g.clock);
  naKlok(g, m, d);
  // Het ziekenhuisbezoek (13.1) en de mislukkingsknopen, afgespeeld zonder Ink; dan de afsluiting
  g.missieRij.length = 0;
  if (g.missies.lopend) rond(g.missies, 'gelukt');
  wachtendeMaand(g, false);
}

describe('maandregels in het spel', () => {
  it('sluit de maand af na de laatste speldag, niet eerder', () => {
    const g = createGameState();
    volgendeDag(g);
    volgendeDag(g);
    expect(g.maandStand.log).toBeNull();
    volgendeDag(g); // zaterdag mei voorbij
    expect(g.clock.maand).toBe(1);
    expect(g.maandStand.log?.maand).toBe(0);
    expect(g.maandStand.afgesloten).toBe(1);
    // Start: Th 6, Geld 2 → envelop (2): Th 7, Geld 0; klok: Th 6
    expect(g.meters.th).toBe(6);
    expect(g.meters.geld).toBe(0);
  });

  it('dubbelspel en de envelop één keer per maand', () => {
    const g = createGameState();
    meldKlus(g, 'og');
    meldKlus(g, 'ng');
    expect(envelopNu(g).length).toBeGreaterThan(0);
    expect(envelopNu(g)).toEqual([]);
    for (let i = 0; i < 3; i++) volgendeDag(g);
    expect(g.meters.ag).toBe(1);
    expect(g.maandStand.verloop.klussen.og).toBe(false);
  });

  it('oktober sluit één keer af', () => {
    const g = createGameState();
    for (let i = 0; i < 6 * 3; i++) volgendeDag(g);
    expect(g.maandStand.afgesloten).toBe(6);
    const th = g.meters.th;
    for (let i = 0; i < 3; i++) volgendeDag(g);
    expect(g.meters.th).toBe(th);
  });

  it('onbekende klus of spoor is een fout; bewaren en teruglezen', () => {
    const g = createGameState();
    expect(() => meldKlus(g, 'bank')).toThrow();
    expect(() => zetSpoor(g, 'dosier')).toThrow();
    zetSpoor(g, 'dossier');
    meldKlus(g, 'ng');
    g.maandStand.betrapt = 1;
    const terug = leesMaandStand(JSON.parse(JSON.stringify(g.maandStand)));
    expect(terug.sporen.dossier).toBe(true);
    expect(terug.verloop.klussen).toEqual({ og: false, ng: true, laatste: 'ng' });
    expect(terug.betrapt).toBe(1);
    expect(leesMaandStand(undefined).betrapt).toBe(0);
  });
});
