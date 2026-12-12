import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { SPOORSTEEG } from '../world/spoorsteeg';
import { loopNaar, ochtendPersonen, tungToonbank } from './ochtend';
import { OMKOOP_S, ZIET_M, nieuweOmkoop, stapOmkoop } from './omkoop';
import { praatbaar } from '../npc/personen';

/** Hoofdstuk 15 stap 3: de ochtend (beat 1) en de omkoping op het kruispunt (beat 2). */
describe('de ochtend', () => {
  const layout = generateLayout(SPOORSTEEG, 1010);
  it('Thanh en Tí zijn aanspreekbaar, Tùng niet', () => {
    const ps = ochtendPersonen(layout, 'opening_ochtend');
    expect(ps.map((p) => p.id)).toEqual(['thanh', 'ti', 'tung']);
    const tung = ps.find((p) => p.id === 'tung')!;
    expect(praatbaar(ps, tung.x, tung.z)?.id ?? null).not.toBe('tung');
    const th = ps[0];
    expect(praatbaar(ps, th.x + 0.5, th.z)?.knoop).toBe('opening_ochtend');
  });
  it('Tùng loopt naar de toonbank', () => {
    const tung = { ...ochtendPersonen(layout, 'x')[2] };
    const doel = tungToonbank(layout);
    let er = false;
    for (let i = 0; i < 200 && !er; i++) er = loopNaar(tung, doel, 1.8, 0.05);
    expect(er).toBe(true);
  });
});

describe('de omkoping', () => {
  it('wacht op Đức, stopt, geeft pas als hij het kan zien, rijdt weg', () => {
    const o = nieuweOmkoop();
    expect(stapOmkoop(o, OMKOOP_S + 80, 0.1)).toBeNull();
    expect(o.fase).toBe('wacht');
    expect(stapOmkoop(o, OMKOOP_S + 40, 0.1)).toBe('fluit');
    for (let i = 0; i < 100; i++) stapOmkoop(o, OMKOOP_S + 30, 0.1);
    expect(o.fase).toBe('stopt');
    stapOmkoop(o, OMKOOP_S + ZIET_M - 1, 0.1);
    expect(o.fase).toBe('geeft');
    for (let i = 0; i < 40; i++) stapOmkoop(o, OMKOOP_S + 5, 0.1);
    expect(o.fase).toBe('weg');
    expect(o.envelop).toBe(2);
  });
});
