/**
 * Het slotbeeld van de opening (15.1, beat 5), puur: na het kantoor stapt Đức naar buiten in de regen,
 * zet zijn helm op en rijdt de stroom in. Op Hàng Bạc, 's avonds, filmisch (15.5 nr. 12). Đức rijdt
 * met de eenrichting mee (dalende s), zoals in beat 2. Alle getallen zijn voorstellen.
 */
import type { Street } from '../world/street';

/** Waar hij vertrekt (s langs Hàng Bạc) en hoe ver van de as (rechts van de rijweg). */
export const SLOT_S0 = 178;
export const SLOT_D = -1.2;
/** Hoe hard hij rijdt (m/s), en hoe lang hij erover doet om op snelheid te komen (s). */
export const SLOT_SNELHEID = 4;
export const SLOT_OPTREK = 1.6;
/** Zo lang duurt het slotbeeld (s), daarna de missietitel. */
export const SLOT_S = 6;
/** De camera: dichterbij en lager dan in het spel, het beeld iets zuidwaarts (boven het tekstvak). */
export const SLOT_CAMERA = { breedte: 17, helling: 40, zuid: 3 };
/** Bij het begin van het slotbeeld rijdt er niemand op dit stuk (m vóór en achter het vertrekpunt). */
export const SLOT_VRIJ: [number, number] = [40, 70];
/** De bui in het slotbeeld: zwaarte 0–1 (weather.ts). */
export const SLOT_REGEN = 0.8;

/** Hoe ver hij na `t` seconden gereden is (m): eerst optrekken, dan gelijkmatig. */
export function slotAfstand(t: number): number {
  if (t <= 0) return 0;
  const v = SLOT_SNELHEID;
  const a = SLOT_OPTREK;
  return t < a ? (v * t * t) / (2 * a) : v * (t - a / 2);
}

/** Waar de scooter na `t` seconden is: positie, rijrichting (yaw) en snelheid. */
export function slotPad(street: Street, t: number) {
  const s = SLOT_S0 - slotAfstand(t);
  const [x, z] = street.pointAt(s, SLOT_D);
  const f = street.frameAt(s);
  const yaw = Math.atan2(-f.tx, -f.tz);
  const snelheid = t <= 0 ? 0 : SLOT_SNELHEID * Math.min(1, t / SLOT_OPTREK);
  return { s, x, z, yaw, snelheid };
}
