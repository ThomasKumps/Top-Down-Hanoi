/**
 * Invloedszones van de facties (3.1). In een zone verschijnt de accentkleur van die factie
 * op borden, lampjes en rolluiken (kleurregel 1.3). Waarden zijn een voorstel.
 */
import type { Wereld } from '../core/palette';

export type Zone = { id: string; straat: string; wereld: Wereld; x: number; z: number; radius: number };

export const ZONES: readonly Zone[] = [
  // Rond de zilverwinkel van Bà Hạnh in Hàng Bạc: de oude garde.
  { id: 'oude-garde-hang-bac', straat: 'hangBac', wereld: 'oudeGarde', x: -36, z: -8, radius: 26 },
  // Rond het familiehuis in het spoorsteegje: de familie (bia hơi-geel, verbleekt blauw, roest).
  { id: 'familie-spoorsteeg', straat: 'spoorsteeg', wereld: 'familie', x: -44, z: 33, radius: 22 },
];

/** Elke testplek heeft haar eigen coördinaten: zones gelden alleen in hun eigen straat. */
export function zoneAt(x: number, z: number, straat = 'hangBac'): Zone | null {
  for (const zone of ZONES) {
    if (zone.straat !== straat) continue;
    if (Math.hypot(x - zone.x, z - zone.z) <= zone.radius) return zone;
  }
  return null;
}
