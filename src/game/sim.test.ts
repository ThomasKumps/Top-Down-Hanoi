import { describe, expect, it } from 'vitest';
import { createGameState } from './state';
import { stepMount, stepScooter, stepWalk } from './sim';
import { TUNING_DEFAULTS, type Tuning } from '../core/tuning';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { buildColliders } from '../world/collision';
import { hornBlast, spawnPedestrians, stepPedestrians } from '../npc/pedestrians';
import { createRng } from '../core/rng';

const t: Tuning = { ...TUNING_DEFAULTS };
const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const st = layout.street;
const DT = 1 / 60;

function rijdendOp(s: number, d: number, yaw: number) {
  const g = createGameState();
  const [x, z] = st.pointAt(s, d);
  Object.assign(g.scooter, { x, z, yaw });
  g.mode = 'rijden';
  return g;
}

/** Richting langs de straat (oostwaarts) als joystickvector. */
function oost(s: number): [number, number] {
  const f = st.frameAt(s);
  return [f.tx, f.tz];
}

describe('scooter (tabel 4.1)', () => {
  it('trekt in ongeveer 3 s op tot ongeveer 11 m/s', () => {
    const [mx, mz] = oost(60);
    const g = rijdendOp(60, 0, Math.atan2(mx, mz));
    let tijd = 0;
    while (g.scooter.speed < t.topsnelheid * 0.99 && tijd < 10) {
      stepScooter(g, { mx, mz, run: false, brake: false }, DT, col, t);
      tijd += DT;
    }
    expect(tijd).toBeGreaterThan(2.5);
    expect(tijd).toBeLessThan(3.6);
  });

  it('remt kort en krachtig: van top tot stil binnen 5 m', () => {
    const [mx, mz] = oost(40);
    const g = rijdendOp(40, 0, Math.atan2(mx, mz));
    g.scooter.speed = t.topsnelheid;
    const x0 = g.scooter.x, z0 = g.scooter.z;
    while (g.scooter.speed > 0) stepScooter(g, { mx: 0, mz: 0, run: false, brake: true }, DT, col, t);
    expect(Math.hypot(g.scooter.x - x0, g.scooter.z - z0)).toBeLessThan(5);
  });

  it('rijdt nooit door een gevel en wankelt bij een harde botsing', () => {
    const f = st.frameAt(60);
    // Recht naar de noordgevel (kant +1)
    const g = rijdendOp(60, 0, Math.atan2(f.nx, f.nz));
    g.scooter.speed = t.topsnelheid;
    let wankel = false;
    for (let i = 0; i < 180; i++) {
      stepScooter(g, { mx: f.nx, mz: f.nz, run: false, brake: false }, DT, col, t);
      wankel ||= g.scooter.wobble > 0;
      const { d } = st.project(g.scooter.x, g.scooter.z);
      expect(d).toBeLessThanOrEqual(st.frontage);
    }
    expect(wankel).toBe(true);
  });

  it('rijdt Hàng Bạc heen en terug zonder vast te raken', () => {
    const [mx, mz] = oost(2);
    const g = rijdendOp(2, -1.5, Math.atan2(mx, mz));
    for (let i = 0; i < 60 * 60 && st.project(g.scooter.x, g.scooter.z, true).s < st.length - 2; i++) {
      const s = st.project(g.scooter.x, g.scooter.z).s;
      const [ex, ez] = oost(s);
      // Een beetje bijsturen naar de rechterrijstrook
      const { d } = st.project(g.scooter.x, g.scooter.z);
      const f = st.frameAt(s);
      stepScooter(g, { mx: ex - f.nx * (d + 1.5) * 0.3, mz: ez - f.nz * (d + 1.5) * 0.3, run: false, brake: false }, DT, col, t);
    }
    expect(st.project(g.scooter.x, g.scooter.z, true).s).toBeGreaterThan(st.length - 3);
    for (let i = 0; i < 60 * 60 && st.project(g.scooter.x, g.scooter.z, true).s > 2; i++) {
      const s = st.project(g.scooter.x, g.scooter.z).s;
      const [ex, ez] = oost(s);
      const { d } = st.project(g.scooter.x, g.scooter.z);
      const f = st.frameAt(s);
      stepScooter(g, { mx: -ex - f.nx * (d - 1.5) * 0.3, mz: -ez - f.nz * (d - 1.5) * 0.3, run: false, brake: false }, DT, col, t);
    }
    expect(st.project(g.scooter.x, g.scooter.z, true).s).toBeLessThan(3);
  });
});

describe('lopen en opstappen', () => {
  it('wandelt 1,5 m/s en rent 4 m/s op de rijweg', () => {
    for (const [run, v] of [[false, 1.5], [true, 4]] as const) {
      const g = createGameState();
      [g.duc.x, g.duc.z] = st.pointAt(60, 0);
      Object.assign(g.scooter, { x: 1e4, z: 1e4 });
      const [mx, mz] = oost(60);
      const x0 = g.duc.x, z0 = g.duc.z;
      for (let i = 0; i < 60; i++) stepWalk(g, { mx, mz, run }, DT, col, t);
      expect(Math.hypot(g.duc.x - x0, g.duc.z - z0)).toBeCloseTo(v, 1);
    }
  });

  it('opstappen naast de scooter zet de helm op, afstappen zet hem af', () => {
    const g = createGameState();
    [g.scooter.x, g.scooter.z] = st.pointAt(80, 0);
    [g.duc.x, g.duc.z] = st.pointAt(81.5, 0);
    stepMount(g, true, DT, col);
    expect(g.mode).toBe('rijden');
    for (let i = 0; i < 60; i++) stepMount(g, false, DT, col);
    expect(g.helm).toBe(1);
    stepMount(g, true, DT, col);
    expect(g.mode).toBe('lopen');
    for (let i = 0; i < 60; i++) stepMount(g, false, DT, col);
    expect(g.helm).toBe(0);
  });
});

describe('voetgangers', () => {
  it('zijn voor dezelfde seed identiek', () => {
    expect(JSON.stringify(spawnPedestrians(layout, 5))).toBe(JSON.stringify(spawnPedestrians(layout, 5)));
  });

  it('gaan opzij bij de claxon, weg van de rijlijn', () => {
    const peds = spawnPedestrians(layout, 5);
    const p = peds[0];
    const { s } = st.project(p.x, p.z);
    const [ex, ez] = oost(s);
    // Speler 4 m achter de voetganger, op de rijweg, rijdend naar het oosten
    const [sx, sz] = st.pointAt(s - 4, 0);
    const sp = { x: sx, z: sz, fx: ex, fz: ez, straal: 0.5 };
    const afstandVoor = Math.abs(st.project(p.x, p.z).d);
    hornBlast(peds, layout, sp);
    expect(p.state).toBe('opzij');
    const rng = createRng(1);
    for (let i = 0; i < 30; i++) stepPedestrians(peds, DT, layout, col, rng, sp);
    expect(Math.abs(st.project(p.x, p.z).d)).toBeGreaterThan(afstandVoor - 0.05);
  });
});
