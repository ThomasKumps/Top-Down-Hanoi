/**
 * Volgen (hoofdstuk 10.1, juni: *Het lege bed*, Cò Lực). Puur. Het doelwit loopt een route langs de
 * straat en slaat aan het einde een zijstraat of steeg in. Om de 6 tot 10 s (seedbaar) blijft hij
 * staan en kijkt 1,5 s om: alleen dan heeft hij een kegel. Staat Đức dan dichtbij in zijn blik,
 * dan merkt hij (merken.ts: doelwit telt binnen 5 m). Kwijt: verder dan 25 m, of 6 s uit zicht
 * achter gevels. Haalt hij het einde van zijn route zonder te merken, dan is het volgen gelukt.
 */
import type { Rng } from '../core/rng';
import type { Street } from '../world/street';
import type { Layout } from '../world/generate';
import { nieuweKijker, type InWereld } from './kijkers';
import { stand } from './merken';
import { hoekVerschil, KEGEL, straal, TAST_STAP, type Vrij } from './zicht';

/** Om de 6 tot 10 s kijkt hij om, 1,5 s lang (10.5). */
export const OMKIJK_MIN_S = 6;
export const OMKIJK_MAX_S = 10;
export const OMKIJK_S = 1.5;
/** Kwijt bij meer dan 25 m, of 6 s uit zicht achter gevels (10.5). */
export const KWIJT_AFSTAND = 25;
export const KWIJT_S = 6;
/** Wandeltempo van het doelwit (voorstel): iets trager dan Đức (1,5 m/s). */
export const DOEL_TEMPO = 1.2;
/** Hij begint zoveel meter vóór Đức (voorstel). */
export const VOORSPRONG = 8;
/** Zoek een zijstraat tussen 40 en 120 m verderop (voorstel), en loop er tot 12 m in. */
export const ROUTE_MIN = 40;
export const ROUTE_MAX = 120;
export const STEEG_DIEP = 12;
/** Na het omkijken blijft de kegel tot hij weer bijna vooruit kijkt (45°). */
const TERUG_HOEK = Math.PI / 4;

export type VolgFase = 'lopen' | 'omkijken' | 'terug';
export type Uitkomst = null | 'gemerkt' | 'kwijt' | 'aangekomen';

export type Volgen = {
  doel: InWereld;
  route: { x: number; z: number }[];
  /** Index van het volgende routepunt. */
  i: number;
  fase: VolgFase;
  /** Tijd in de huidige fase (s); in `lopen` de tijd tot hij weer omkijkt. */
  klok: number;
  /** Hoe lang Đức hem al niet ziet (gevels ertussen). */
  uitZicht: number;
  afstand: number;
  uitkomst: Uitkomst;
  /** Waarom kwijt (voor het testpaneel). */
  reden: string;
  rng: Rng;
  /** De straat in waar hij heen gaat (naam van de zijstraat, of het einde). */
  naar: string;
};

/**
 * De route vanaf (x, z): langs de rand van de rijweg aan zijn kant, naar de dichtste zijstraat
 * 40–120 m verder (de kant met de meeste straat vóór zich), en daar tot 12 m in zolang het kan.
 */
export function maakRoute(street: Street, vrij: Vrij, x: number, z: number): { route: { x: number; z: number }[]; naar: string } {
  const { s: s0 } = street.project(x, z);
  const richting = s0 < street.length / 2 ? 1 : -1;
  const start = Math.max(1, Math.min(street.length - 1, s0 + richting * VOORSPRONG));
  const gaps = street.def.gaps
    .filter((g) => (g.s - start) * richting >= ROUTE_MIN && (g.s - start) * richting <= ROUTE_MAX)
    .sort((a, b) => Math.abs(a.s - start) - Math.abs(b.s - start));
  const gap = gaps[0];
  const eind = gap ? gap.s : richting > 0 ? street.length - 1 : 1;
  const kant = gap ? gap.side : 1;
  const d = kant * (street.halfRoad - 0.8);
  const route: { x: number; z: number }[] = [];
  for (let s = start; (eind - s) * richting > 0; s += richting * 4) {
    const [px, pz] = street.pointAt(s, d);
    route.push({ x: px, z: pz });
  }
  const [ex, ez] = street.pointAt(eind, d);
  route.push({ x: ex, z: ez });
  if (gap) {
    // De zijstraat in, haaks op de straat, zolang hij er kan lopen
    for (let k = street.halfRoad + 1; k <= street.frontage + STEEG_DIEP; k += 2) {
      const [px, pz] = street.pointAt(gap.s, kant * k);
      if (!vrij(px, pz)) break;
      route.push({ x: px, z: pz });
    }
  }
  return { route, naar: gap?.name ?? 'het einde van de straat' };
}

/** Zet een doelwit neer, vóór Đức, met een route. */
export function nieuwVolgen(layout: Pick<Layout, 'street'>, vrij: Vrij, duc: { x: number; z: number }, rng: Rng): Volgen {
  const { route, naar } = maakRoute(layout.street, vrij, duc.x, duc.z);
  const a = route[0], b = route[1] ?? route[0];
  const yaw = Math.atan2(b.x - a.x, b.z - a.z);
  const doel = nieuweKijker('doelwit', a.x, a.z, yaw);
  doel.naam = 'Lực';
  doel.k.bereik = 0; // geen kegel tot hij omkijkt
  return {
    doel, route, i: 1, fase: 'lopen', klok: rng.range(OMKIJK_MIN_S, OMKIJK_MAX_S),
    uitZicht: 0, afstand: Math.hypot(a.x - duc.x, a.z - duc.z), uitkomst: null, reden: '', rng, naar,
  };
}

/**
 * Eén stap: lopen of omkijken, en of Đức hem kwijt is. Het draaien zelf en het merken doet
 * stapKijkers (kijkers.ts) met `eigenYaw` en `k.bereik` die hier gezet worden.
 * Geeft de uitkomst als die in deze stap valt.
 */
export function stapVolgen(v: Volgen, duc: { x: number; z: number }, vrij: Vrij, dt: number): Uitkomst {
  if (v.uitkomst) return null;
  const w = v.doel;
  const vooruit = (() => {
    const p = v.route[Math.min(v.i, v.route.length - 1)];
    return Math.atan2(p.x - w.k.x, p.z - w.k.z);
  })();
  // Merkt hij Đức (argwanend), dan blijft hij staan en kijken
  const argwanend = stand(w.m) !== 'rustig';
  v.klok -= dt;
  if (v.fase === 'lopen' && v.klok <= 0) {
    v.fase = 'omkijken';
    v.klok = OMKIJK_S;
    // Pas als hij helemaal is omgedraaid telt de 1,5 s (de draai zie je aankomen, 120°/s)
  } else if (v.fase === 'omkijken') {
    const achter = Math.abs(hoekVerschil(w.k.yaw, w.eigenYaw)) < 0.2;
    if (!achter) v.klok += dt;
    if (v.klok <= 0) v.fase = 'terug';
  } else if (v.fase === 'terug' && Math.abs(hoekVerschil(w.k.yaw, vooruit)) < TERUG_HOEK) {
    v.fase = 'lopen';
    v.klok = v.rng.range(OMKIJK_MIN_S, OMKIJK_MAX_S);
  }
  if (v.fase === 'omkijken') w.eigenYaw = vooruit + Math.PI;
  else w.eigenYaw = vooruit;
  // Alleen als hij omkijkt (of argwanend is) heeft hij een blik
  w.k.bereik = v.fase !== 'lopen' || argwanend ? KEGEL.doelwit.bereik : 0;
  // Lopen: alleen in de fase lopen en als hij niets vermoedt
  if (v.fase === 'lopen' && !argwanend) {
    let rest = DOEL_TEMPO * dt;
    while (rest > 0 && v.i < v.route.length) {
      const p = v.route[v.i];
      const d = Math.hypot(p.x - w.k.x, p.z - w.k.z);
      if (d <= rest) {
        w.k.x = p.x;
        w.k.z = p.z;
        rest -= d;
        v.i++;
      } else {
        w.k.x += ((p.x - w.k.x) / d) * rest;
        w.k.z += ((p.z - w.k.z) / d) * rest;
        rest = 0;
      }
    }
  }
  // Kwijt? Te ver, of te lang achter gevels
  const dx = w.k.x - duc.x, dz = w.k.z - duc.z;
  v.afstand = Math.hypot(dx, dz);
  const zicht = v.afstand < 1e-6 || straal(duc.x, duc.z, Math.atan2(dx, dz), v.afstand, vrij) >= v.afstand - TAST_STAP;
  v.uitZicht = zicht ? 0 : v.uitZicht + dt;
  if (v.afstand > KWIJT_AFSTAND) return eind(v, 'kwijt', `more than ${KWIJT_AFSTAND} m`);
  if (v.uitZicht > KWIJT_S) return eind(v, 'kwijt', `${KWIJT_S} s out of sight`);
  if (v.i >= v.route.length) return eind(v, 'aangekomen', '');
  return null;
}

/** Hij zag Đức (de gebeurtenis gezien uit stapKijkers). */
export function gemerkt(v: Volgen): Uitkomst {
  return v.uitkomst ? null : eind(v, 'gemerkt', '');
}

function eind(v: Volgen, u: Exclude<Uitkomst, null>, reden: string): Uitkomst {
  v.uitkomst = u;
  v.reden = reden;
  return u;
}
