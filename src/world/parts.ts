/**
 * Onderdelen die met InstancedMesh getekend worden. Generatoren leveren pure data
 * (geen three.js), zodat ze in Node getest kunnen worden.
 */
export type Quat = [number, number, number, number];

export type Inst = {
  /** Midden van het onderdeel in wereldcoördinaten. */
  p: [number, number, number];
  q: Quat;
  /** Afmetingen (box: breedte, hoogte, diepte; cilinder: diameter, hoogte, diameter). */
  s: [number, number, number];
  c: string;
};

export type Geo = 'box' | 'cyl' | 'bol';

/** Elk soort onderdeel is één InstancedMesh (één draw call). */
export const PART_STYLE = {
  gevel: { geo: 'box', cut: true, schaduw: true },
  dak: { geo: 'box', cut: true },
  opening: { geo: 'box', cut: true },
  openingLicht: { geo: 'box', cut: true, licht: 'nacht' },
  rolluik: { geo: 'box', cut: true },
  luifel: { geo: 'box', cut: true },
  raam: { geo: 'box', cut: true },
  raamLicht: { geo: 'box', cut: true, licht: 'nacht' },
  luik: { geo: 'box', cut: true },
  balkon: { geo: 'box', cut: true },
  reling: { geo: 'box', cut: true },
  airco: { geo: 'box', cut: true },
  plant: { geo: 'bol', cut: true },
  pot: { geo: 'cyl', cut: true },
  was: { geo: 'box', cut: true },
  bord: { geo: 'box', cut: true, licht: 'nacht' },
  bordBlokje: { geo: 'box', cut: true },
  tank: { geo: 'cyl', cut: true, schaduw: true },
  antenne: { geo: 'box', cut: true },
  vlag: { geo: 'box', cut: true },
  ster: { geo: 'box', cut: true },
  vlagstok: { geo: 'cyl', cut: true },
  lampion: { geo: 'bol', licht: 'nacht', cut: true },
  // Jubileumversiering (6.1)
  lampje: { geo: 'bol', licht: 'nacht', cut: true },
  vlaggetje: { geo: 'box', cut: true },
  bloem: { geo: 'bol', cut: true },
  bloembak: { geo: 'box', cut: true },
  draad: { geo: 'cyl' },
  paal: { geo: 'cyl', schaduw: true, cut: true },
  lamp: { geo: 'bol', licht: 'nacht', cut: true },
  // Een kaal peertje boven een deur (de achtersteeg, ngo.ts)
  peertje: { geo: 'bol', licht: 'nacht', cut: true },
  scooterLijf: { geo: 'box', schaduw: true },
  scooterFront: { geo: 'box' },
  zadel: { geo: 'box' },
  wiel: { geo: 'cyl' },
  kruk: { geo: 'cyl' },
  tafeltje: { geo: 'box' },
  kraamTafel: { geo: 'box', schaduw: true, cut: true },
  parasol: { geo: 'cyl', schaduw: true, cut: true },
  koopwaar: { geo: 'box' },
  biels: { geo: 'box' },
  rail: { geo: 'box' },
  // Het meer (meer.ts)
  stam: { geo: 'cyl', cut: true, schaduw: true },
  kruin: { geo: 'bol', cut: true, schaduw: true },
  bank: { geo: 'box', cut: true },
  // Đền Ngọc Sơn, de brug Thê Húc en Tháp Bút (ngocSon.ts)
  tempel: { geo: 'box', cut: true, schaduw: true },
  zuil: { geo: 'cyl', cut: true, schaduw: true },
  brug: { geo: 'box', cut: true, schaduw: true },
  vloer: { geo: 'box' },
  heuvel: { geo: 'bol', cut: true },
  toren: { geo: 'box', cut: true, schaduw: true },
} as const satisfies Record<string, { geo: Geo; cut?: boolean; schaduw?: boolean; licht?: 'nacht' }>;

export type PartKind = keyof typeof PART_STYLE;
export type PartSet = Partial<Record<PartKind, Inst[]>>;

export function yawQuat(theta: number): Quat {
  return [0, Math.sin(theta / 2), 0, Math.cos(theta / 2)];
}

/** Kwaternion die de y-as (as van een cilinder) op richting (dx, dy, dz) draait. */
export function quatFromY(dx: number, dy: number, dz: number): Quat {
  const len = Math.hypot(dx, dy, dz) || 1;
  const x = dx / len, y = dy / len, z = dz / len;
  if (y < -0.999999) return [1, 0, 0, 0];
  // as = (0,1,0) × v = (z, 0, −x); w = 1 + y
  const q: Quat = [z, 0, -x, 1 + y];
  const n = Math.hypot(...q);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
}

export function mulQuat(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

/**
 * Lokaal assenstelsel van een perceel: oorsprong midden onderaan de gevel,
 * lokale +z wijst uit de gevel naar de straat, lokale +x langs de gevel.
 */
export class LocalFrame {
  readonly q: Quat;
  private readonly cos: number;
  private readonly sin: number;
  constructor(
    readonly x: number,
    readonly z: number,
    readonly yaw: number,
  ) {
    this.q = yawQuat(yaw);
    this.cos = Math.cos(yaw);
    this.sin = Math.sin(yaw);
  }
  /** Lokaal punt naar wereld. Draaiing rond y: (lx, lz) → (lx·cos + lz·sin, −lx·sin + lz·cos). */
  world(lx: number, ly: number, lz: number): [number, number, number] {
    return [this.x + lx * this.cos + lz * this.sin, ly, this.z - lx * this.sin + lz * this.cos];
  }
}

export function push(set: PartSet, kind: PartKind, inst: Inst) {
  (set[kind] ??= []).push(inst);
}

/** Doos in lokale coördinaten van een frame. */
export function box(
  set: PartSet,
  kind: PartKind,
  f: LocalFrame,
  center: [number, number, number],
  size: [number, number, number],
  c: string,
  extraYaw = 0,
) {
  push(set, kind, {
    p: f.world(...center),
    q: extraYaw ? mulQuat(f.q, yawQuat(extraYaw)) : f.q,
    s: size,
    c,
  });
}

/** Cilinder van punt a naar punt b (wereldcoördinaten), met diameter d. */
export function rod(
  set: PartSet,
  kind: PartKind,
  a: [number, number, number],
  b: [number, number, number],
  d: number,
  c: string,
) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  push(set, kind, {
    p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    q: quatFromY(dx, dy, dz),
    s: [d, Math.hypot(dx, dy, dz), d],
    c,
  });
}

export function mergeParts(...sets: PartSet[]): PartSet {
  const out: PartSet = {};
  for (const set of sets) {
    for (const k of Object.keys(set) as PartKind[]) {
      (out[k] ??= []).push(...set[k]!);
    }
  }
  return out;
}
