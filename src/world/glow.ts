/**
 * Nep-licht (6.1): honderden lampjes, borden en winkels geven geen echt licht, maar krijgen een
 * gloed (een zachte bol eromheen) en een lichtvlek op de grond. Alleen dicht bij de speler komen
 * een paar echte lichtbronnen (zie EchteLichten.tsx). Pure functies; in Node te testen.
 */
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import type { Street } from './street';
import type { KeyBuilding } from './keyBuildings';
import { parcelFrame } from './facades';
import type { PartKind, PartSet, Quat } from './parts';

/** Een gloed of lichtvlek: positie, straal (m) en kleur; `rz` rekt een vlek uit naar het zuiden. */
export type Vlek = { x: number; y: number; z: number; r: number; c: string; rz?: number };
/** Een plek die een echte lichtbron mag krijgen als de speler dichtbij is. */
export type Kandidaat = { x: number; y: number; z: number; c: string; sterkte: number; bereik: number };

export type NepLicht = { gloed: Vlek[]; vlekken: Vlek[]; kandidaten: Kandidaat[] };

/** Vanaf welk lampniveau een soort licht geeft (voorstel): straatlampen eerst, borden later.
 *  Ramen en winkels kiest de gevelgenerator zelf, een voor een. */
export const AAN_VANAF: Partial<Record<PartKind, number>> = { lamp: 0.3, lampion: 0.4, lampje: 0.35, bord: 0.5 };

// Maten (voorstel)
export const GLOED = {
  lamp: 1.5, // straal van de gloed rond een straatlamp
  lampVlek: 4.5, // lichtvlek onder een straatlamp
  lampion: 0.55,
  lampionVlek: 1.4,
  bordFactor: 0.45, // gloed = grootste maat van het bord × factor
  bordVlek: 2.2,
  winkelVlek: 0.65, // lichtvlek voor een open winkel = breedte × factor
};

/** Lokale +z (uit de gevel) na draaiing met q. */
function naarBuiten(q: Quat): [number, number] {
  const [x, y, z, w] = q;
  return [2 * (x * z + w * y), 1 - 2 * (x * x + y * y)];
}

/** Gedimd: vlekken zijn zachter dan de bron zelf (menging met nachtasfalt). */
const dim = (c: string, t: number) => mix(c, STAD.asfalt, t);
/** Straatlantaarns geven oranje licht (6.1): lampkleur gemengd met bia hơi-geel. */
const LANTAARN = mix(STAD.lamp, PALETTE.familie.hoofd, 0.55);

export function nepLicht(parts: PartSet, lampen: number): NepLicht {
  const gloed: Vlek[] = [], vlekken: Vlek[] = [], kandidaten: Kandidaat[] = [];
  const aan = (k: PartKind) => lampen > 0 && lampen >= (AAN_VANAF[k] ?? 0);
  if (aan('lamp')) {
    for (const it of parts.lamp ?? []) {
      const [x, y, z] = it.p;
      gloed.push({ x, y, z, r: GLOED.lamp, c: LANTAARN });
      vlekken.push({ x, y: 0, z, r: GLOED.lampVlek, c: dim(LANTAARN, 0.2) });
      kandidaten.push({ x, y: y - 0.3, z, c: LANTAARN, sterkte: 9, bereik: 10 });
    }
  }
  if (aan('lampion')) {
    for (const it of parts.lampion ?? []) {
      const [x, y, z] = it.p;
      gloed.push({ x, y, z, r: GLOED.lampion, c: it.c });
      vlekken.push({ x, y: 0, z, r: GLOED.lampionVlek, c: dim(it.c, 0.55) });
    }
  }
  if (aan('lampje')) {
    for (const it of parts.lampje ?? []) {
      const [x, y, z] = it.p;
      gloed.push({ x, y, z, r: 0.3, c: it.c });
    }
  }
  if (aan('bord')) {
    for (const it of parts.bord ?? []) {
      const [x, y, z] = it.p;
      const [nx, nz] = naarBuiten(it.q);
      gloed.push({ x: x + nx * 0.3, y, z: z + nz * 0.3, r: Math.max(...it.s) * GLOED.bordFactor, c: dim(it.c, 0.35) });
      vlekken.push({ x: x + nx * 1.6, y: 0, z: z + nz * 1.6, r: GLOED.bordVlek, c: dim(it.c, 0.5) });
    }
  }
  // Open winkels: het licht valt naar buiten op de stoep
  for (const it of parts.openingLicht ?? []) {
    const [x, , z] = it.p;
    const [nx, nz] = naarBuiten(it.q);
    vlekken.push({ x: x + nx * 1.3, y: 0, z: z + nz * 1.3, r: it.s[0] * GLOED.winkelVlek + 0.8, c: dim(STAD.raamLicht, 0.35) });
  }
  return { gloed, vlekken, kandidaten };
}

/** De lichten van de sleutelpanden (wereldcoördinaten), voor gloed en echte lichtbronnen. */
export function sleutelLichten(street: Street, keys: readonly KeyBuilding[]): Kandidaat[] {
  const out: Kandidaat[] = [];
  for (const k of keys) {
    if (k.straat !== street.def.id) continue;
    const f = parcelFrame(street, k);
    if (k.id === 'zilverwinkel') {
      const [x, y, z] = f.world(0, 2, 1.5);
      out.push({ x, y, z, c: PALETTE.familie.hoofd, sterkte: 6, bereik: 7 });
    } else if (k.id === 'apotheek') {
      // Tl-wit uit de winkel: het felste licht aan het westeinde 's nachts (17.2)
      const [x, y, z] = f.world(0, 2.2, 1.4);
      out.push({ x, y, z, c: mix(PALETTE.ziekenhuis.accent, PALETTE.ziekenhuis.hoofd, 0.35), sterkte: 6, bereik: 7 });
    } else if (k.id === 'familiehuis') {
      const [x, y, z] = f.world(0.2, 1.7, 1.2);
      out.push({ x, y, z, c: mix(PALETTE.familie.hoofd, PALETTE.westerlingen.hoofd, 0.35), sterkte: 4, bereik: 6 });
    }
  }
  return out;
}

/** De n dichtstbijzijnde kandidaten (stabiel bij gelijke afstand). */
export function dichtstbij(k: readonly Kandidaat[], x: number, z: number, n: number): Kandidaat[] {
  return k
    .map((c, i) => ({ c, i, d: (c.x - x) ** 2 + (c.z - z) ** 2 }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .slice(0, n)
    .map((e) => e.c);
}

/** Een plek die 's nachts verlicht is (hoofdstuk 10: "onder een lamp ziet iedereen alles"). */
export type Lichtplek = { x: number; z: number; r: number };
/** Volle licht tot dit deel van de straal, daarna aflopend tot 0 aan de rand (voorstel). */
export const LICHT_KERN = 0.6;

/**
 * De lichtplekken van de straat: de vlek onder elke straatlamp (zelfde plek als in sidewalk.ts)
 * en het licht voor de sleutelpanden. Hangt alleen af van de vorm (seed), niet van dag/nacht.
 */
export function lichtplekken(street: Street, poles: readonly { side: number; s: number }[], keys: readonly KeyBuilding[]): Lichtplek[] {
  const uit: Lichtplek[] = poles.map((p) => {
    const [x, z] = street.pointAt(p.s, p.side * (street.halfRoad - 0.6));
    return { x, z, r: GLOED.lampVlek };
  });
  for (const k of sleutelLichten(street, keys)) uit.push({ x: k.x, z: k.z, r: 3 });
  return uit;
}

/** Hoe verlicht (x, z) is door de lichtplekken: 1 in de kern, 0 erbuiten. */
export function inLicht(plekken: readonly Lichtplek[], x: number, z: number): number {
  let best = 0;
  for (const p of plekken) {
    const d = Math.hypot(p.x - x, p.z - z) / p.r;
    if (d >= 1) continue;
    best = Math.max(best, d <= LICHT_KERN ? 1 : (1 - d) / (1 - LICHT_KERN));
    if (best >= 1) break;
  }
  return best;
}

/** Het licht op (x, z) bij dit lampniveau: de straatlampen branden pas vanaf `AAN_VANAF.lamp`. */
export function lichtVan(plekken: readonly Lichtplek[], lampen: number, x: number, z: number): number {
  return lampen >= (AAN_VANAF.lamp ?? 0) ? inLicht(plekken, x, z) : 0;
}
