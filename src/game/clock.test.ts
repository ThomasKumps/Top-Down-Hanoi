import { describe, expect, it } from 'vitest';
import { DAG_START, drukte, endDay, formatTijd, jumpTo, newClock, tick, uur } from './clock';

describe('klok (5.1)', () => {
  it('1 echte minuut is 24 speelminuten', () => {
    const c = newClock();
    tick(c, 60);
    expect(c.minuut - DAG_START).toBeCloseTo(24);
  });

  it('een volledige dag van 24 uur duurt een echt uur', () => {
    const c = newClock();
    c.minuut = 0;
    for (let i = 0; i < 3600; i++) tick(c, 1);
    expect(c.minuut).toBeCloseTo(24 * 60);
  });

  it('de speldag eindigt om 4 uur en de volgende begint', () => {
    const c = newClock();
    jumpTo(c, 3.9);
    expect(tick(c, 60)).toBe(true);
    expect(c.dag).toBe(1);
    expect(formatTijd(c)).toBe('07:00');
  });

  it('drie speldagen per maand, dan de volgende maand', () => {
    const c = newClock();
    endDay(c);
    endDay(c);
    expect(c.maand).toBe(0);
    endDay(c);
    expect(c).toMatchObject({ maand: 1, dag: 0 });
  });

  it('drukte volgt de tabel: avondpiek, rustige middag, lege nacht, geleidelijk', () => {
    expect(drukte(19).scooters).toBe(1);
    expect(drukte(13).scooters).toBeLessThan(drukte(8).scooters);
    expect(drukte(3).voetgangers).toBeLessThan(0.15);
    for (let h = 0; h < 24; h += 0.25) {
      expect(Math.abs(drukte(h + 0.25).scooters - drukte(h).scooters)).toBeLessThan(0.15);
    }
    const c = newClock();
    jumpTo(c, 2);
    expect(uur(c)).toBe(2);
  });
});
