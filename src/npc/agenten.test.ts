import { describe, expect, it } from 'vitest';
import { HANG_BAC } from '../world/hangBac';
import { HO_GUOM } from '../world/hoGuom';
import { SPOORSTEEG } from '../world/spoorsteeg';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { fluitSterkte } from './fluitje';
import {
  kegelStand,
  fluitMoment,
  OPNIEUW_GEZIEN_S,
  bezet,
  herkend,
  hoortFluit,
  laatGaan,
  leesGeheugen,
  MAX_AGENTEN,
  nieuweAgent,
  nieuwGeheugen,
  onthoud,
  OPGEEF_NA,
  postenVoor,
  rondeBegin,
  RONDE_DUUR,
  stapAgent,
  telAanhouding,
  teltStraat,
  TE_VOET,
  type Agent,
  type DucNu,
  type StraatDoen,
} from './agenten';

const layout = generateLayout(HANG_BAC, 1010);
const street = layout.street;
const col = buildColliders(layout);
const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0).moved;
const om = (herk = false) => ({ regen: 0, donker: 0, herkend: herk, vrij });

/** De verkeersagent op het kruispunt, en een punt midden in zijn blik op `m` meter. */
function kruispunt(): Agent {
  const p = postenVoor('hangBac', street).find((p) => p.rol === 'verkeer')!;
  return nieuweAgent(p, street);
}
function voor(a: Agent, m: number): { x: number; z: number } {
  return { x: a.x + Math.sin(a.yaw) * m, z: a.z + Math.cos(a.yaw) * m };
}
function duc(p: { x: number; z: number }, doen: StraatDoen = {}, rijdt = false): DucNu {
  return { ...p, rijdt, doen };
}

describe('posten (16.1)', () => {
  it('Hàng Bạc: kruispunt en voetpatrouille, 6–23 uur', () => {
    const ps = postenVoor('hangBac', street);
    expect(ps.map((p) => p.rol).sort()).toEqual(['verkeer', 'voet']);
    const k = ps.find((p) => p.rol === 'verkeer')!;
    expect(k.scooter).toBeDefined();
    expect(bezet(k, 5 * 60 + 59, 0, 1, 0)).toBe(false);
    expect(bezet(k, 6 * 60, 0, 1, 0)).toBe(true);
    expect(bezet(k, 23 * 60, 0, 1, 0)).toBe(false);
  });
  it('het meer: twee dag en nacht, een derde bij de brug vanaf jubileum 3', () => {
    const s = generateLayout(HO_GUOM, 1010).street;
    const ps = postenVoor('meer', s);
    const nu = (j: number, m: number) => ps.filter((p) => bezet(p, m, j, 1, 0)).length;
    expect(nu(0, 3 * 60 + 24 * 60)).toBe(2);
    expect(nu(2, 12 * 60)).toBe(2);
    expect(nu(3, 12 * 60)).toBe(3);
    expect(ps.length).toBeLessThanOrEqual(MAX_AGENTEN);
  });
  it('het steegje: één avondronde, seedbaar, tussen 19:00 en 22:00', () => {
    const s = generateLayout(SPOORSTEEG, 1010).street;
    const [p] = postenVoor('spoorsteeg', s);
    for (let dag = 0; dag < 18; dag++) {
      const b = rondeBegin(7, dag);
      expect(b).toBe(rondeBegin(7, dag));
      expect(b).toBeGreaterThanOrEqual(19 * 60);
      expect(b + RONDE_DUUR).toBeLessThanOrEqual(22 * 60);
      expect(bezet(p, b, 0, 7, dag)).toBe(true);
      expect(bezet(p, b + RONDE_DUUR, 0, 7, dag)).toBe(false);
      expect(bezet(p, 12 * 60, 0, 7, dag)).toBe(false);
    }
  });
});

describe('wat telt (16.1)', () => {
  it('stelen en omverrijden voluit; tegen de eenrichting voluit bij de verkeersagent, half bij de rest', () => {
    expect(teltStraat('voet', { daad: true }, 5, false)).toBe(1);
    expect(teltStraat('verkeer', { tegenrichting: true }, 5, false)).toBe(1);
    expect(teltStraat('patrouille', { tegenrichting: true }, 5, false)).toBe(0.5);
  });
  it('gestolen, rennen, stoep half; claxon alleen dichtbij; gewoon lopen alleen herkend en dichtbij', () => {
    for (const d of [{ gestolen: true }, { rennen: true }, { stoep: true }]) expect(teltStraat('voet', d, 10, false)).toBe(0.5);
    expect(teltStraat('voet', { claxon: true }, 5, false)).toBe(0.5);
    expect(teltStraat('voet', { claxon: true }, 7, false)).toBe(0);
    expect(teltStraat('voet', {}, 5, false)).toBe(0);
    expect(teltStraat('voet', {}, 5, true)).toBe(0.5);
    expect(teltStraat('voet', {}, 9, true)).toBe(0);
  });
  it('de massa: 40%', () => {
    expect(teltStraat('voet', { daad: true, massa: true }, 5, false)).toBeCloseTo(0.4);
  });
});

describe('standen', () => {
  it('een daad midden in de blik: argwanend, dan fluit binnen een seconde', () => {
    const a = kruispunt();
    const ev: string[] = [];
    let t = 0;
    for (; t < 3 && a.stand !== 'fluit'; t += 0.05) ev.push(...stapAgent(a, street, duc(voor(a, 5), { daad: true }), om(), 0.05));
    expect(ev).toEqual(['argwanend', 'fluit']);
    expect(t).toBeLessThan(1);
  });
  it('niets verdachts: hij blijft rustig', () => {
    const a = kruispunt();
    for (let t = 0; t < 5; t += 0.05) stapAgent(a, street, duc(voor(a, 4)), om(), 0.05);
    expect(a.stand).toBe('rustig');
    expect(a.merken).toBe(0);
  });
  it('achter zijn rug ziet hij niets', () => {
    const a = kruispunt();
    const p = { x: a.x - Math.sin(a.yaw) * 3, z: a.z - Math.cos(a.yaw) * 3 };
    for (let t = 0; t < 0.5; t += 0.05) stapAgent(a, street, duc(p, { daad: true }), om(), 0.05);
    expect(a.merken).toBe(0);
  });
  it('herkend: merkt twee keer zo snel', () => {
    const tijd = (h: boolean) => {
      const a = kruispunt();
      let t = 0;
      for (; t < 10 && a.stand !== 'fluit'; t += 0.01) stapAgent(a, street, duc(voor(a, 6), { rennen: true }), om(h), 0.01);
      return t;
    };
    expect(tijd(true)).toBeLessThan(tijd(false) * 0.6);
  });
  it('te voet wordt Đức ingehaald', () => {
    const a = kruispunt();
    const p = voor(a, 6);
    const ev: string[] = [];
    for (let t = 0; t < 20 && a.stand !== 'aangehouden'; t += 0.05) {
      // Đức rent weg (4 m/s), de agent loopt 5 m/s
      const d = duc(p, { daad: true, rennen: true });
      ev.push(...stapAgent(a, street, d, om(), 0.05));
      if (a.stand === 'achtervolging') {
        const f = street.frameAt(street.project(p.x, p.z).s);
        p.x += f.tx * 4 * 0.05;
        p.z += f.tz * 4 * 0.05;
      }
    }
    expect(ev).toContain('aangehouden');
    expect(TE_VOET).toBeGreaterThan(4);
  });
  it('wie ver genoeg weg is, raakt hem kwijt: hij geeft op en loopt terug naar zijn post', () => {
    const a = kruispunt();
    const start = { x: a.x, z: a.z };
    const p = voor(a, 6);
    const ev: string[] = [];
    for (let t = 0; t < OPGEEF_NA + 120 && !(ev.includes('opgegeven') && a.stand === 'rustig'); t += 0.05) {
      ev.push(...stapAgent(a, street, duc(p, { daad: true }, true), om(), 0.05));
      // Zodra hij fluit, is Đức met de scooter al aan het eind van de straat (uit zicht)
      if (a.stand !== 'rustig' && a.stand !== 'argwanend') [p.x, p.z] = street.pointAt(4, -1);
    }
    expect(ev).toContain('opgegeven');
    expect(ev).not.toContain('aangehouden');
    expect(a.stand).toBe('rustig');
    expect(Math.hypot(a.x - start.x, a.z - start.z)).toBeLessThan(0.2);
  });
  it('op de dienstscooter haalt hij een trage scooter in', () => {
    const a = kruispunt();
    const p = voor(a, 6);
    const ev: string[] = [];
    let s = street.project(p.x, p.z).s;
    for (let t = 0; t < 30 && a.stand !== 'aangehouden'; t += 0.05) {
      ev.push(...stapAgent(a, street, duc(p, { daad: true }, true), om(), 0.05));
      if (a.stand === 'achtervolging') {
        s = Math.max(2, s - 6 * 0.05); // 6 m/s: vast in het verkeer
        [p.x, p.z] = street.pointAt(s, -1);
      }
    }
    expect(a.opScooter).toBe(true);
    expect(ev).toContain('aangehouden');
  });
  it('wie het fluitje hoort, doet mee; na de aanhouding gaat hij terug', () => {
    const a = kruispunt();
    hoortFluit(a);
    expect(a.stand).toBe('achtervolging');
    laatGaan(a);
    expect(a.stand).toBe('opgegeven');
  });
});

describe('geheugen', () => {
  it('herkend drie speldagen lang op die plek, niet elders', () => {
    const g = nieuwGeheugen();
    onthoud(g, 'hangBac', 4);
    expect([3, 4, 5, 6, 7].map((d) => herkend(g, 'hangBac', d))).toEqual([true, true, true, true, false]);
    expect(herkend(g, 'meer', 4)).toBe(false);
  });
  it('aanhoudingen per speldag', () => {
    const g = nieuwGeheugen();
    expect(telAanhouding(g, 2)).toBe(1);
    expect(telAanhouding(g, 2)).toBe(2);
    expect(telAanhouding(g, 3)).toBe(1);
  });
  it('leest een save terug, en negeert rommel', () => {
    const g = nieuwGeheugen();
    onthoud(g, 'meer', 5);
    telAanhouding(g, 5);
    expect(leesGeheugen(JSON.parse(JSON.stringify(g)))).toEqual(g);
    expect(leesGeheugen('x')).toEqual(nieuwGeheugen());
    expect(leesGeheugen({ herkendTot: { meer: 'a' } })).toEqual(nieuwGeheugen());
  });
});

describe('tekenen en horen (16.2)', () => {
  it('de kegel kleurt mee met de stand', () => {
    const a = kruispunt();
    expect(kegelStand(a)).toBe('rustig');
    a.stand = 'argwanend';
    expect(kegelStand(a)).toBe('argwanend');
    for (const s of ['fluit', 'achtervolging', 'aangehouden'] as const) {
      a.stand = s;
      expect(kegelStand(a)).toBe('gezien');
    }
    a.stand = 'opgegeven';
    expect(kegelStand(a)).toBe('rustig');
  });
  it('het fluitje: het signaal bij het fluiten, een stoot bij het terugzien', () => {
    const a = kruispunt();
    a.stand = 'fluit';
    expect(fluitMoment({ stand: 'argwanend', zietNiet: 0 }, a)).toBe('signaal');
    expect(fluitMoment({ stand: 'fluit', zietNiet: 0 }, a)).toBeNull();
    a.stand = 'achtervolging';
    a.zietNiet = 0;
    expect(fluitMoment({ stand: 'achtervolging', zietNiet: OPNIEUW_GEZIEN_S + 0.1 }, a)).toBe('stoot');
    expect(fluitMoment({ stand: 'achtervolging', zietNiet: 0.5 }, a)).toBeNull();
  });
  it('het fluitje wordt zachter met de afstand', () => {
    expect(fluitSterkte(3)).toBe(1);
    expect(fluitSterkte(30)).toBeGreaterThan(0);
    expect(fluitSterkte(30)).toBeLessThan(1);
    expect(fluitSterkte(80)).toBe(0);
  });
});
