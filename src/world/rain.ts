/**
 * Regen in beeld (6.1, 6.2): plekken voor plassen en de uitgerekte weerspiegelingen van lichten
 * op het natte wegdek. Pure functies; het tekenen gebeurt in Rain.tsx.
 */
import { createRng } from '../core/rng';
import type { Street } from './street';
import type { Vlek } from './glow';

// Voorstel
export const PLASSEN_PER_100M = 14;
/** Hoe ver de weerspiegeling van een licht op hoogte h naar de camera toe valt, per meter hoogte. */
export const SPIEGEL_REKKING = 0.9;
/** Waterlaag in juli: hoogste stand (m) bij de zwaarste bui. */
export const WATER_MAX = 0.22;

export type Plas = { x: number; z: number; r: number; rz: number; yaw: number; rol: number };

/** Vaste plekken voor plassen: meest in de goot langs de stoeprand en in kuilen op de rijweg. */
export function plassen(street: Street, seed: number): Plas[] {
  const rng = createRng(seed).fork(`plassen:${street.def.id}`);
  const n = Math.round((street.length / 100) * PLASSEN_PER_100M);
  const hr = street.halfRoad;
  const out: Plas[] = [];
  for (let i = 0; i < n; i++) {
    const s = rng.range(2, street.length - 2);
    const goot = rng.chance(0.6);
    const kant = rng.chance(0.5) ? 1 : -1;
    const d = goot ? kant * (hr - rng.range(0.3, 0.8)) : rng.range(-hr * 0.8, hr * 0.8);
    const f = street.frameAt(s);
    const r = rng.range(0.5, 1.4);
    out.push({
      x: f.x + f.nx * d,
      z: f.z + f.nz * d,
      r,
      rz: r * rng.range(0.5, 0.9),
      yaw: Math.atan2(f.tx, f.tz) + rng.range(-0.4, 0.4),
      // Wanneer deze plas ontstaat: bij een lichte bui alleen de diepste kuilen
      rol: rng.next(),
    });
  }
  return out;
}

/** Hoe groot een plas is (0–1) bij deze natheid en zwaarte; diepere plassen eerst, drogen het laatst op. */
export function plasGroei(p: Plas, nat: number, zwaarte: number): number {
  const drempel = p.rol * 0.7 * (1.2 - zwaarte);
  return Math.max(0, Math.min(1, (nat - drempel) / 0.6)) * (0.45 + 0.55 * zwaarte);
}

/**
 * Weerspiegelingen: een wazige, uitgerekte kopie van elk licht, op de grond naar de camera toe
 * (6.2). Een lamp op hoogte h spiegelt op afstand h / tan(helling) naar het zuiden; de vlek wordt
 * in die richting uitgerekt. Alleen op de straatstrook, niet onder de panden.
 */
export function weerspiegelingen(gloed: readonly Vlek[], street: Street, hellingGraden: number): Vlek[] {
  const k = 1 / Math.tan((hellingGraden * Math.PI) / 180);
  const out: Vlek[] = [];
  for (const g of gloed) {
    if (g.y < 1) continue;
    const z = g.z + g.y * k;
    const { d } = street.project(g.x, z, true);
    if (Math.abs(d) > street.frontage) continue;
    out.push({ x: g.x, y: 0, z, r: Math.max(0.35, g.r * 0.5), rz: g.y * k * SPIEGEL_REKKING, c: g.c });
  }
  return out;
}
