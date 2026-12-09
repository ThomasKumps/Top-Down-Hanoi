/**
 * Bewijs dat dezelfde seed altijd dezelfde straat oplevert (3.3: "Na herladen ziet de straat
 * er exact hetzelfde uit").
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildParts, generateLayout } from './generate';
import { HANG_BAC } from './hangBac';
import { createRng, hashString } from '../core/rng';
import { DEFAULT_SETTINGS, type WorldSettings } from '../core/settings';
import { parcelFrame } from './facades';
import { keyBuildingsFor } from './keyBuildings';
import { zoneAt } from './zones';

/** Volledige straat als tekst: elk perceel, elk stoepitem en elk getekend onderdeel. */
function snapshot(seed: number, settings: Partial<WorldSettings> = {}) {
  const layout = generateLayout(HANG_BAC, seed);
  const parts = buildParts(layout, { ...DEFAULT_SETTINGS, seed, ...settings });
  return JSON.stringify({ parcels: layout.parcels, sidewalk: layout.sidewalk, parts });
}

afterEach(() => vi.restoreAllMocks());

describe('determinisme van de straat', () => {
  it('dezelfde seed geeft exact dezelfde straat', () => {
    for (const seed of [0, 1, 1010, 4242, 99999]) {
      expect(snapshot(seed)).toBe(snapshot(seed));
    }
  });

  it('ook met dag/nacht en elk jubileumniveau', () => {
    for (const nacht of [false, true]) {
      for (const jubileum of [0, 1, 2, 3, 4, 5] as const) {
        expect(snapshot(1010, { nacht, jubileum })).toBe(snapshot(1010, { nacht, jubileum }));
      }
    }
  });

  it('gebruikt nooit Math.random', () => {
    const spy = vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('Math.random() gebruikt in de wereldgenerator');
    });
    expect(() => snapshot(1010, { nacht: true, jubileum: 5 })).not.toThrow();
    expect(spy).not.toHaveBeenCalled();
  });

  it('hangt niet af van wat er eerder gegenereerd is', () => {
    const eerst = snapshot(1010);
    snapshot(1); // andere straat ertussen
    snapshot(2);
    expect(snapshot(1010)).toBe(eerst);
  });

  it('een andere seed geeft een andere straat', () => {
    expect(snapshot(1010)).not.toBe(snapshot(1011));
  });

  it('dag/nacht en jubileum veranderen de vorm van de straat niet', () => {
    const vorm = (s: Partial<WorldSettings>) => {
      const l = generateLayout(HANG_BAC, 1010);
      void buildParts(l, { ...DEFAULT_SETTINGS, ...s });
      return JSON.stringify(l.parcels.map((p) => [p.s0, p.width, p.floors, p.depth, p.color]));
    };
    expect(vorm({ nacht: true, jubileum: 5 })).toBe(vorm({ nacht: false, jubileum: 0 }));
  });
});

describe('generator volgt de regels uit 3.1', () => {
  const layout = generateLayout(HANG_BAC, 1010);

  it('percelen zijn 3 tot 5 m breed (rand mag iets breder) en 2 tot 5 verdiepingen hoog', () => {
    for (const p of layout.parcels) {
      expect(p.width).toBeGreaterThanOrEqual(2.4);
      expect(p.width).toBeLessThanOrEqual(6.5);
      expect(p.floors).toBeGreaterThanOrEqual(2);
      expect(p.floors).toBeLessThanOrEqual(5);
    }
  });

  it('percelen overlappen niet en laten de zijstraten en de zilverwinkel vrij', () => {
    const zilver = keyBuildingsFor('hangBac').find((k) => k.id === 'zilverwinkel')!;
    for (const side of [1, -1] as const) {
      const rij = layout.parcels.filter((p) => p.side === side).sort((a, b) => a.s0 - b.s0);
      for (let i = 1; i < rij.length; i++) expect(rij[i].s0).toBeGreaterThanOrEqual(rij[i - 1].s0 + rij[i - 1].width - 1e-9);
      for (const p of rij) {
        expect(layout.street.isFree(side, p.s0, p.s0 + p.width, 0)).toBe(true);
        if (side === zilver.side) {
          const overlap = p.s0 + p.width > zilver.s0 && p.s0 < zilver.s0 + zilver.width;
          expect(overlap).toBe(false);
        }
      }
    }
  });

  it('de zilverwinkel staat op een vaste plek, in de zone van de oude garde', () => {
    const zilver = keyBuildingsFor('hangBac').find((k) => k.id === 'zilverwinkel')!;
    const f = parcelFrame(layout.street, zilver);
    expect(zoneAt(f.x, f.z)?.wereld).toBe('oudeGarde');
  });

  it('de stoep is druk: scooters, krukjes en kraampjes', () => {
    const types = new Set(layout.sidewalk.items.map((i) => i.type));
    expect(types).toEqual(new Set(['scooters', 'krukjes', 'kraam']));
    const scooters = layout.sidewalk.items.reduce((n, i) => n + (i.type === 'scooters' ? i.n : 0), 0);
    expect(scooters).toBeGreaterThan(150);
  });
});

describe('willekeursgenerator', () => {
  it('geeft een vaste reeks voor een vaste seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    const reeksA = Array.from({ length: 50 }, () => a.next());
    const reeksB = Array.from({ length: 50 }, () => b.next());
    expect(reeksA).toEqual(reeksB);
    expect(reeksA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('deelstromen zijn onafhankelijk en herhaalbaar', () => {
    expect(createRng(1).fork('x').next()).toBe(createRng(1).fork('x').next());
    expect(createRng(1).fork('x').next()).not.toBe(createRng(1).fork('y').next());
    expect(hashString('Hàng Bạc')).toBe(hashString('Hàng Bạc'));
  });
});
