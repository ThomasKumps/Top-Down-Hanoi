import { describe, expect, it } from 'vitest';
import { buildParts, generateLayout } from './generate';
import { SPOORSTEEG, TREIN_BREEDTE } from './spoorsteeg';
import { DEFAULT_SETTINGS } from '../core/settings';

describe('spoorsteegje', () => {
  it('is ongeveer 100 m en elke keer hetzelfde voor dezelfde seed', () => {
    const a = generateLayout(SPOORSTEEG, 1010);
    const b = generateLayout(SPOORSTEEG, 1010);
    expect(a.street.length).toBeGreaterThan(95);
    expect(a.street.length).toBeLessThan(125);
    expect(JSON.stringify(a.sidewalk)).toBe(JSON.stringify(b.sidewalk));
    expect(JSON.stringify(a.parcels)).toBe(JSON.stringify(b.parcels));
  });

  it('heeft rails, krukjes op de rails en wasgoed erboven, en geen geparkeerde scooters', () => {
    const l = generateLayout(SPOORSTEEG, 1010);
    const types = new Set(l.sidewalk.items.map((i) => i.type));
    expect(types.has('spoorkrukjes')).toBe(true);
    expect(types.has('waslijn')).toBe(true);
    expect(types.has('scooters')).toBe(false);
    const parts = buildParts(l, { ...DEFAULT_SETTINGS, plek: 'spoorsteeg' });
    expect(parts.rail?.length).toBeGreaterThan(50);
    expect(parts.biels?.length).toBeGreaterThan(150);
  });

  it('gevels op een armlengte van de trein', () => {
    const st = generateLayout(SPOORSTEEG, 1010).street;
    const ruimte = st.frontage - TREIN_BREEDTE / 2;
    expect(ruimte).toBeGreaterThan(0.6);
    expect(ruimte).toBeLessThan(2);
  });
});

describe('familiehuis', () => {
  it('staat als sleutelpand in het steegje, met de krukjes van de bia hơi op de rails ervoor', () => {
    const l = generateLayout(SPOORSTEEG, 1010);
    const huis = l.keys.find((k) => k.id === 'familiehuis')!;
    expect(huis).toBeDefined();
    expect(huis.wereld).toBe('familie');
    // de generator laat het perceel vrij
    expect(l.parcels.some((p) => p.side === huis.side && p.s0 < huis.s0 + huis.width && p.s0 + p.width > huis.s0)).toBe(false);
    const midden = huis.s0 + huis.width / 2;
    expect(l.sidewalk.items.some((i) => i.type === 'spoorkrukjes' && Math.abs(i.s - midden) < 0.01)).toBe(true);
    // Đức begint voor de deur
    expect(SPOORSTEEG.startS! > huis.s0 && SPOORSTEEG.startS! < huis.s0 + huis.width).toBe(true);
  });
});
