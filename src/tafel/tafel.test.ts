import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCHIKKING, TAFEL, tafelStijl, wereldVanPlek } from './sets';
import { OVERGANG_S, openTafel, sluitTafel, tafelNu } from './tafel';

describe('set tafel (8.1)', () => {
  it('de wereld volgt het sleutelpand; elders de stad', () => {
    expect(wereldVanPlek('zilverwinkel')).toBe('oudeGarde');
    expect(wereldVanPlek('familiehuis')).toBe('familie');
    expect(wereldVanPlek('trà đá')).toBe('stad');
    expect(tafelStijl('oudeGarde').kaars).toBe(true);
    expect(tafelStijl('familie').kaars).toBe(false);
  });

  it('elk voorwerp staat op het tafelblad en niets overlapt', () => {
    const half = { x: TAFEL.breedte / 2, z: TAFEL.diepte / 2 };
    const rond = [
      { naam: 'theepot', x: SCHIKKING.theepot.x, z: SCHIKKING.theepot.z, r: SCHIKKING.theepot.r + 0.04 }, // + tuit
      { naam: 'schaaltje', ...SCHIKKING.schaaltje },
      { naam: 'kaars', ...SCHIKKING.kaars, r: 0.02 },
      ...SCHIKKING.kopjes.map((k, i) => ({ naam: `kopje ${i}`, ...k, r: SCHIKKING.kopje.r })),
    ];
    for (const v of rond) {
      expect(Math.abs(v.x) + v.r, v.naam).toBeLessThan(half.x);
      expect(Math.abs(v.z) + v.r, v.naam).toBeLessThan(half.z);
    }
    for (let i = 0; i < rond.length; i++)
      for (let j = i + 1; j < rond.length; j++)
        expect(Math.hypot(rond[i].x - rond[j].x, rond[i].z - rond[j].z), `${rond[i].naam} – ${rond[j].naam}`).toBeGreaterThan(rond[i].r + rond[j].r);
  });
});

describe('overgang straat ↔ tafel', () => {
  afterEach(() => vi.useRealTimers());

  it('wisselt pas bij volledig zwart, en blijft open tot het beeld terug is', () => {
    vi.useFakeTimers();
    openTafel('zilverwinkel', 'hanh');
    expect(tafelNu()).toMatchObject({ open: true, toon: false, zwart: true, gastheer: 'hanh' });
    vi.advanceTimersByTime(OVERGANG_S * 1000);
    expect(tafelNu()).toMatchObject({ open: true, toon: true, zwart: false });
    sluitTafel();
    expect(tafelNu()).toMatchObject({ open: true, toon: true, zwart: true });
    vi.advanceTimersByTime(OVERGANG_S * 1000);
    expect(tafelNu()).toMatchObject({ open: false, toon: false, zwart: false });
  });
});
