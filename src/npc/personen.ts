/**
 * Personages met een naam in de wereld (7.1): wie staat waar, en welke Ink-knoop begint als
 * Đức hen aanspreekt. Pure functies. Voorlopig alleen Bà Hạnh in de deur van haar zilverwinkel.
 */
import type { Layout } from '../world/generate';
import { parcelFrame } from '../world/facades';
import { keyBuildingsFor } from '../world/keyBuildings';
import { TEMPEL_WACHTER } from '../world/ngocSon';

/** Hoe dichtbij Đức moet staan om iemand aan te spreken (m, voorstel). */
export const PRAAT_AFSTAND = 1.8;
/** Vanaf deze afstand toont een personage zijn naam (1.7, m, voorstel). */
export const NAAM_AFSTAND = 9;
/** Bà Hạnh staat zo ver vóór haar gevel: vóór de vitrines, op de stoep, in het licht (m). */
export const HANH_VOOR_GEVEL = 1.35;

/** Welke Ink-knoop begint als Đức een personage aanspreekt (de controle in dialog/ gebruikt dit). */
export const PERSOON_KNOOP: Record<string, string> = { hanh: 'hanh_praten', wachter: 'wachter_praten' };

export type Persoon = {
  /** Id uit dialog/personages.ts. */
  id: string;
  /** Ink-knoop die begint als Đức dit personage aanspreekt. */
  knoop: string;
  x: number;
  z: number;
  /** Huidige kijkrichting en de rustrichting (zoals Đức: vooruit = sin, cos). */
  yaw: number;
  rustYaw: number;
  /** Niet aanspreekbaar en zonder naam boven het hoofd (de opening: Tùng, de agent). */
  stil?: boolean;
};

export function plaatsPersonen(layout: Layout): Persoon[] {
  const uit: Persoon[] = [];
  for (const k of keyBuildingsFor(layout.street.def.id)) {
    if (k.id !== 'zilverwinkel') continue;
    // Vóór haar winkel, tussen de vitrines, met haar gezicht naar de straat. In de deur zelf
    // viel ze weg in het donker achter de vitrines.
    const f = parcelFrame(layout.street, k);
    const [x, , z] = f.world(0, 0, HANH_VOOR_GEVEL);
    uit.push({ id: 'hanh', knoop: PERSOON_KNOOP.hanh, x, z, yaw: f.yaw, rustYaw: f.yaw });
  }
  // De tempelwachter van Đền Ngọc Sơn (hoofdstuk 12), alleen aan het meer
  if (layout.street.def.meer?.ngocSon) {
    const w = TEMPEL_WACHTER;
    uit.push({ id: 'wachter', knoop: PERSOON_KNOOP.wachter, x: w.x, z: w.z, yaw: w.yaw, rustYaw: w.yaw });
  }
  return uit;
}

/** Het dichtstbijzijnde personage binnen PRAAT_AFSTAND, of null. */
export function praatbaar(personen: readonly Persoon[], x: number, z: number): Persoon | null {
  let best: Persoon | null = null;
  let bestD = PRAAT_AFSTAND;
  for (const p of personen) {
    if (p.stil || !p.knoop) continue;
    const d = Math.hypot(p.x - x, p.z - z);
    if (d <= bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}

/** Kijkrichting van (x, z) naar (nx, nz). */
export function yawNaar(x: number, z: number, nx: number, nz: number): number {
  return Math.atan2(nx - x, nz - z);
}

/** Draait `yaw` met hoogstens `max` radialen naar `doel` (kortste weg). */
export function draaiNaar(yaw: number, doel: number, max: number): number {
  let d = doel - yaw;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return yaw + Math.max(-max, Math.min(max, d));
}
