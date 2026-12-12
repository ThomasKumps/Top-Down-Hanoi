/**
 * De ochtend en de stroom (15.1, beat 1 en 2), puur: wie er voor het familiehuis staat, waar Tùng
 * vandaan komt en heen gaat, en de rit over Hàng Bạc. Alle getallen zijn voorstellen.
 */
import type { Layout } from '../world/generate';
import { parcelFrame } from '../world/facades';
import { keyBuildingsFor } from '../world/keyBuildings';
import type { Persoon } from '../npc/personen';

/** Plekken voor het familiehuis, in het assenstelsel van de gevel (x langs de gevel, z de straat op). */
export const THANH_PLEK = { x: 0.5, z: 0.55 };
export const TI_PLEK = { x: -1.1, z: 2.3 };
export const TUNG_TOONBANK = { x: 1.5, z: 1.25 };
/** Tùng komt van zo ver door het steegje (m langs de straat, van de deur af). */
export const TUNG_VAN = 8;
/** Loopsnelheid van Tùng (m/s). */
export const TUNG_SNELHEID = 1.8;

/** De personen van beat 1: Thanh en Tí (aanspreekbaar, knoop opening_ochtend) en Tùng (nog uit beeld). */
export function ochtendPersonen(layout: Layout, knoop: string): Persoon[] {
  const k = keyBuildingsFor(layout.street.def.id).find((b) => b.id === 'familiehuis');
  if (!k) return [];
  const f = parcelFrame(layout.street, k);
  const op = (p: { x: number; z: number }) => {
    const [x, , z] = f.world(p.x, 0, p.z);
    return { x, z };
  };
  const th = op(THANH_PLEK), ti = op(TI_PLEK), weg = tungWeg(layout);
  return [
    { id: 'thanh', knoop, ...th, yaw: f.yaw, rustYaw: f.yaw },
    { id: 'ti', knoop, ...ti, yaw: f.yaw + 0.6, rustYaw: f.yaw + 0.6 },
    { id: 'tung', knoop: '', ...weg, yaw: f.yaw, rustYaw: f.yaw, stil: true },
  ];
}

/** Waar Tùng vandaan komt (en weer heen gaat): verderop in het steegje. */
export function tungWeg(layout: Layout) {
  const k = keyBuildingsFor(layout.street.def.id).find((b) => b.id === 'familiehuis')!;
  const [x, z] = layout.street.pointAt(k.s0 + k.width / 2 + TUNG_VAN, 0.6);
  return { x, z };
}

/** Waar Tùng staat als hij het papiertje neerlegt. */
export function tungToonbank(layout: Layout) {
  const k = keyBuildingsFor(layout.street.def.id).find((b) => b.id === 'familiehuis')!;
  const [x, , z] = parcelFrame(layout.street, k).world(TUNG_TOONBANK.x, 0, TUNG_TOONBANK.z);
  return { x, z };
}

/** Een stap lopen van `p` naar `doel` (m/s); geeft true als hij er is. Zet ook de kijkrichting. */
export function loopNaar(p: { x: number; z: number; yaw: number }, doel: { x: number; z: number }, v: number, dt: number): boolean {
  const dx = doel.x - p.x, dz = doel.z - p.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.05) return true;
  const stap = Math.min(d, v * dt);
  p.x += (dx / d) * stap;
  p.z += (dz / d) * stap;
  p.yaw = Math.atan2(dx, dz);
  return stap >= d;
}

/** De stroom (beat 2): met de eenrichting mee, van het oosteinde van Hàng Bạc naar het westeinde. */
export const STROOM_S0 = 312;
export const STROOM_S1 = 14;
export const STROOM_D = -1.2;
/** Zo dicht bij de lampion is Đức aangekomen (m). */
export const AANKOMST_M = 5;
