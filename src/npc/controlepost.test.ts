import { describe, expect, it } from 'vitest';
import { HANG_BAC } from '../world/hangBac';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { createGameState } from '../game/state';
import { knoopBij, nieuweMissies, start, type MissieDef } from '../missie/model';
import { CONTROLE_ZONE_S, controlePosten, langsDePost, postStopt } from './agenten';
import { haalControlepostWeg, stapStraatAgenten, volgStap, zetControlepost } from './agentenSpel';
import { npc } from './store';

const layout = generateLayout(HANG_BAC, 1010);
const street = layout.street;
const col = buildColliders(layout);
const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0).moved;
const S = 60;
const op = (s: number, d = 0) => {
  const [x, z] = street.pointAt(s, d);
  return { x, z };
};

describe('de controlepost (16.1, stap 5)', () => {
  it('twee agenten aan weerszijden van de rijweg, de hele dag', () => {
    const ps = controlePosten(street, S);
    expect(ps.map((p) => p.rol)).toEqual(['controle', 'controle']);
    expect(Math.sign(ps[0].d)).toBe(-Math.sign(ps[1].d));
    for (const p of ps) expect(Math.abs(p.d)).toBeGreaterThan(street.halfRoad);
  });

  it('de regel: rijdend, met lading, langs de post', () => {
    const bij = { ...op(S + 1), rijdt: true };
    expect(postStopt(street, S, bij, true)).toBe(true);
    expect(postStopt(street, S, bij, false)).toBe(false);
    expect(postStopt(street, S, { ...bij, rijdt: false }, true)).toBe(false);
    expect(postStopt(street, S, { ...op(S + CONTROLE_ZONE_S + 1), rijdt: true }, true)).toBe(false);
    expect(langsDePost(street, S, op(S, street.frontage + 5).x, op(S, street.frontage + 5).z)).toBe(false);
  });

  function spel() {
    const g = createGameState();
    npc.agenten = [];
    npc.verkeer = null;
    npc.peds = [];
    haalControlepostWeg();
    zetControlepost(street, S, 'proef');
    g.mode = 'rijden';
    g.clock.minuut = 3 * 60; // na middernacht: geen gewone posten
    return g;
  }
  const stap = (g: ReturnType<typeof createGameState>) =>
    stapStraatAgenten(g, street, [], { vrij, licht: 0, jubileum: 0, seed: 1, stil: false, col }, 1 / 30);

  it('met lading erlangs: aangehouden, zonder merken, reden lading', () => {
    const g = spel();
    g.lading = true;
    Object.assign(g.scooter, op(S - 10), { yaw: 0, speed: 0 });
    expect(npc.agenten.length).toBe(2);
    stap(g);
    expect(g.aanhouding).toBeNull();
    Object.assign(g.scooter, op(S + 0.5));
    const uit = stap(g);
    expect(uit.map((u) => u.wat)).toContain('aangehouden');
    expect(g.aanhouding?.reden).toBe('lading');
    expect(g.missieRij[0]).toBe('agent_aanhouding');
  });

  it('zonder lading rijdt hij er gewoon langs', () => {
    const g = spel();
    Object.assign(g.scooter, op(S + 0.5));
    stap(g);
    expect(g.aanhouding).toBeNull();
    expect(npc.agenten.every((a) => a.stand === 'rustig')).toBe(true);
  });

  it('een missiestap zet de post en de lading, de volgende stap haalt ze weg; een proefpost blijft', () => {
    const g = createGameState();
    haalControlepostWeg();
    const plekken = { brug: op(80) };
    volgStap(g, street, { post: { plek: 'brug' }, lading: true }, plekken);
    expect(g.lading).toBe(true);
    expect(npc.controle?.bron).toBe('missie');
    expect(npc.controle!.s).toBeCloseTo(80, 0);
    volgStap(g, street, null, plekken);
    expect(g.lading).toBe(false);
    expect(npc.controle).toBeNull();
    expect(npc.agenten.some((a) => a.post.rol === 'controle')).toBe(false);
    zetControlepost(street, S, 'proef');
    volgStap(g, street, null, plekken);
    expect(npc.controle?.bron).toBe('proef');
  });

  it('een missie kan haar eigen knoop geven bij een aanhouding', () => {
    const def: MissieDef = {
      id: 'koerier_proef',
      maand: 1,
      soort: 'nieuwGeld',
      titel: 'Boxes',
      begin: 'hotel',
      stappen: [{ soort: 'ga', plek: 'bar', post: { plek: 'brug' }, lading: true, bij: { aangehouden: 'koerier_post' } }],
    };
    const st = nieuweMissies([def]);
    st.stand[def.id] = 'aangeboden';
    expect(start(st, [def], def.id, 10)).toBe(true);
    expect(knoopBij(st, [def], 'aangehouden')).toBe('koerier_post');
  });
});
