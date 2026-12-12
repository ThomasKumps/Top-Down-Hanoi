/**
 * De koude opening (15.1, beat 0), puur: het pad van de scooter door de menigte aan het meer en de
 * menigte zelf. Oktober, nacht, jubileum 5; Đức rijdt van noord naar zuid langs het water (dalende s,
 * zoals de eenrichtingsweg), zonder naar het vuurwerk te kijken. Alle getallen zijn voorstellen.
 */
import { createRng } from '../core/rng';
import type { Street } from '../world/street';

/** Waar de rit begint en eindigt (s langs Đinh Tiên Hoàng) en hoe ver van de as (kant −1 = het meer). */
export const KOUD_S0 = 262;
export const KOUD_S1 = 150;
export const KOUD_D = -0.8;
/** Stapvoets door de massa (m/s). */
export const KOUD_SNELHEID = 3.2;
/** Zoveel figuren in de menigte, en de strook (d) waarin ze staan. */
export const MENIGTE_AANTAL = 900;
export const MENIGTE_D: [number, number] = [-10, 6.5];
/** Het pad blijft vrij: zo breed aan elke kant van de scooter (m). */
export const MENIGTE_GANG = 1.3;
/** De camera: dichterbij en lager dan in het spel (15.1); `zuid` schuift het beeld zodat Đức boven het tekstvak rijdt. */
export const KOUD_CAMERA = { breedte: 19, helling: 42, zuid: 4 };

/** Waar de scooter na `t` seconden is: s, positie, rijrichting (yaw) en snelheid. */
export function koudPad(street: Street, t: number) {
  const s = Math.max(KOUD_S1, KOUD_S0 - KOUD_SNELHEID * t);
  const [x, z] = street.pointAt(s, KOUD_D);
  const f = street.frameAt(s);
  // Rijden naar dalende s: vooruit = −(tx, tz); yaw zoals in sim.ts (vooruit = (sin yaw, cos yaw))
  const yaw = Math.atan2(-f.tx, -f.tz);
  return { s, x, z, yaw, snelheid: s > KOUD_S1 ? KOUD_SNELHEID : 0 };
}

export type Kijker = { x: number; z: number; yaw: number; lengte: number; kleur: number; fase: number; vlag: boolean };

/**
 * De menigte: figuren in een strook langs de weg, met de gezichten naar het meer (het vuurwerk),
 * behalve een gang voor de scooter. `vrij` = begaanbaar (niet in het water of in een gevel).
 */
export function menigte(street: Street, seed: number, vrij: (x: number, z: number) => boolean): Kijker[] {
  const r = createRng(seed).fork('opening:menigte');
  const uit: Kijker[] = [];
  for (let i = 0; i < MENIGTE_AANTAL * 4 && uit.length < MENIGTE_AANTAL; i++) {
    const s = r.range(KOUD_S1 - 25, KOUD_S0 + 15);
    const d = r.range(MENIGTE_D[0], MENIGTE_D[1]);
    const lengte = r.range(0.92, 1.08);
    const kleur = r.int(0, 5);
    const fase = r.range(0, Math.PI * 2);
    const vlag = r.next() < 0.12;
    const draai = r.range(-0.5, 0.5);
    if (Math.abs(d - KOUD_D) < MENIGTE_GANG) continue;
    const [x, z] = street.pointAt(s, d);
    if (!vrij(x, z)) continue;
    if (uit.some((k) => Math.hypot(k.x - x, k.z - z) < 0.5)) continue;
    const f = street.frameAt(s);
    // Naar het meer kijken = naar kant −1: richting −(nx, nz)
    const yaw = Math.atan2(-f.nx, -f.nz) + draai;
    uit.push({ x, z, yaw, lengte, kleur, fase, vlag });
  }
  return uit;
}
