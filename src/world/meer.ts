/**
 * Het meer (hoofdstuk 12, testplek ?plek=meer): water, oever en park aan kant −1 van de straat.
 * Pure functies (geen React/three): meetkunde van de oeverlijn, botsing tegen het water en de
 * indeling van het park (bomen, lantaarns, banken) uit de seed.
 *
 * Determinisme: alle trekkingen gebeuren altijd in dezelfde volgorde; afgewezen plekken trekken
 * evenveel als aanvaarde.
 */
import { createRng } from '../core/rng';
import { STAD } from '../core/palette';
import type { Meer, Ring, Street } from './street';
import { LocalFrame, box, push, rod, type PartSet } from './parts';
import { ngocSonBotsers, ngocSonParts, ngocSonVrij } from './ngocSon';
import type { Obb } from './collision';

/** Maten van de oever (m, voorstel). */
export const OEVER = {
  /** Stenen rand langs het water. */
  rand: 0.45,
  /** Wandelpad langs het water, gemeten vanaf de waterlijn. */
  pad: 4.2,
  /** Wilgen en andere bomen aan de waterkant: afstand langs de oever en vanaf het water. */
  waterBoomAfstand: [7, 12] as [number, number],
  waterBoomUit: 0.9,
  /** Lantaarns aan de landkant van het pad. */
  lampAfstand: 19,
  lampUit: 3.9,
  lampHoogte: 3.6,
  /** Stenen banken aan de landkant van het pad, met hun rug naar het park. */
  bankAfstand: 23,
  bankUit: 3.7,
  /** Bomen in het park: één poging per zoveel m², minstens zo ver uit elkaar. */
  parkM2: 90,
  parkTussen: 5,
  /** Geen parkbomen op het pad of tegen de stoep. */
  parkVrijWater: 6,
  parkVrijStoep: 2.5,
  /** Eilandbomen: één poging per zoveel m². */
  eilandM2: 55,
} as const;

// ——— meetkunde ———

/** Ligt (x, z) binnen de ring? (straaltest) */
export function inRing(x: number, z: number, ring: Ring): boolean {
  let binnen = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) binnen = !binnen;
  }
  return binnen;
}

/** Dichtstbijzijnde punt op de rand van de ring. */
export function dichtstOpRing(x: number, z: number, ring: Ring): { x: number; z: number; afstand: number } {
  let best = { x: ring[0][0], z: ring[0][1], afstand: Infinity };
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j];
    const [bx, bz] = ring[i];
    const dx = bx - ax, dz = bz - az;
    const l2 = dx * dx + dz * dz || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const px = ax + dx * t, pz = az + dz * t;
    const a = Math.hypot(x - px, z - pz);
    if (a < best.afstand) best = { x: px, z: pz, afstand: a };
  }
  return best;
}

/** +1 als de linkernormaal (dz, −dx) van elke zijde naar buiten wijst, anders −1. */
export function buitenTeken(ring: Ring): 1 | -1 {
  let opp = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) opp += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  // Positieve som: de normaal (dz, −dx) wijst naar buiten (meer.test.ts controleert dit)
  return opp > 0 ? 1 : -1;
}

function rechthoek(ring: Ring) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    z0 = Math.min(z0, z); z1 = Math.max(z1, z);
  }
  return { x0, x1, z0, z1 };
}
const rechthoeken = new WeakMap<Ring, ReturnType<typeof rechthoek>>();
function kader(ring: Ring) {
  let r = rechthoeken.get(ring);
  if (!r) rechthoeken.set(ring, (r = rechthoek(ring)));
  return r;
}

/** Staat (x, z) in het water (binnen de oever, niet op een eiland)? */
export function inWater(m: Meer, x: number, z: number): boolean {
  const k = kader(m.water);
  if (x < k.x0 || x > k.x1 || z < k.z0 || z > k.z1) return false;
  return inRing(x, z, m.water) && !m.eilanden.some((e) => inRing(x, z, e));
}

/**
 * Duwt een cirkel met straal r uit het water: tot op r van de waterlijn, aan de droge kant.
 * Geeft null als hij al droog staat.
 */
export function uitHetWater(m: Meer, x: number, z: number, r: number): [number, number] | null {
  const k = kader(m.water);
  if (x < k.x0 - r || x > k.x1 + r || z < k.z0 - r || z > k.z1 + r) return null;
  const nat = inWater(m, x, z);
  let best = dichtstOpRing(x, z, m.water);
  for (const e of m.eilanden) {
    const d = dichtstOpRing(x, z, e);
    if (d.afstand < best.afstand) best = d;
  }
  if (!nat && best.afstand >= r) return null;
  if (best.afstand < 1e-6) return null;
  // Richting naar de droge kant
  const s = nat ? 1 : -1;
  const ux = ((best.x - x) / best.afstand) * s, uz = ((best.z - z) / best.afstand) * s;
  return [best.x + ux * r, best.z + uz * r];
}

/** Ligt (x, z) binnen een gedraaide rechthoek, met marge? */
function inObb(x: number, z: number, b: Obb, marge = 0): boolean {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  const dx = x - b.x, dz = z - b.z;
  return Math.abs(dx * c - dz * s) <= b.hx + marge && Math.abs(dx * s + dz * c) <= b.hz + marge;
}

type Plek = { x: number; z: number; afstand: number };

/** Dichtstbijzijnde punt op een brug (lokaal: van a naar b, breedte min r aan elke kant). */
function opBrug(br: NonNullable<Meer['bruggen']>[number], x: number, z: number, r: number): Plek {
  const dx = br.b[0] - br.a[0], dz = br.b[1] - br.a[1];
  const l = Math.hypot(dx, dz);
  const ux = dx / l, uz = dz / l;
  const t = Math.max(0, Math.min(l, (x - br.a[0]) * ux + (z - br.a[1]) * uz));
  const h = Math.max(0, br.breedte / 2 - r);
  const s = Math.max(-h, Math.min(h, (x - br.a[0]) * -uz + (z - br.a[1]) * ux));
  const px = br.a[0] + ux * t - uz * s, pz = br.a[1] + uz * t + ux * s;
  return { x: px, z: pz, afstand: Math.hypot(x - px, z - pz) };
}

/**
 * Begaanbaar buiten de straatstrook: de bruggen en de eilanden. Geeft het dichtstbijzijnde punt
 * daarop (afstand 0 = (x, z) staat al goed), of null als het meer geen bruggen heeft.
 */
export function opBrugOfEiland(m: Meer, x: number, z: number, r: number): Plek | null {
  if (!m.bruggen.length) return null;
  let best: Plek | null = null;
  const neem = (p: Plek) => {
    if (!best || p.afstand < best.afstand) best = p;
  };
  for (const br of m.bruggen) neem(opBrug(br, x, z, r));
  for (const e of m.eilanden) {
    const d = dichtstOpRing(x, z, e);
    const binnen = inRing(x, z, e);
    if (binnen && d.afstand >= r) return { x, z, afstand: 0 };
    if (d.afstand < 1e-6) continue;
    // Naar binnen, tot r van de rand: van binnenuit weg van de rand, van buitenaf over de rand heen
    const ux = (binnen ? x - d.x : d.x - x) / d.afstand, uz = (binnen ? z - d.z : d.z - z) / d.afstand;
    const qx = d.x + ux * r, qz = d.z + uz * r;
    neem({ x: qx, z: qz, afstand: Math.hypot(qx - x, qz - z) });
  }
  return best;
}

/** Punt op afstand `uit` van de ring, aan de buitenkant, bij zijde i en fractie t. */
function langsRing(ring: Ring, i: number, t: number, uit: number, teken: 1 | -1) {
  const [ax, az] = ring[i];
  const [bx, bz] = ring[(i + 1) % ring.length];
  const dx = bx - ax, dz = bz - az;
  const l = Math.hypot(dx, dz) || 1;
  const nx = (dz / l) * teken, nz = (-dx / l) * teken;
  return { x: ax + dx * t + nx * uit, z: az + dz * t + nz * uit, nx, nz };
}

// ——— indeling ———

export type Boom = { x: number; z: number; soort: 'wilg' | 'boom'; hoogte: number; kruin: number; kleur: string };
export type MeerIndeling = {
  bomen: Boom[];
  lampen: { x: number; z: number }[];
  /** yaw: de bank kijkt naar het water. */
  banken: { x: number; z: number; yaw: number }[];
};

/**
 * Indeling van oever en park binnen het speelbare stuk (de strook aan kant −1 van de straat).
 * Wat buiten beeld valt, wordt overgeslagen (maar wel getrokken).
 */
export function meerIndeling(street: Street, seed: number): MeerIndeling {
  const m = street.def.meer;
  const uit: MeerIndeling = { bomen: [], lampen: [], banken: [] };
  if (!m) return uit;
  const fr = street.frontage;
  const opStrook = (x: number, z: number) => {
    const { s, d } = street.project(x, z, true);
    return s > -25 && s < street.length + 25 && d < -fr - 0.6 && d > -fr - m.oever - 10;
  };
  // Geen bomen, lantaarns of banken op de brug, in de tempel of tegen Tháp Bút
  const bebouwd = m.ngocSon ? ngocSonVrij() : [];
  const inBeeld = (x: number, z: number) => opStrook(x, z) && !bebouwd.some((b) => inObb(x, z, b));
  const vrij = (x: number, z: number, afstand: number) =>
    !bebouwd.some((b) => inObb(x, z, b, 1)) && uit.bomen.every((b) => Math.hypot(b.x - x, b.z - z) >= afstand);

  // Langs de waterlijn: wilgen, lantaarns, banken
  const water = m.water;
  const teken = buitenTeken(water);
  const wr = createRng(seed).fork(`meer:${street.def.id}:oever`);
  let volgendeBoom = wr.range(...OEVER.waterBoomAfstand);
  let volgendeLamp = OEVER.lampAfstand / 2;
  let volgendeBank = OEVER.bankAfstand / 3;
  let afgelegd = 0;
  for (let i = 0; i < water.length; i++) {
    const [ax, az] = water[i];
    const [bx, bz] = water[(i + 1) % water.length];
    const lengte = Math.hypot(bx - ax, bz - az);
    const eind = afgelegd + lengte;
    while (volgendeBoom < eind) {
      const p = langsRing(water, i, (volgendeBoom - afgelegd) / lengte, OEVER.waterBoomUit, teken);
      const hoogte = wr.range(4, 6.5);
      const kruin = wr.range(3.6, 5);
      const wilg = wr.chance(0.6);
      const kleur = wilg ? STAD.wilg : wr.pick(STAD.kruin);
      if (inBeeld(p.x, p.z)) uit.bomen.push({ x: p.x, z: p.z, soort: wilg ? 'wilg' : 'boom', hoogte, kruin, kleur });
      volgendeBoom += wr.range(...OEVER.waterBoomAfstand);
    }
    while (volgendeLamp < eind) {
      const p = langsRing(water, i, (volgendeLamp - afgelegd) / lengte, OEVER.lampUit, teken);
      if (inBeeld(p.x, p.z)) uit.lampen.push({ x: p.x, z: p.z });
      volgendeLamp += OEVER.lampAfstand;
    }
    while (volgendeBank < eind) {
      const p = langsRing(water, i, (volgendeBank - afgelegd) / lengte, OEVER.bankUit, teken);
      if (inBeeld(p.x, p.z)) uit.banken.push({ x: p.x, z: p.z, yaw: Math.atan2(-p.nx, -p.nz) });
      volgendeBank += OEVER.bankAfstand;
    }
    afgelegd = eind;
  }

  // Bomen in het park tussen het pad en de stoep
  const pr = createRng(seed).fork(`meer:${street.def.id}:park`);
  const pogingen = Math.round((street.length * m.oever) / OEVER.parkM2);
  for (let k = 0; k < pogingen; k++) {
    const s = pr.range(-15, street.length + 15);
    const d = -fr - pr.range(OEVER.parkVrijStoep, m.oever);
    const hoogte = pr.range(5, 8);
    const kruin = pr.range(4.5, 6.5);
    const kleur = pr.pick(STAD.kruin);
    const f = street.frameAt(Math.max(0, Math.min(street.length, s)));
    const t = s - Math.max(0, Math.min(street.length, s));
    const x = f.x + f.tx * t + f.nx * d, z = f.z + f.tz * t + f.nz * d;
    if (inWater(m, x, z) || dichtstOpRing(x, z, water).afstand < OEVER.parkVrijWater) continue;
    // Aan de binnenkant van een bocht kan het punt dichter bij de straat liggen dan bedoeld
    if (street.project(x, z, true).d > -fr - OEVER.parkVrijStoep) continue;
    if (!vrij(x, z, OEVER.parkTussen)) continue;
    uit.bomen.push({ x, z, soort: 'boom', hoogte, kruin, kleur });
  }

  // Bomen op de eilanden, rond de tempel
  m.eilanden.forEach((e, n) => {
    const er = createRng(seed).fork(`meer:${street.def.id}:eiland:${n}`);
    const k = kader(e);
    const pogingen = Math.round(((k.x1 - k.x0) * (k.z1 - k.z0)) / OEVER.eilandM2);
    for (let i = 0; i < pogingen; i++) {
      const x = er.range(k.x0, k.x1), z = er.range(k.z0, k.z1);
      const hoogte = er.range(5, 8);
      const kruin = er.range(4, 6);
      const kleur = er.pick(STAD.kruin);
      if (!inRing(x, z, e) || dichtstOpRing(x, z, e).afstand < 2 || !vrij(x, z, 4)) continue;
      uit.bomen.push({ x, z, soort: 'boom', hoogte, kruin, kleur });
    }
  });
  return uit;
}

/** Botsers aan het meer: stammen, lantaarns, banken en de bouwwerken van Ngọc Sơn. */
export function meerBotsers(m: Meer, ind: MeerIndeling): Obb[] {
  const uit: Obb[] = [];
  for (const b of ind.bomen) uit.push({ x: b.x, z: b.z, hx: 0.25, hz: 0.25, yaw: 0 });
  for (const l of ind.lampen) uit.push({ x: l.x, z: l.z, hx: 0.1, hz: 0.1, yaw: 0 });
  for (const b of ind.banken) uit.push({ x: b.x, z: b.z, hx: 0.85, hz: 0.25, yaw: b.yaw });
  if (m.ngocSon) uit.push(...ngocSonBotsers());
  return uit;
}

/** Onderdelen van de oever (bomen, lantaarns, banken, Ngọc Sơn); het water zelf tekent Meer.tsx. */
export function meerParts(ind: MeerIndeling, m?: Meer): PartSet {
  const set: PartSet = m?.ngocSon ? ngocSonParts() : {};
  for (const b of ind.bomen) {
    const dik = b.soort === 'wilg' ? 0.36 : 0.46;
    rod(set, 'stam', [b.x, 0, b.z], [b.x, b.hoogte * 0.8, b.z], dik, STAD.stam);
    if (b.soort === 'wilg') {
      // Een wilg hangt: smalle, lage kruin tot dicht bij de grond
      push(set, 'kruin', { p: [b.x, b.hoogte * 0.62, b.z], q: [0, 0, 0, 1], s: [b.kruin, b.hoogte * 0.95, b.kruin], c: b.kleur });
    } else {
      push(set, 'kruin', { p: [b.x, b.hoogte, b.z], q: [0, 0, 0, 1], s: [b.kruin, b.kruin * 0.7, b.kruin], c: b.kleur });
    }
  }
  for (const l of ind.lampen) {
    rod(set, 'paal', [l.x, 0, l.z], [l.x, OEVER.lampHoogte, l.z], 0.13, STAD.paal);
    push(set, 'lamp', { p: [l.x, OEVER.lampHoogte + 0.2, l.z], q: [0, 0, 0, 1], s: [0.42, 0.42, 0.42], c: STAD.lamp });
  }
  for (const b of ind.banken) {
    const f = new LocalFrame(b.x, b.z, b.yaw);
    box(set, 'bank', f, [0, 0.42, 0], [1.7, 0.12, 0.5], STAD.bank);
    box(set, 'bank', f, [-0.65, 0.18, 0], [0.18, 0.36, 0.42], STAD.bank);
    box(set, 'bank', f, [0.65, 0.18, 0], [0.18, 0.36, 0.42], STAD.bank);
  }
  return set;
}
