/**
 * Eenvoudige botsingen zonder fysica-bibliotheek (4.1). Alles is een cirkel (speler, scooter,
 * voetganger) tegen:
 *  - de begaanbare ruimte: rijweg + stoepen tot aan de gevels, plus de aanzet van zijstraten;
 *  - vaste obstakels als gedraaide dozen (geparkeerde scooters, kraampjes, palen, vitrines);
 *  - "trage zones" (krukjes) die alleen afremmen.
 * Pure functies; in Node te testen.
 */
import { HANH_VOOR_GEVEL } from '../npc/personen';
import type { Layout } from './generate';
import type { Street } from './street';
import { curbFrame, STOEP, SCOOTER_HALF } from './sidewalk';
import { parcelFrame } from './facades';
import { meerBotsers, opBrugOfEiland, uitHetWater } from './meer';
import { inSteeg, klemInSteeg, ngoBotsers } from './ngo';

export type Obb = { x: number; z: number; hx: number; hz: number; yaw: number };
export type Circle = { x: number; z: number; r: number };
/** Een zijstraatopening zoals ze in beeld staat: van gevel tot gevel (langs s), aan één kant. */
export type Opening = { side: 1 | -1; s: number; s0: number; s1: number; diepte?: number };

/**
 * De werkelijke openingen tussen de panden bij elke zijstraat. De gevelgenerator laat soms meer
 * ruimte vrij dan de breedte van de zijstraat; de botsing volgt wat je ziet, niet de OSM-breedte.
 */
export function zijOpeningen(layout: Pick<Layout, 'street' | 'parcels' | 'keys'>): Opening[] {
  const { street, parcels, keys } = layout;
  const panden = [
    ...parcels.map((p) => ({ side: p.side, s0: p.s0, s1: p.s0 + p.width })),
    ...keys.filter((k) => k.straat === street.def.id).map((k) => ({ side: k.side, s0: k.s0, s1: k.s0 + k.width })),
  ];
  return street.def.gaps.map((g) => {
    const a = g.s - g.width / 2, b = g.s + g.width / 2;
    let s0 = -Infinity, s1 = Infinity;
    for (const p of panden) {
      if (p.side !== g.side) continue;
      if (p.s1 <= g.s) s0 = Math.max(s0, p.s1);
      if (p.s0 >= g.s) s1 = Math.min(s1, p.s0);
    }
    // Aan de uiteinden van de straat (geen buurpand) blijft de OSM-breedte gelden
    return { side: g.side, s: g.s, s0: Math.min(a, Number.isFinite(s0) ? s0 : a), s1: Math.max(b, Number.isFinite(s1) ? s1 : b), diepte: g.diepte };
  });
}

/** Hoe ver je een zijstraat in kunt (m vanaf de gevellijn). */
export const ZIJSTRAAT_DIEPTE = 24;
/** Hoe ver je voorbij de uiteinden van de straat kunt. */
export const EIND_MARGE = 8;

const CEL = 4;

export class Colliders {
  readonly boxes: Obb[];
  readonly slow: Circle[];
  private readonly grid = new Map<string, number[]>();

  constructor(
    readonly street: Street,
    boxes: Obb[],
    slow: Circle[],
    /** Zijstraatopeningen; standaard de breedte uit de straatdefinitie. */
    readonly openingen: Opening[] = street.def.gaps.map((g) => ({ side: g.side, s: g.s, s0: g.s - g.width / 2, s1: g.s + g.width / 2, diepte: g.diepte })),
  ) {
    this.boxes = boxes;
    this.slow = slow;
    boxes.forEach((b, i) => {
      const r = Math.hypot(b.hx, b.hz);
      for (let cx = Math.floor((b.x - r) / CEL); cx <= Math.floor((b.x + r) / CEL); cx++) {
        for (let cz = Math.floor((b.z - r) / CEL); cz <= Math.floor((b.z + r) / CEL); cz++) {
          const k = `${cx},${cz}`;
          let list = this.grid.get(k);
          if (!list) this.grid.set(k, (list = []));
          list.push(i);
        }
      }
    });
  }

  private near(x: number, z: number, r: number): Set<number> {
    const out = new Set<number>();
    for (let cx = Math.floor((x - r) / CEL); cx <= Math.floor((x + r) / CEL); cx++) {
      for (let cz = Math.floor((z - r) / CEL); cz <= Math.floor((z + r) / CEL); cz++) {
        this.grid.get(`${cx},${cz}`)?.forEach((i) => out.add(i));
      }
    }
    return out;
  }

  /** Is (x, z) binnen een trage zone (krukjes)? */
  inSlowZone(x: number, z: number): boolean {
    return this.slow.some((c) => Math.abs(c.x - x) < c.r && Math.abs(c.z - z) < c.r && Math.hypot(c.x - x, c.z - z) < c.r);
  }

  /** Staat (x, z) in een achtersteeg (ngõ)? */
  inNgo(x: number, z: number): boolean {
    const stegen = this.street.def.stegen;
    if (!stegen?.length) return false;
    const { s, d } = this.street.project(x, z, true);
    return stegen.some((n) => inSteeg(this.street, n, s, d));
  }

  /** Staat (x, z) op de stoep (niet op de rijweg)? */
  onSidewalk(x: number, z: number): boolean {
    const { s, d } = this.street.project(x, z, true);
    return s >= 0 && s <= this.street.length && Math.abs(d) > this.street.halfRoad;
  }

  /**
   * Duwt een cirkel naar een geldige plek. Geeft de nieuwe positie en de normaal van de
   * zwaarste botsing (of null als er niets geraakt werd).
   */
  resolve(x: number, z: number, r: number, extra: readonly Obb[] = []): { x: number; z: number; hit: null | { nx: number; nz: number; depth: number } } {
    let hit: null | { nx: number; nz: number; depth: number } = null;
    const note = (nx: number, nz: number, depth: number) => {
      if (depth > 1e-4 && (!hit || depth > hit.depth)) hit = { nx, nz, depth };
    };
    // Twee rondes, zodat een duw uit een obstakel niet in een gevel eindigt.
    for (let iter = 0; iter < 2; iter++) {
      const list = [...this.near(x, z, r + 1)].map((i) => this.boxes[i]).concat(extra);
      for (const b of list) {
        const p = pushOutObb(x, z, r, b);
        if (p) {
          x += p.nx * p.depth;
          z += p.nz * p.depth;
          note(p.nx, p.nz, p.depth);
        }
      }
      const w = this.clampToWalkable(x, z, r);
      if (w.moved) {
        const dx = w.x - x, dz = w.z - z;
        const depth = Math.hypot(dx, dz);
        note(dx / depth, dz / depth, depth);
        x = w.x;
        z = w.z;
      }
    }
    return { x, z, hit };
  }

  /**
   * Dichtstbijzijnde punt binnen rijweg + stoepen of in de aanzet van een zijstraat. Aan het meer
   * reikt de begaanbare strook aan kant −1 tot in het park; het water duwt je terug op de oever.
   */
  clampToWalkable(x: number, z: number, r: number): { x: number; z: number; moved: boolean } {
    const w = this.clampStrook(x, z, r);
    const meer = this.street.def.meer;
    if (!meer) return w;
    const droog = uitHetWater(meer, w.x, w.z, r);
    const oever = droog ? { x: droog[0], z: droog[1], moved: true } : w;
    if (!oever.moved) return oever;
    // Op de brug of het eiland? Anders het dichtstbijzijnde van oever, brug en eiland
    const v = opBrugOfEiland(meer, x, z, r);
    if (v && v.afstand < 1e-6) return { x, z, moved: false };
    if (v && v.afstand < Math.hypot(oever.x - x, oever.z - z)) return { x: v.x, z: v.z, moved: true };
    return oever;
  }

  private clampStrook(x: number, z: number, r: number): { x: number; z: number; moved: boolean } {
    const st = this.street;
    const { s, d } = st.project(x, z, true);
    const maxD = st.frontage - r;
    const minD = st.def.meer ? -(st.frontage + st.def.meer.oever - r) : -maxD;
    const { sMin, sMax } = straatEinden(st, this.openingen);
    if (d >= minD && d <= maxD && s >= sMin && s <= sMax) return { x, z, moved: false };
    // In een zijstraat?
    for (const g of this.openingen) {
      const a = g.s0 + r, b = g.s1 - r;
      if (b <= a) continue;
      const dd = d * g.side;
      if (s >= a && s <= b && dd >= 0 && dd <= st.frontage + (g.diepte ?? ZIJSTRAAT_DIEPTE) - (g.diepte ? r : 0)) {
        return { x, z, moved: false };
      }
    }
    // In een achtersteeg (ngõ)?
    for (const n of st.def.stegen ?? []) if (inSteeg(st, n, s, d, r)) return { x, z, moved: false };
    // Kandidaten: de hoofdstrook en elke zijstraat; neem de dichtstbijzijnde.
    const cands: [number, number][] = [[Math.max(sMin, Math.min(sMax, s)), Math.max(minD, Math.min(maxD, d))]];
    for (const g of this.openingen) {
      const a = g.s0 + r, b = g.s1 - r;
      if (b <= a) continue;
      const cs = Math.max(a, Math.min(b, s));
      const cd = g.side * Math.max(0, Math.min(st.frontage + (g.diepte ?? ZIJSTRAAT_DIEPTE) - (g.diepte ? r : 0), d * g.side));
      cands.push([cs, cd]);
    }
    for (const n of st.def.stegen ?? []) cands.push(klemInSteeg(st, n, s, d, r));
    let best = cands[0], bestDist = Infinity;
    for (const c of cands) {
      const dist = Math.hypot(c[0] - s, c[1] - d);
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    }
    const [px, pz] = pointExtended(st, best[0], best[1]);
    return { x: px, z: pz, moved: true };
  }
}

/**
 * Waar de straat ophoudt. Eindigt ze op een kruispunt (zijstraten aan het uiteinde), dan staat
 * daar een rij panden (eindpanden.ts) en is de grens de overkant van dat kruispunt; anders een
 * korte marge voorbij het uiteinde.
 */
export function straatEinden(st: Street, openingen: readonly Opening[]): { sMin: number; sMax: number; west: boolean; oost: boolean } {
  const west = openingen.filter((o) => o.s <= 0.5);
  const oost = openingen.filter((o) => o.s >= st.length - 0.5);
  // De trein rijdt door, en de weg langs het meer loopt verder rond het water: daar blijft het open
  const dicht = st.def.soort !== 'spoor' && st.def.soort !== 'meer';
  return {
    sMin: dicht && west.length ? Math.min(...west.map((o) => o.s0)) : -EIND_MARGE,
    sMax: dicht && oost.length ? Math.max(...oost.map((o) => o.s1)) : st.length + EIND_MARGE,
    west: dicht && west.length > 0,
    oost: dicht && oost.length > 0,
  };
}

export function pointExtended(st: Street, s: number, d: number): [number, number] {
  const cs = Math.max(0, Math.min(st.length, s));
  const f = st.frameAt(cs);
  const extra = s - cs;
  return [f.x + f.tx * extra + f.nx * d, f.z + f.tz * extra + f.nz * d];
}

/** Duw een cirkel uit een gedraaide doos. */
export function pushOutObb(x: number, z: number, r: number, b: Obb): null | { nx: number; nz: number; depth: number } {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  // Naar lokale assen van de doos (inverse van LocalFrame.world)
  const dx = x - b.x, dz = z - b.z;
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  const qx = Math.max(-b.hx, Math.min(b.hx, lx));
  const qz = Math.max(-b.hz, Math.min(b.hz, lz));
  let nlx = lx - qx, nlz = lz - qz;
  let dist = Math.hypot(nlx, nlz);
  let depth: number;
  if (dist > 1e-6) {
    if (dist >= r) return null;
    depth = r - dist;
    nlx /= dist;
    nlz /= dist;
  } else {
    // Middelpunt binnen de doos: langs de kortste as naar buiten
    const ex = b.hx - Math.abs(lx), ez = b.hz - Math.abs(lz);
    if (ex < ez) {
      nlx = Math.sign(lx) || 1; nlz = 0; depth = ex + r;
    } else {
      nlx = 0; nlz = Math.sign(lz) || 1; depth = ez + r;
    }
    dist = 0;
  }
  // Terug naar wereld
  return { nx: nlx * c + nlz * s, nz: -nlx * s + nlz * c, depth };
}

/** Bouw alle botsers uit de gegenereerde straat. */
export function buildColliders(layout: Layout): Colliders {
  const { street, sidewalk, keys } = layout;
  const boxes: Obb[] = [];
  const slow: Circle[] = [];
  for (const it of sidewalk.items) {
    const f = curbFrame(street, it.side, it.s, it.d);
    if (it.type === 'scooters') {
      for (let i = 0; i < it.n; i++) {
        const lx = (i - (it.n - 1) / 2) * STOEP.scooterAfstand;
        const [x, , z] = f.world(lx, 0, 0);
        boxes.push({ x, z, hx: SCOOTER_HALF.breedte, hz: SCOOTER_HALF.lengte, yaw: f.yaw + it.jitter[i] });
      }
    } else if (it.type === 'kraam') {
      boxes.push({ x: f.x, z: f.z, hx: 0.75, hz: 0.4, yaw: f.yaw });
    } else if (it.type === 'potten') {
      boxes.push({ x: f.x, z: f.z, hx: 0.2 + it.n * 0.22, hz: 0.2, yaw: f.yaw });
    } else if (it.type === 'krukjes') {
      slow.push({ x: f.x, z: f.z, r: 1.0 });
    }
  }
  for (const p of sidewalk.poles) {
    const [x, z] = street.pointAt(p.s, p.side * (street.halfRoad + 0.35));
    boxes.push({ x, z, hx: 0.12, hz: 0.12, yaw: 0 });
  }
  // Vitrines van de zilverwinkel steken uit op de stoep
  for (const k of keys) {
    if (k.id !== 'zilverwinkel') continue;
    const f = parcelFrame(street, k);
    for (const side of [-1, 1]) {
      const [x, , z] = f.world(side * (k.width / 2 - 1.1), 0, 0.55);
      boxes.push({ x, z, hx: 0.75, hz: 0.35, yaw: f.yaw });
    }
    // Bà Hạnh staat vóór de winkel (npc/personen.ts): niet door haar heen lopen
    const [hx, , hz] = f.world(0, 0, HANH_VOOR_GEVEL);
    boxes.push({ x: hx, z: hz, hx: 0.25, hz: 0.25, yaw: f.yaw });
  }
  // Aan het meer: stammen, lantaarns, banken en de bouwwerken van Ngọc Sơn
  if (layout.meer && street.def.meer) boxes.push(...meerBotsers(street.def.meer, layout.meer));
  // De aankleding van de achtersteeg (17.1)
  for (const ind of layout.ngo ?? []) {
    const b = ngoBotsers(street, ind);
    boxes.push(...b.boxes);
    slow.push(...b.slow);
  }
  return new Colliders(street, boxes, slow, zijOpeningen(layout));
}
