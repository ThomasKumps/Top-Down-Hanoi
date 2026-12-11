import { describe, expect, it } from 'vitest';
import { bedStand, bedtekens } from './bedtekens';

describe('het bed als meter (13.1)', () => {
  it('vijf standen: Th 0–1, 2–3, 4–5, 6, 7', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 10].map(bedStand)).toEqual([0, 0, 1, 1, 2, 2, 3, 4, 4]);
    expect(bedStand(-2)).toBe(0);
  });

  it('elke stand ziet er anders uit, zonder getal', () => {
    const t = [0, 2, 4, 6, 7].map((th) => bedtekens(th, 'th'));
    for (const k of ['houding', 'kom', 'handen'] as const) expect(new Set(t.map((x) => x[k])).size).toBe(5);
    expect(t.map((x) => x.ligplek)).toEqual(['mat', 'brancard', 'brancard', 'bed', 'bed']);
    expect(t.map((x) => x.infuus)).toEqual([0, 0.5, 1, 1, null]);
    expect(t[3].buurman).toBe(true);
    expect(t[4].achter).toBe('raam');
  });

  it('legt de scène de plek vast (mei), dan blijft het een brancard; de rest volgt Th', () => {
    for (const th of [0, 4, 7]) {
      const g = bedtekens(th, 'gang');
      expect(g.ligplek).toBe('brancard');
      expect(g.achter).toBe('gang');
      expect(g.buurman).toBe(false);
      expect(g.houding).toBe(bedtekens(th, 'th').houding);
    }
    expect(bedtekens(7, 'raam').achter).toBe('raam');
  });
});
