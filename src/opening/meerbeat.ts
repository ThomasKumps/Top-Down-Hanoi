/**
 * Het meer (15.1, beat 3), puur: Mark en Jodie bij het hotel aan het meer, Đức een eind verderop
 * naast zijn scooter, en Danny die erbij komt (en weer gaat, of blijft). Alle getallen zijn voorstellen.
 */
import type { Street } from '../world/street';
import type { Persoon } from '../npc/personen';

/** Hoe ver Đức van de toeristen begint, langs de straat (m), en op welke afstand van de as (rijweg). */
export const MEER_DUC_VAN = 12;
export const MEER_DUC_D = 3.2;
/** Danny komt van zo ver langs de stoep (m) en gaat bij het afschepen zo ver weg. */
export const DANNY_VAN = 9;
export const DANNY_WEG = 22;
/** Loopsnelheid van Danny (m/s): hij zwalkt, maar haast zich. */
export const DANNY_SNELHEID = 2.2;

const naar = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.atan2(b.x - a.x, b.z - a.z);

/** Waar alles staat. `hotel` = het beginpunt `meerhotel` (op de stoep voor het hotel). */
export function meerOpstelling(st: Street, hotel: { x: number; z: number }) {
  const { s, d } = st.project(hotel.x, hotel.z);
  const kant = d < 0 ? -1 : 1;
  const op = (ds: number, dd: number) => {
    const [x, z] = st.pointAt(s + ds, dd);
    return { x, z };
  };
  const mark = op(0, d);
  const jodie = op(0.9, d);
  const duc = op(MEER_DUC_VAN, kant * MEER_DUC_D);
  const scooter = op(MEER_DUC_VAN - 1.4, kant * (MEER_DUC_D - 0.9));
  // Danny komt van achter het hotel (verder langs de stoep, voorbij Jodie) en botst tegen haar op
  const dannyVan = op(0.9 + DANNY_VAN, d);
  const dannyBij = op(1.55, d);
  const dannyWeg = op(0.9 + DANNY_WEG, d);
  return { mark, jodie, duc, scooter, dannyVan, dannyBij, dannyWeg, ducYaw: naar(duc, mark) };
}

/** De personen van beat 3: Mark en Jodie (aanspreekbaar, knoop van de beat) en Danny (nog verderop). */
export function meerPersonen(st: Street, hotel: { x: number; z: number }, knoop: string): Persoon[] {
  const o = meerOpstelling(st, hotel);
  const yawM = naar(o.mark, o.duc), yawJ = naar(o.jodie, o.duc);
  return [
    { id: 'mark', knoop, ...o.mark, yaw: yawM, rustYaw: yawM },
    { id: 'jodie', knoop, ...o.jodie, yaw: yawJ, rustYaw: yawJ },
    { id: 'danny', knoop: '', ...o.dannyVan, yaw: naar(o.dannyVan, o.jodie), rustYaw: naar(o.dannyVan, o.jodie), stil: true },
  ];
}

/** Waar de regie (Ink `# regie: <id>_<wat>`) iemand heen laat lopen in beat 3. */
export function meerDoelen(st: Street, hotel: { x: number; z: number }) {
  const o = meerOpstelling(st, hotel);
  return { danny_komt: o.dannyBij, danny_weg: o.dannyWeg };
}
