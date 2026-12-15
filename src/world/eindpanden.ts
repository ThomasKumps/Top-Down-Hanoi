/**
 * Panden die de speelruimte zichtbaar afsluiten: waar een botsing je tegenhoudt, staat een muur.
 *  - aan een uiteinde met een kruispunt: een rij panden aan de overkant van de dwarsstraat;
 *  - aan het einde van elke zijstraat: een pand dwars over de zijstraat.
 * Pure functie van de straat en de seed; dezelfde vormtaal als de gevels (dozen, paletkleuren).
 */
import { createRng } from '../core/rng';
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import type { Street } from './street';
import { LocalFrame, box, type PartSet } from './parts';
import { pointExtended, straatEinden, ZIJSTRAAT_DIEPTE, type Opening } from './collision';

/** Breedte van één eindpand (m, voorstel). */
const EIND_BREEDTE: [number, number] = [5, 9];
const EIND_DIEPTE = 14;
const VERDIEPING = 3;

export type Eindpand = { x: number; z: number; yaw: number; w: number; diepte: number; floors: number; color: string };

function kleur(r: ReturnType<typeof createRng>): string {
  const menger = r.pick(STAD.gevelMengers);
  return mix(STAD.gevelBasis, menger, r.range(0.05, menger === PALETTE.stad.basis ? 0.22 : 0.4));
}

export function eindpanden(street: Street, openingen: readonly Opening[], seed: number): Eindpand[] {
  const rng = createRng(seed).fork(`eindpanden:${street.def.id}`);
  const out: Eindpand[] = [];
  const { sMin, sMax, west, oost } = straatEinden(street, openingen);
  const reik = street.frontage + ZIJSTRAAT_DIEPTE;

  // Rij aan de overkant van het kruispunt: gevel op s = sMin (west) of sMax (oost), kijkend naar de straat
  const rij = (sGevel: number, richting: 1 | -1) => {
    const f = street.frameAt(Math.max(0, Math.min(street.length, sGevel)));
    const yaw = Math.atan2(richting * f.tx, richting * f.tz);
    let d = -reik - 4;
    while (d < reik + 4) {
      const w = Math.min(rng.range(...EIND_BREEDTE), reik + 4 - d);
      const [x, z] = pointExtended(street, sGevel, d + w / 2);
      out.push({ x, z, yaw, w, diepte: EIND_DIEPTE, floors: rng.int(2, 5), color: kleur(rng) });
      d += w;
    }
  };
  if (west) rij(sMin, 1);
  if (oost) rij(sMax, -1);

  // Dwars over het einde van elke zijstraat (niet aan de uiteinden: daar loopt de dwarsstraat door)
  for (const o of openingen) {
    const aanEinde = o.s <= 0.5 || o.s >= street.length - 0.5;
    const w = o.s1 - o.s0 + 1;
    const [x, z] = pointExtended(street, (o.s0 + o.s1) / 2, o.side * reik);
    const f = street.frameAt(Math.max(0, Math.min(street.length, (o.s0 + o.s1) / 2)));
    const yaw = Math.atan2(-o.side * f.nx, -o.side * f.nz);
    const floors = rng.int(2, 5), color = kleur(rng);
    if (aanEinde && (west || oost)) {
      // De dwarsstraat: een pand aan het einde van elke arm
      out.push({ x, z, yaw, w: w + 2, diepte: EIND_DIEPTE, floors, color });
    } else if (!aanEinde && !o.diepte) {
      // (een steegje naar een achtersteeg wordt afgesloten door haar muur en schuurtjes, ngo.ts)
      out.push({ x, z, yaw, w, diepte: EIND_DIEPTE, floors, color });
    }
  }
  return out;
}

export function eindpandParts(panden: readonly Eindpand[]): PartSet {
  const set: PartSet = {};
  for (const p of panden) {
    const f = new LocalFrame(p.x, p.z, p.yaw);
    const h = p.floors * VERDIEPING;
    box(set, 'gevel', f, [0, h / 2, -p.diepte / 2], [p.w, h, p.diepte], p.color);
    box(set, 'dak', f, [0, h + 0.06, -p.diepte / 2], [p.w - 0.15, 0.12, p.diepte - 0.15], mix(p.color, STAD.dak, 0.6));
    box(set, 'rolluik', f, [0, 1.25, 0.03], [Math.max(1, p.w - 0.8), 2.5, 0.06], STAD.rolluik);
    for (let i = 1; i < p.floors; i++) {
      const n = p.w > 5 ? 2 : 1;
      for (let r = 0; r < n; r++) {
        const lx = n === 2 ? (r === 0 ? -p.w / 4 : p.w / 4) : 0;
        box(set, 'raam', f, [lx, i * VERDIEPING + 1.5, 0.02], [p.w * 0.28, 1.8, 0.05], STAD.raam);
      }
    }
  }
  return set;
}
