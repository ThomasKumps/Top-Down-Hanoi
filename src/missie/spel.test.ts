import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { createGameState } from '../game/state';
import { compileerInk } from '../dialog/inkCompile';
import { leesInkMap } from '../dialog/inkPlugin';
import { Gesprek, koppel } from '../dialog/reader';
import { spelWereld } from '../dialog/story';
import { beginBij, missieGebeurtenis, noteer, NOTITIES_MAX, notitieRegel, startMissie, stapMissies, volgendeKnoop, volgLampion } from './spel';
import { missiePlekken } from './plekken';
import { HANG_BAC } from '../world/hangBac';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { GA_AFSTAND } from './model';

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

  const layout = generateLayout(HANG_BAC, 1010);
  const col = buildColliders(layout);
  const plekken = missiePlekken(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved);

  it('plekken: de sleutelpanden, het stalletje en de deur van Lâm', () => {
    for (const n of ['zilverwinkel', 'stalletje', 'deur']) expect(plekken[n]).toBeTruthy();
    expect(Math.hypot(plekken.stalletje.x - plekken.deur.x, plekken.stalletje.z - plekken.deur.z)).toBeLessThan(8);
  });

  it('aan het beginpunt begint een aangeboden missie; de lampion volgt de stap en verdwijnt daarna', () => {
    const g = createGameState();
    const p = plekken.stalletje;
    expect(beginBij(g, plekken, p)).toBeNull(); // nog niet aangeboden
    speel(g, 'test_bied_proef');
    expect(beginBij(g, plekken, { x: p.x + GA_AFSTAND + 1, z: p.z })).toBeNull();
    expect(beginBij(g, plekken, { x: p.x + 1, z: p.z })).toBe('proef');
    volgLampion(g, plekken);
    expect(g.doel).toBeNull(); // praatstap: geen doel
    stapMissies(g, { ...ver, knoopUit: 'proef_begin' });
    volgLampion(g, plekken);
    expect(g.doel).toMatchObject({ x: plekken.deur.x, z: plekken.deur.z, missie: true }); // geef aan Lâm
    // Een eigen doel van de speler blijft staan tot de missie een nieuw zet
    g.doel = { x: 1, z: 2 };
    volgLampion(g, plekken);
    expect(g.doel).toEqual({ x: 1, z: 2 });
    stapMissies(g, { ...ver, gegevenAan: 'lam' });
    g.doel = { x: 0, z: 0, missie: true };
    volgLampion(g, plekken);
    expect(g.doel).toBeNull();
  });

  it('het notitieboek: titel en deadline, nu, doorgestreept; notities, de laatste 12', () => {
    const g = createGameState();
    expect(notitieRegel(g, 'proef')).toBeNull();
    speel(g, 'test_bied_proef');
    expect(notitieRegel(g, 'proef')).toMatchObject({ titel: 'A test job for Lâm.', regel: 'Before Saturday ends.', klaar: false });
    startMissie(g, 'proef');
    expect(notitieRegel(g, 'proef')?.regel).toBe('Now.');
    g.missies.stand.proef = 'mislukt';
    g.missies.lopend = null;
    expect(notitieRegel(g, 'proef')).toMatchObject({ klaar: true, regel: '' });
    // De Ink-tag uit proef_begin
    speel(g, 'proef_begin');
    for (let i = 0; i < 20; i++) noteer(g, `note ${i}`);
    noteer(g, 'note 19');
    expect(g.notities).toHaveLength(NOTITIES_MAX);
    expect(g.notities.at(-1)?.tekst).toBe('note 19');
  });
});
