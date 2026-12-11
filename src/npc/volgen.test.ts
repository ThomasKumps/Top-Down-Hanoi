import { describe, expect, it } from 'vitest';
import { createRng } from '../core/rng';
import { HANG_BAC } from '../world/hangBac';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { stapKijkers } from './kijkers';
import { gemerkt, KWIJT_AFSTAND, nieuwVolgen, OMKIJK_MAX_S, OMKIJK_MIN_S, stapVolgen, type Volgen } from './volgen';

const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0).moved;
const rust = { handeling: false, rennen: false, claxon: false, gestolen: false, massa: false };
const START = (() => {
  const [x, z] = layout.street.pointAt(60, 0);
  return { x, z };
})();

/** Speel het volgen: Đức blijft `afstand` m achter hem (langs zijn route), tot een uitkomst of `max` s. */
function speel(v: Volgen, afstand: number, max = 200, dt = 0.05) {
  const duc = { ...START };
  const omkijken: number[] = [];
  let vorige = v.fase;
  for (let t = 0; t < max && !v.uitkomst; t += dt) {
    // Đức loopt op `afstand` m achter het doelwit, op de lijn naar het vorige routepunt
    const p = v.route[Math.max(0, v.i - 1)];
    const w = v.doel.k;
    const dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz);
    if (d > 1e-3) {
      duc.x = w.x + (dx / d) * afstand;
      duc.z = w.z + (dz / d) * afstand;
    } else {
      // Net op een routepunt: blijf staan
    }
    stapVolgen(v, duc, vrij, dt);
    for (const e of stapKijkers([v.doel], duc, rust, { regen: 0, donker: 0 }, vrij, dt)) if (e.wat === 'gezien') gemerkt(v);
    if (v.fase === 'omkijken' && vorige === 'lopen') omkijken.push(t);
    vorige = v.fase;
  }
  return { omkijken };
}

describe('volgen (10.1, juni)', () => {
  it('de route loopt langs de straat en een zijstraat in', () => {
    const v = nieuwVolgen(layout, vrij, START, createRng(1));
    expect(v.route.length).toBeGreaterThan(10);
    for (const p of v.route) expect(vrij(p.x, p.z)).toBe(true);
    const laatste = v.route[v.route.length - 1];
    expect(Math.abs(layout.street.project(laatste.x, laatste.z).d)).toBeGreaterThan(layout.street.frontage);
    expect(v.naar).not.toBe('het einde van de straat');
    expect(v.doel.k.bereik).toBe(0); // geen kegel zolang hij loopt
  });

  it('hij kijkt om de 6 tot 10 s om, seedbaar', () => {
    const a = nieuwVolgen(layout, vrij, START, createRng(7));
    const b = nieuwVolgen(layout, vrij, START, createRng(7));
    const ra = speel(a, 10, 40);
    const rb = speel(b, 10, 40);
    expect(ra.omkijken).toEqual(rb.omkijken);
    expect(ra.omkijken.length).toBeGreaterThanOrEqual(2);
    // Tussen twee keer omkijken: 6–10 s lopen plus de draai en 1,5 s kijken
    for (let i = 1; i < ra.omkijken.length; i++) {
      const tussen = ra.omkijken[i] - ra.omkijken[i - 1];
      expect(tussen).toBeGreaterThan(OMKIJK_MIN_S);
      expect(tussen).toBeLessThan(OMKIJK_MAX_S + 5);
    }
  });

  it('op 10 m afstand volg je hem tot zijn bestemming', () => {
    const v = nieuwVolgen(layout, vrij, START, createRng(3));
    speel(v, 10);
    expect(v.uitkomst).toBe('aangekomen');
  });

  it('te dichtbij als hij omkijkt: hij merkt je', () => {
    const v = nieuwVolgen(layout, vrij, START, createRng(3));
    speel(v, 2.5);
    expect(v.uitkomst).toBe('gemerkt');
  });

  it('te ver: kwijt', () => {
    const v = nieuwVolgen(layout, vrij, START, createRng(3));
    speel(v, KWIJT_AFSTAND + 2);
    expect(v.uitkomst).toBe('kwijt');
  });

  it('6 s uit zicht achter de gevels: kwijt', () => {
    const v = nieuwVolgen(layout, vrij, START, createRng(3));
    // Hij staat diep in de zijstraat (blijft staan); Đức staat op de hoofdstraat, schuin ernaast
    const diep = v.route[v.route.length - 1];
    const { s, d } = layout.street.project(diep.x, diep.z);
    const [dx, dz] = layout.street.pointAt(s + 12, -Math.sign(d) * 1);
    v.doel.k.x = diep.x;
    v.doel.k.z = diep.z;
    v.fase = 'omkijken';
    v.klok = 1000;
    let t = 0;
    for (; t < 10 && !v.uitkomst; t += 0.05) stapVolgen(v, { x: dx, z: dz }, vrij, 0.05);
    expect(v.uitkomst).toBe('kwijt');
    expect(v.reden).toContain('out of sight');
    expect(t).toBeGreaterThan(6);
    expect(v.afstand).toBeLessThan(KWIJT_AFSTAND);
  });
});
