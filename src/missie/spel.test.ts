import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { createGameState } from '../game/state';
import { compileerInk } from '../dialog/inkCompile';
import { leesInkMap } from '../dialog/inkPlugin';
import { Gesprek, koppel } from '../dialog/reader';
import { spelWereld } from '../dialog/story';
import { missieGebeurtenis, startMissie, stapMissies, volgendeKnoop } from './spel';

const JSON_ = compileerInk(leesInkMap('ink')).json!;

/** Speel een knoop af in Ink met de echte spelwereld (zoals dialoog.ts doet). */
function speel(g: ReturnType<typeof createGameState>, knoop: string) {
  const story = new Story(JSON_);
  koppel(story, spelWereld(g, () => 0));
  const gs = new Gesprek(story, knoop);
  while (gs.volgende().soort !== 'einde');
}

const ver = { duc: { x: 0, z: 0 }, plek: () => undefined };

describe('missies in het spel (hoofdstuk 11, stap 2)', () => {
  it('Ink biedt de proefmissie aan; starten zet haar eerste gesprek in de rij', () => {
    const g = createGameState();
    expect(g.missies.stand.proef).toBe('verborgen');
    speel(g, 'test_bied_proef');
    expect(g.missies.stand.proef).toBe('aangeboden');
    expect(startMissie(g, 'proef')).toBe(true);
    expect(volgendeKnoop(g)).toBe('proef_begin');
    expect(volgendeKnoop(g)).toBeNull();
  });

  it('een gesprek dat uit is, rondt de praatstap af; de overdracht de geefstap; dan gelukt', () => {
    const g = createGameState();
    speel(g, 'test_bied_proef');
    startMissie(g, 'proef');
    volgendeKnoop(g);
    expect(stapMissies(g, { ...ver, knoopUit: 'proef_begin' })).toEqual({ verder: 1 });
    expect(stapMissies(g, { ...ver, gegevenAan: 'iemand' })).toBeNull();
    expect(stapMissies(g, { ...ver, gegevenAan: 'lam' })).toEqual({ verder: 2 });
    expect(volgendeKnoop(g)).toBe('proef_einde');
    expect(stapMissies(g, { ...ver, knoopUit: 'proef_einde' })).toEqual({ gelukt: 'proef' });
    expect(g.missies.stand.proef).toBe('gelukt');
  });

  it('gezien tijdens de overdracht: de knoop uit het gegevensblok, en mislukt() uit Ink', () => {
    const g = createGameState();
    speel(g, 'test_bied_proef');
    startMissie(g, 'proef');
    volgendeKnoop(g);
    missieGebeurtenis(g, 'gezien'); // in de praatstap doet gezien niets
    expect(volgendeKnoop(g)).toBeNull();
    stapMissies(g, { ...ver, knoopUit: 'proef_begin' });
    missieGebeurtenis(g, 'kwijt'); // niet genoemd in deze stap
    missieGebeurtenis(g, 'gezien');
    missieGebeurtenis(g, 'gezien'); // niet twee keer in de rij
    expect(g.missieRij).toEqual(['proef_gezien']);
    speel(g, volgendeKnoop(g)!);
    expect(g.missies.stand.proef).toBe('mislukt');
    expect(g.missies.lopend).toBeNull();
  });
});
