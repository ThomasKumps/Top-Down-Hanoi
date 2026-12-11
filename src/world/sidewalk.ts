/**
 * Stoep en wat boven de straat hangt (3.1): geparkeerde scooters, plastic krukjes, kraampjes,
 * palen met draadkluwens, en – afhankelijk van het jubileumniveau – lampionsnoeren.
 * Pure functies: dezelfde seed geeft exact dezelfde stoep.
 */
import { createRng, type Rng } from '../core/rng';
import { STAD, PALETTE } from '../core/palette';
import type { WorldSettings } from '../core/settings';
import { LocalFrame, box, push, rod, yawQuat, type PartSet } from './parts';
import type { Street, Side } from './street';
import type { Parcel } from './facades';
import type { KeyBuilding } from './keyBuildings';
import { SPOORWIJDTE } from './spoorsteeg';

/** Voorstel. */
export const STOEP = {
  scooterAfstand: 0.78,
  scooterMin: 2,
  scooterMax: 8,
  kansScooters: 0.55,
  kansKrukjes: 0.2,
  kansKraam: 0.12,
  /** Afstand tussen palen voor de bovenleidingen. */
  paalMin: 16,
  paalMax: 26,
  paalHoogte: 7.2,
} as const;

export type Item =
  | { type: 'scooters'; side: Side; s: number; n: number; flips: number[]; jitter: number[]; colors: string[]; d: number }
  | { type: 'krukjes'; side: Side; s: number; n: number; colors: string[]; d: number; tafel: boolean }
  | { type: 'kraam'; side: Side; s: number; parasol: string; waar: string[]; d: number }
  // Spoorsteegje: krukjes en waslijnen op en boven de rails (verplaatsbaar voor de trein), potplanten
  | { type: 'spoorkrukjes'; side: Side; s: number; n: number; colors: string[]; d: number; tafel: boolean; naar: Side; off: number }
  | { type: 'waslijn'; side: Side; s: number; d: number; kleren: string[]; hoogte: number; scheef: number }
  | { type: 'potten'; side: Side; s: number; d: number; n: number };

export type Pole = { side: Side; s: number; draden: number; sag: number[]; jitter: number[] };

export type Sidewalk = { items: Item[]; poles: Pole[]; lampionRol: number[] };

function blocked(street: Street, keys: readonly KeyBuilding[], side: Side, s0: number, s1: number) {
  if (!street.isFree(side, s0, s1, 0.8)) return true;
  return keys.some((k) => k.vrijeStoep && k.side === side && s1 > k.s0 - 0.5 && s0 < k.s0 + k.width + 0.5);
}

function parcelAt(parcels: readonly Parcel[], side: Side, s: number) {
  return parcels.find((p) => p.side === side && s >= p.s0 && s < p.s0 + p.width);
}

/** Voorstel voor het spoorsteegje: afstanden tussen krukjesgroepen en waslijnen (m). */
export const STEEG = { krukjesMin: 9, krukjesMax: 18, wasMin: 4, wasMax: 9, kansPotten: 0.35 } as const;

/** Het spoorsteegje: geen geparkeerde scooters of kraampjes, wel het leven op de rails. */
function generateAlley(street: Street, seed: number, keys: readonly KeyBuilding[]): Sidewalk {
  const items: Item[] = [];
  const rng = createRng(seed).fork(`steeg:${street.def.id}`);
  const hr = street.halfRoad;
  const sw = street.def.sidewalkWidth;
  for (let s = rng.range(4, 9); s < street.length - 4; s += rng.range(STEEG.krukjesMin, STEEG.krukjesMax)) {
    const n = rng.int(4, 6);
    const off = rng.range(-0.25, 0.25);
    items.push({ type: 'spoorkrukjes', side: 1, s, n, colors: pickN(rng, STAD.kruk, n), d: -hr + off, tafel: rng.chance(0.6), naar: rng.chance(0.5) ? 1 : -1, off });
  }
  for (let s = rng.range(2, 5); s < street.length - 3; s += rng.range(STEEG.wasMin, STEEG.wasMax)) {
    const k = rng.int(3, 6);
    const item: Item = { type: 'waslijn', side: 1, s, d: 0, kleren: pickN(rng, STAD.was, k), hoogte: rng.range(2.5, 3.0), scheef: rng.range(-1.2, 1.2) };
    if (street.isFree(1, s - 1, s + 1) && street.isFree(-1, s - 1, s + 1)) items.push(item);
  }
  for (const side of [1, -1] as const) {
    for (let s = rng.range(1, 3); s < street.length - 2; s += rng.range(2.5, 5)) {
      const n = rng.int(1, 3);
      const d = rng.range(sw - 0.45, sw - 0.3);
      if (rng.chance(STEEG.kansPotten) && !blocked(street, keys, side, s - 0.5, s + 0.5)) items.push({ type: 'potten', side, s, d, n });
    }
  }
  // De bia hơi van het familiehuis zet haar krukjes op de rails, recht voor de deur (3.1)
  for (const k of keys) {
    if (k.id !== 'familiehuis') continue;
    const s = k.s0 + k.width / 2;
    const n = 6;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.type === 'spoorkrukjes' && Math.abs(it.s - s) < 4) items.splice(i, 1);
    }
    items.push({ type: 'spoorkrukjes', side: 1, s, n, colors: Array.from({ length: n }, (_, i) => STAD.kruk[i % 2]), d: -street.halfRoad, tafel: true, naar: k.side, off: 0 });
  }
  const lrng = createRng(seed).fork(`lampions:${street.def.id}`);
  return { items, poles: [], lampionRol: Array.from({ length: 64 }, () => lrng.next()) };
}

export function generateSidewalk(
  street: Street,
  seed: number,
  parcels: readonly Parcel[],
  keys: readonly KeyBuilding[] = [],
): Sidewalk {
  if (street.def.soort === 'spoor') return generateAlley(street, seed, keys);
  const items: Item[] = [];
  const sw = street.def.sidewalkWidth;
  for (const side of [1, -1] as const) {
    const rng = createRng(seed).fork(`stoep:${street.def.id}:${side}`);
    let s = 1;
    while (s < street.length - 1) {
      const roll = rng.next();
      const parcel = parcelAt(parcels, side, s + 0.9);
      const eetstal = parcel?.ground === 'eetstal';
      let len: number;
      let item: Item | null = null;
      if (eetstal || roll < STOEP.kansKrukjes) {
        const n = rng.int(4, 7);
        len = 2.2;
        item = { type: 'krukjes', side, s: s + len / 2, n, colors: pickN(rng, STAD.kruk, n), d: rng.range(0.9, sw - 0.9), tafel: rng.chance(0.75) };
      } else if (roll < STOEP.kansKrukjes + STOEP.kansScooters) {
        const n = rng.int(STOEP.scooterMin, STOEP.scooterMax);
        len = n * STOEP.scooterAfstand + 0.3;
        item = {
          type: 'scooters',
          side,
          s: s + len / 2,
          n,
          flips: Array.from({ length: n }, () => (rng.chance(0.7) ? 1 : -1)),
          jitter: Array.from({ length: n }, () => rng.range(-0.25, 0.25)),
          colors: pickN(rng, STAD.scooter, n),
          d: rng.range(1.05, 1.25),
        };
      } else if (roll < STOEP.kansKrukjes + STOEP.kansScooters + STOEP.kansKraam) {
        len = 2.4;
        item = { type: 'kraam', side, s: s + len / 2, parasol: rng.pick(STAD.parasol), waar: pickN(rng, STAD.koopwaar, 4), d: rng.range(0.9, 1.3) };
      } else {
        len = rng.range(0.8, 2.5);
      }
      if (item && !blocked(street, keys, side, s, s + len)) items.push(item);
      s += len + rng.range(0.1, 0.6);
    }
  }

  const prng = createRng(seed).fork(`palen:${street.def.id}`);
  const poles: Pole[] = [];
  let s = prng.range(3, 8);
  let side: Side = 1;
  while (s < street.length - 3) {
    if (street.isFree(side, s - 0.5, s + 0.5, 0.5)) {
      const draden = prng.int(3, 7);
      poles.push({
        side,
        s,
        draden,
        sag: Array.from({ length: draden }, () => prng.range(0.4, 1.4)),
        jitter: Array.from({ length: draden }, () => prng.range(-0.35, 0.35)),
      });
    }
    s += prng.range(STOEP.paalMin, STOEP.paalMax);
    side = prng.chance(0.65) ? (-side as Side) : side;
  }
  const lrng = createRng(seed).fork(`lampions:${street.def.id}`);
  const lampionRol = Array.from({ length: 64 }, () => lrng.next());
  return { items, poles, lampionRol };
}

function pickN<T>(rng: Rng, from: readonly T[], n: number): T[] {
  return Array.from({ length: n }, () => rng.pick(from));
}

/** Frame op de stoep: oorsprong op afstand d van de stoeprand, lokale +z naar de straat. */
export function curbFrame(street: Street, side: Side, s: number, d: number) {
  const f = street.frameAt(s);
  const off = side * (street.halfRoad + d);
  return new LocalFrame(f.x + f.nx * off, f.z + f.nz * off, Math.atan2(-side * f.nx, -side * f.nz));
}

export const SCOOTER_HALF = { breedte: 0.22, lengte: 0.8 } as const;

function scooter(set: PartSet, f: LocalFrame, lx: number, flip: number, yaw: number, color: string) {
  // Lokale z loopt dwars op de stoep; de scooter staat haaks op de straat.
  const [wx, , wz] = f.world(lx, 0, 0);
  const sub = new LocalFrame(wx, wz, f.yaw + yaw + (flip > 0 ? 0 : Math.PI));
  box(set, 'scooterLijf', sub, [0, 0.42, 0], [0.34, 0.42, 1.5], color);
  box(set, 'scooterFront', sub, [0, 0.72, 0.6], [0.4, 0.75, 0.14], color);
  box(set, 'zadel', sub, [0, 0.7, -0.25], [0.3, 0.12, 0.65], STAD.zadel);
  for (const lz of [-0.55, 0.62]) {
    push(set, 'wiel', { p: sub.world(0, 0.24, lz), q: rotZ90(sub.yaw), s: [0.46, 0.1, 0.46], c: STAD.wiel });
  }
}

/** Cilinder liggend dwars op een richting met yaw (as langs lokale x). */
function rotZ90(yaw: number): [number, number, number, number] {
  const a = yawQuat(yaw);
  const b: [number, number, number, number] = [0, 0, Math.SQRT1_2, Math.SQRT1_2];
  // a * b
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

export function sidewalkParts(street: Street, sw: Sidewalk, s: WorldSettings): PartSet {
  const set: PartSet = {};
  for (const it of sw.items) {
    if (it.type === 'scooters') {
      const f = curbFrame(street, it.side, it.s, it.d);
      for (let i = 0; i < it.n; i++) {
        const lx = (i - (it.n - 1) / 2) * STOEP.scooterAfstand;
        scooter(set, f, lx, it.flips[i], it.jitter[i], it.colors[i]);
      }
    } else if (it.type === 'spoorkrukjes' || it.type === 'waslijn') {
      // Verplaatsbaar voor de trein: getekend door AlleyProps.tsx
      continue;
    } else if (it.type === 'potten') {
      const f = curbFrame(street, it.side, it.s, it.d);
      for (let i = 0; i < it.n; i++) {
        const lx = (i - (it.n - 1) / 2) * 0.45;
        push(set, 'pot', { p: f.world(lx, 0.2, 0), q: [0, 0, 0, 1], s: [0.32, 0.4, 0.32], c: STAD.pot });
        push(set, 'plant', { p: f.world(lx, 0.6, 0), q: [0, 0, 0, 1], s: [0.5, 0.5, 0.5], c: STAD.plant });
      }
    } else if (it.type === 'krukjes') {
      const f = curbFrame(street, it.side, it.s, it.d);
      if (it.tafel) box(set, 'tafeltje', f, [0, 0.25, 0], [0.7, 0.06, 0.45], STAD.tafeltje);
      for (let i = 0; i < it.n; i++) {
        const a = (i / it.n) * Math.PI * 2;
        const [x, y, z] = f.world(Math.cos(a) * 0.62, 0.15, Math.sin(a) * 0.48);
        push(set, 'kruk', { p: [x, y, z], q: [0, 0, 0, 1], s: [0.3, 0.3, 0.3], c: it.colors[i] });
      }
    } else if (it.type === 'kraam') {
      const f = curbFrame(street, it.side, it.s, it.d);
      box(set, 'kraamTafel', f, [0, 0.45, 0], [1.5, 0.9, 0.8], STAD.kraamTafel);
      it.waar.forEach((c, i) => box(set, 'koopwaar', f, [-0.55 + i * 0.37, 0.97, 0], [0.3, 0.14, 0.6], c));
      const top = f.world(0, 2.1, 0);
      rod(set, 'paal', f.world(0, 0, 0), top, 0.05, STAD.paal);
      push(set, 'parasol', { p: top, q: [0, 0, 0, 1], s: [2.2, 0.1, 2.2], c: it.parasol });
    }
  }

  if (street.def.soort === 'spoor') railParts(set, street);

  // Palen, lampen en draadkluwens
  const tops = sw.poles.map((p) => {
    const [x, z] = street.pointAt(p.s, p.side * (street.halfRoad + 0.35));
    return [x, STOEP.paalHoogte, z] as [number, number, number];
  });
  sw.poles.forEach((p, i) => {
    const top = tops[i];
    rod(set, 'paal', [top[0], 0, top[2]], top, 0.2, STAD.paal);
    push(set, 'draad', { p: [top[0], top[1] - 0.6, top[2]], q: [0, 0, 0, 1], s: [0.8, 0.55, 0.8], c: STAD.draad });
    const [lx, lz] = street.pointAt(p.s, p.side * (street.halfRoad - 0.6));
    push(set, 'lamp', { p: [lx, top[1] - 1.2, lz], q: [0, 0, 0, 1], s: [0.35, 0.25, 0.35], c: STAD.lamp });
    rod(set, 'paal', [top[0], top[1] - 1.1, top[2]], [lx, top[1] - 1.15, lz], 0.06, STAD.paal);
    const next = tops[i + 1];
    if (!next) return;
    for (let k = 0; k < p.draden; k++) {
      const a: [number, number, number] = [top[0], top[1] - 0.3 - k * 0.12, top[2] + p.jitter[k] * 0.3];
      const b: [number, number, number] = [next[0], next[1] - 0.3 - k * 0.1, next[2] - p.jitter[k] * 0.3];
      sagWire(set, a, b, p.sag[k], 3);
    }
    // Enkele draden naar de gevel aan dezelfde kant (aan het meer staat er aan kant −1 geen)
    if (p.side === -1 && street.def.meer) return;
    const [gx, gz] = street.pointAt(p.s + 3, p.side * street.frontage);
    sagWire(set, [top[0], top[1] - 0.5, top[2]], [gx, 5.8, gz], 0.3, 2);
  });

  // Jubileum: lampionsnoeren dwars over de straat vanaf niveau 4 (september, 6.1)
  if (s.jubileum >= 4 && !street.def.meer) {
    const step = s.jubileum === 4 ? 26 : 15;
    let k = 0;
    for (let ss = 12; ss < street.length - 10; ss += step) {
      if (!street.isFree(1, ss - 1, ss + 1) || !street.isFree(-1, ss - 1, ss + 1)) continue;
      const [ax, az] = street.pointAt(ss, street.frontage);
      const [bx, bz] = street.pointAt(ss + 2, -street.frontage);
      const sag = 0.8 + sw.lampionRol[k % sw.lampionRol.length] * 0.6;
      const pts = sagPoints([ax, 6.2, az], [bx, 6.2, bz], sag, 10);
      for (let i = 0; i < pts.length - 1; i++) rod(set, 'draad', pts[i], pts[i + 1], 0.03, STAD.draad);
      pts.slice(1, -1).forEach((pt, i) =>
        push(set, 'lampion', {
          p: [pt[0], pt[1] - 0.3, pt[2]],
          q: [0, 0, 0, 1],
          s: [0.38, 0.48, 0.38],
          c: (i + k) % 2 === 0 ? PALETTE.jubileum.hoofd : PALETTE.jubileum.accent,
        }),
      );
      k++;
    }
  }
  return set;
}

/** Rails en bielzen van het meterspoor, langs de hele lijn en een stukje voorbij de uiteinden. */
function railParts(set: PartSet, street: Street) {
  const half = SPOORWIJDTE / 2 + 0.035;
  for (let s = -4; s < street.length + 4; s += 0.65) {
    const sc = Math.max(0, Math.min(street.length, s));
    const fr = street.frameAt(sc);
    const g = new LocalFrame(fr.x + fr.tx * (s - sc), fr.z + fr.tz * (s - sc), Math.atan2(fr.tx, fr.tz));
    box(set, 'biels', g, [0, 0.06, 0], [1.9, 0.1, 0.22], STAD.biels);
  }
  const stuk = 2;
  for (let s = -4; s < street.length + 4; s += stuk) {
    const sc = Math.max(0, Math.min(street.length, s + stuk / 2));
    const fr = street.frameAt(sc);
    const t = s + stuk / 2 - sc;
    const g = new LocalFrame(fr.x + fr.tx * t, fr.z + fr.tz * t, Math.atan2(fr.tx, fr.tz));
    for (const lx of [-half, half]) box(set, 'rail', g, [lx, 0.17, 0], [0.07, 0.12, stuk + 0.02], STAD.rail);
  }
}

export function sagPoints(a: [number, number, number], b: [number, number, number], sag: number, n: number) {
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]);
  }
  return pts;
}

function sagWire(set: PartSet, a: [number, number, number], b: [number, number, number], sag: number, n: number) {
  const pts = sagPoints(a, b, sag, n);
  for (let i = 0; i < pts.length - 1; i++) rod(set, 'draad', pts[i], pts[i + 1], 0.035, STAD.draad);
}
