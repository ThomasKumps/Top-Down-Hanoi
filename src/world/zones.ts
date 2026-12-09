/**
 * Invloedszones van de facties (3.1). In een zone verschijnt de accentkleur van die factie
 * op borden, lampjes en rolluiken (kleurregel 1.3). Waarden zijn een voorstel.
 */
import type { Wereld } from '../core/palette';

export type Zone = { id: string; wereld: Wereld; x: number; z: number; radius: number };

export const ZONES: readonly Zone[] = [
  // Rond de zilverwinkel van Bà Hạnh in Hàng Bạc: de oude garde.
  { id: 'oude-garde-hang-bac', wereld: 'oudeGarde', x: -29, z: -5, radius: 28 },
];

export function zoneAt(x: number, z: number): Zone | null {
  for (const zone of ZONES) {
    if (Math.hypot(x - zone.x, z - zone.z) <= zone.radius) return zone;
  }
  return null;
}
