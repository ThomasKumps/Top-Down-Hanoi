import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { buildColliders } from '../world/collision';
import { MAX_SCOOTERS, createTraffic, fillTraffic, placeXeOm, stepTraffic, type Traffic } from './traffic';

const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const st = layout.street;
const DT = 1 / 30;

function run(seconds: number, doel = 50, sp = { x: 0, z: 0, r: 0.5 }) {
  const t = createTraffic(1010);
  placeXeOm(t, layout);
  [sp.x, sp.z] = st.pointAt(106, 0);
  fillTraffic(t, layout, sp, doel);
  const events = [];
  for (let i = 0; i < seconds / DT; i++) events.push(...stepTraffic(t, DT, layout, col, doel, sp, []));
  return { t, events };
}
const rijdend = (t: Traffic) => t.bikes.filter((b) => b.fase === 'straat' || b.fase === 'invoegen' || b.fase === 'afslaan');

describe('scooterstroom', () => {
  it('is deterministisch per seed', () => {
    const a = run(10).t.bikes.map((b) => [b.fase, b.x.toFixed(3), b.z.toFixed(3)]);
    const b = run(10).t.bikes.map((b) => [b.fase, b.x.toFixed(3), b.z.toFixed(3)]);
    expect(a).toEqual(b);
  });

  it('blijft onder de grens en volgt het doel', () => {
    const { t } = run(30, 40);
    const n = rijdend(t).length;
    expect(n).toBeLessThanOrEqual(MAX_SCOOTERS);
    expect(n).toBeGreaterThan(25);
  });

  it('de meesten rijden met het eenrichtingsverkeer mee, een paar niet', () => {
    const { t } = run(20, 55);
    const r = rijdend(t);
    const tegen = r.filter((b) => b.dir !== st.def.oneway).length;
    expect(tegen / r.length).toBeLessThan(0.3);
    // en ze bewegen ook echt in hun richting
    const op = r.filter((b) => b.fase === 'straat').map((b) => ({ b, s: st.project(b.x, b.z, true).s }));
    for (let i = 0; i < 30; i++) stepTraffic(t, DT, layout, col, 55, { x: 0, z: -999, r: 0.5 }, []);
    const nog = op.filter(({ b }) => b.fase === 'straat');
    const vooruit = nog.filter(({ b, s }) => (st.project(b.x, b.z, true).s - s) * b.dir > 1).length;
    expect(vooruit / nog.length).toBeGreaterThan(0.8);
  });

  it('claxonneert als de speler midden op de rijweg staat', () => {
    const { events } = run(25, 55);
    expect(events.some((e) => e.type === 'claxon')).toBe(true);
  });

  it('scooters rijden niet door elkaar heen', () => {
    const { t } = run(15, 55);
    const r = t.bikes.filter((b) => b.fase !== 'weg');
    let overlap = 0;
    for (let i = 0; i < r.length; i++)
      for (let j = i + 1; j < r.length; j++) if (Math.hypot(r[i].x - r[j].x, r[i].z - r[j].z) < 0.5) overlap++;
    expect(overlap).toBeLessThan(3);
  });
});

describe('botsingen', () => {
  it('hard tegen een scooter: hij valt, maakt ruzie en rijdt weer verder', async () => {
    const { spelerTegenVerkeer, RUZIE_TIJD, VAL_TIJD } = await import('./traffic');
    const t = createTraffic(5);
    const b = t.bikes[0];
    const [x, z] = st.pointAt(150, 0);
    Object.assign(b, { fase: 'straat', x, z, yaw: Math.PI, speed: 5, dir: -1, lat: 0, cruise: 6 });
    const r = spelerTegenVerkeer(t, { x: x + 0.6, z, r: 0.5, vx: -8, vz: 0, rijdt: true });
    expect(r.bots).toBe(b);
    expect(b.fase).toBe('gevallen');
    const ev = [];
    for (let i = 0; i < (VAL_TIJD + 0.1) / DT; i++) ev.push(...stepTraffic(t, DT, layout, col, 1, { x: 0, z: -999, r: 0.5 }, []));
    expect(b.fase).toBe('ruzie');
    expect(ev.some((e) => e.type === 'ruzie')).toBe(true);
    for (let i = 0; i < (RUZIE_TIJD + 0.1) / DT; i++) stepTraffic(t, DT, layout, col, 1, { x, z: z - 999, r: 0.5 }, []);
    expect(['straat', 'weg']).toContain(b.fase);
  });

  it('zacht ertegen of te voet: geen val, wel uit elkaar', async () => {
    const { spelerTegenVerkeer } = await import('./traffic');
    const t = createTraffic(5);
    const b = t.bikes[0];
    const [x, z] = st.pointAt(150, 0);
    Object.assign(b, { fase: 'straat', x, z, yaw: Math.PI, speed: 0 });
    const r = spelerTegenVerkeer(t, { x: x + 0.6, z, r: 0.5, vx: -2, vz: 0, rijdt: true });
    expect(r.bots).toBeNull();
    expect(Math.hypot(r.dx, r.dz)).toBeGreaterThan(0.2);
    expect(b.fase).toBe('straat');
  });
});

describe('voetgangers en scooter', async () => {
  const { spawnPedestrians, scooterTussenVoetgangers } = await import('./pedestrians');
  const maak = () => {
    const peds = spawnPedestrians(layout, 3, 1);
    const p = peds[0];
    const [x, z] = st.pointAt(150, 0);
    Object.assign(p, { x, z, actief: true, state: 'lopen' });
    return { peds, p, x, z };
  };
  it('springen opzij als je eraan komt', () => {
    const { peds, p, x, z } = maak();
    scooterTussenVoetgangers(peds, { x: x - 2, z, fx: 1, fz: 0, straal: 0.5, speed: 5 });
    expect(p.state).toBe('opzij');
  });
  it('vallen om bij hoge snelheid', () => {
    const { peds, p, x, z } = maak();
    const omver = scooterTussenVoetgangers(peds, { x: x - 0.6, z, fx: 1, fz: 0, straal: 0.5, speed: 9 });
    expect(omver).toEqual([p]);
    expect(p.state).toBe('gevallen');
  });
});
