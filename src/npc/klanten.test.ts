import { describe, expect, it } from 'vitest';
import { AANDACHT_S, dektDuc, eetplekken, midden, nieuweGroep, rusteloos, stapGroep, vertel, zetAanTafel } from './klanten';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';

/** Laat `s` seconden lopen in stappen van 0,1 s, vanaf speltijd t0. */
function loop(g: ReturnType<typeof nieuweGroep>, duc: { x: number; z: number }, t0: number, s: number) {
  for (let t = t0; t < t0 + s - 1e-9; t += 0.1) stapGroep(g, duc, t, 0.1);
  return t0 + s;
}

describe('de aandacht van klanten (10.1)', () => {
  it('stijgt alleen als Đức verder dan 6 m weg is: in 40 s van 0 naar 1', () => {
    const g = nieuweGroep(0, 0, { x: 0, z: 3 });
    loop(g, { x: 3, z: 0 }, 0, 30);
    expect(g.aandacht).toBe(0);
    loop(g, { x: 10, z: 0 }, 30, AANDACHT_S / 2);
    expect(g.aandacht).toBeCloseTo(0.5, 1);
    expect(rusteloos(g)).toBe(true);
  });

  it('bezig kijken ze naar hun bezigheid met een korte kegel; rusteloos naar Đức, verder', () => {
    const g = nieuweGroep(0, 0, { x: 0, z: 3 });
    stapGroep(g, { x: 10, z: 0 }, 0, 0.1);
    expect(g.leden[0].eigenYaw).toBeCloseTo(Math.atan2(0 - g.leden[0].k.x, 3 - g.leden[0].k.z), 5);
    expect(g.leden[0].k.bereik).toBeCloseTo(4, 0);
    loop(g, { x: 10, z: 0 }, 0, 40);
    expect(g.leden[0].k.bereik).toBeCloseTo(10, 0);
    expect(g.leden[0].eigenYaw).toBeCloseTo(Math.atan2(10 - g.leden[0].k.x, 0 - g.leden[0].k.z), 1);
  });

  it('rusteloos en verder dan 15 m: ze lopen hem achterna tot ze bij hem zijn', () => {
    const g = nieuweGroep(0, 0, { x: 0, z: 3 });
    g.aandacht = 0.9;
    loop(g, { x: 20, z: 0 }, 100, 1);
    expect(g.volgen).toBe(true);
    loop(g, { x: 20, z: 0 }, 101, 20);
    expect(g.volgen).toBe(false);
    expect(Math.hypot(20 - midden(g).x, midden(g).z)).toBeLessThanOrEqual(3.5);
  });

  it('vertellen: aandacht 0 en 20 s rust; daarna stijgt ze weer', () => {
    const g = nieuweGroep(0, 0, { x: 0, z: 3 });
    g.aandacht = 0.8;
    vertel(g, 50);
    loop(g, { x: 10, z: 0 }, 50, 19.9);
    expect(g.aandacht).toBe(0);
    loop(g, { x: 10, z: 0 }, 70, 10);
    expect(g.aandacht).toBeCloseTo(0.25, 1);
  });

  it('eten: ze zitten 60 s aan de tafel, kijken naar hun bord en lopen niet weg', () => {
    const g = nieuweGroep(0, 0, { x: 0, z: 3 });
    g.aandacht = 1;
    zetAanTafel(g, { x: 5, z: 5 }, 0);
    loop(g, { x: 40, z: 0 }, 0, 59);
    expect(g.eten).toBe(true);
    expect(g.aandacht).toBe(0);
    expect(Math.hypot(midden(g).x - 5, midden(g).z - 5)).toBeLessThan(0.1);
    loop(g, { x: 40, z: 0 }, 59, 2);
    expect(g.eten).toBe(false);
  });

  it('dekking: vlak bij zijn klanten staat Đức in de massa', () => {
    const g = nieuweGroep(0, 0, { x: 0, z: 3 });
    expect(dektDuc(g, 0.5, -1)).toBe(true);
    expect(dektDuc(g, 5, 5)).toBe(false);
    expect(dektDuc(null, 0, 0)).toBe(false);
  });

  it('Hàng Bạc heeft eetplekken', () => {
    expect(eetplekken(generateLayout(HANG_BAC, 1010)).length).toBeGreaterThan(3);
  });
});
