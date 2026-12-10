import { describe, expect, it } from 'vitest';
import { begrens, geldTekst, isMeter, leesMeters, METER_DEFS, METERS, startMeters, verschuifMeter } from './meters';

describe('meters (hoofdstuk 9, uit de verhaalbijbel)', () => {
  it('de acht meters met hun startwaarden in mei, plus de testmeter', () => {
    expect(startMeters()).toEqual({ th: 6, ti: 2, bu: 4, og: 3, ng: 1, ag: 0, geld: 2, rep: 5, test: 0 });
    expect(METER_DEFS.filter((d) => !('test' in d && d.test))).toHaveLength(8);
    expect(METERS).toContain('og');
    expect(isMeter('geluk')).toBe(false);
  });

  it('elke meter blijft binnen zijn schaal: Th nooit boven 7, Geld nooit onder 0', () => {
    const m = startMeters();
    expect(verschuifMeter(m, 'th', 3)).toBe(7);
    expect(verschuifMeter(m, 'geld', -5)).toBe(0);
    expect(verschuifMeter(m, 'geld', 40)).toBe(40);
    expect(verschuifMeter(m, 'og', 20)).toBe(10);
    expect(verschuifMeter(m, 'ag', -1)).toBe(0);
    expect(begrens('rep', 11)).toBe(10);
  });

  it('bewaarde meters: onbekende namen weg, ontbrekende op de startwaarde, alles begrensd', () => {
    expect(leesMeters({ og: 8, th: 9, geluk: 3, ng: 'x' })).toEqual({ ...startMeters(), og: 8, th: 7 });
    expect(leesMeters(undefined)).toEqual(startMeters());
  });

  it('Geld op het scherm in đồng: één munt is 500.000 ₫', () => {
    expect(geldTekst(2)).toBe('1.000.000 ₫');
    expect(geldTekst(0)).toBe('0 ₫');
  });
});
