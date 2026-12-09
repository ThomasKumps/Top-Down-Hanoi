import { describe, expect, it } from 'vitest';
import { lampenStap, lichtOp, schaduwen } from './sky';

describe('licht volgens de klok (6.1)', () => {
  it('dag is helder met hoge zon en schaduwen, zonder lampen', () => {
    const l = lichtOp(12);
    expect(l.zonHoogte).toBeGreaterThan(60);
    expect(l.lampen).toBe(0);
    expect(schaduwen(l)).toBe(true);
  });
  it('nacht: lampen aan, geen schaduwen, zon zwak', () => {
    const l = lichtOp(23);
    expect(l.lampen).toBe(1);
    expect(schaduwen(l)).toBe(false);
    expect(l.zonSterkte).toBeLessThan(lichtOp(12).zonSterkte / 2);
  });
  it('schemer: lage zon, lampen gaan geleidelijk aan', () => {
    expect(lichtOp(18).zonHoogte).toBeLessThan(15);
    let vorig = 0;
    for (let u = 16.5; u <= 19.5; u += 0.1) {
      const l = lichtOp(u).lampen;
      expect(l).toBeGreaterThanOrEqual(vorig - 1e-9);
      vorig = l;
    }
    expect(lichtOp(18).lampen).toBeGreaterThan(0.2);
    expect(lichtOp(18).lampen).toBeLessThan(0.9);
  });
  it('dageraad is nevelig', () => {
    expect(lichtOp(5.8).nevel).toBeGreaterThan(0.4);
    expect(lichtOp(12).nevel).toBeLessThan(0.05);
  });
  it('overgangen zijn geleidelijk: geen sprongen tussen opeenvolgende minuten', () => {
    for (let m = 0; m < 24 * 60; m++) {
      const a = lichtOp(m / 60), b = lichtOp((m + 1) / 60);
      expect(Math.abs(a.zonSterkte - b.zonSterkte)).toBeLessThan(0.05);
      expect(Math.abs(a.lampen - b.lampen)).toBeLessThan(0.03);
    }
  });
  it('lampenStap rondt af op tienden', () => {
    expect(lampenStap(0.34)).toBe(0.3);
    expect(lampenStap(0.96)).toBe(1);
  });
});
