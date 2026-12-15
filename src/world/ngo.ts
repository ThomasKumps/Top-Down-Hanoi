/**
 * De achtersteeg (ngõ, hoofdstuk 17.1): een smalle gang achter de zuidrij van Hàng Bạc, van een
 * nieuw steegje bij s ≈ 95 naar Đinh Liệt. De omweg om de controlepost van de koerierklus.
 * Puur: maten, de diepte van de panden ervoor, de aankleding (onderdelen + botsers) en het water.
 *
 * Zicht: de camera kijkt vanuit het zuiden. Wat ten zuiden van de steeg staat, zou haar bedekken;
 * daarom eerst een lage muur, dan een strook erfjes en pas daarachter lage schuurtjes.
 */
import { createRng } from '../core/rng';
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import type { Achtersteeg, Street } from './street';
import { box, LocalFrame, rod, type PartSet } from './parts';
import type { Obb, Circle } from './collision';

const P = PALETTE;

/** Voorstel (17.5 nr. 3): ligging en maten van de ngõ achter de zuidrij van Hàng Bạc. */
export const NGO: Omit<Achtersteeg, 'side'> & { side: -1 } = {
  naam: 'ngõ',
  side: -1,
  s0: 95,
  s1: 144.6,
  diepte: 14,
  breedte: 2.4,
};
/** Hoogte van de muur langs de zuidkant van de steeg (laag: de camera kijkt eroverheen). */
export const MUUR_HOOGTE = 1.0;
/** Strook erfjes tussen de muur en de schuurtjes. */
export const ERF = 1.6;
/** Schuurtjes achter de erfjes: diepte en hoogte. */
export const SCHUUR = { diepte: 4, hoogte: [2.2, 3.0] as const, breedte: [3, 5.5] as const };
/** Wat er in de steeg staat: om de zoveel meter één ding (voorstel). */
export const SPUL_AFSTAND = [6, 9] as const;
/** Zoveel blijft er altijd vrij om door te rijden (m). */
export const VRIJ = 1.4;
/** Bij zware regen: hoogste waterstand (m) en vertraging (17.5 nr. 3). */
export const NGO_WATER_MAX = 0.14;
export const NGO_TRAAG = { lopen: 0.6, rijden: 0.4 } as const;
/** Vanaf deze waterstand (fractie van de hoogste) remt het water. */
export const NGO_NAT_VANAF = 0.3;

export const KLEUR = {
  vloer: mix(STAD.steegVloer, P.ziekenhuis.basis, 0.25),
  muur: mix(STAD.gevelBasis, P.ziekenhuis.basis, 0.45),
  muurRand: mix(STAD.gevelBasis, P.stad.basis, 0.35),
  schuur: [mix(STAD.gevelBasis, P.familie.accent, 0.25), mix(STAD.gevelBasis, P.ziekenhuis.basis, 0.5), mix(STAD.gevelBasis, P.familie.basis, 0.25)] as const,
  golfplaat: mix(P.ziekenhuis.basis, P.familie.basis, 0.3),
  peertje: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.35),
  pan: mix(P.oudeGarde.hoofd, P.stad.basis, 0.4),
  vuur: P.familie.hoofd,
};

/** Afstand van de gevellijn tot de noordrand (kant van de straat) en de zuidrand van de steeg. */
export function steegRanden(n: Achtersteeg): { binnen: number; buiten: number } {
  return { binnen: n.diepte - n.breedte / 2, buiten: n.diepte + n.breedte / 2 };
}

/** Het steegje dat vanaf de straat naar het westeinde van de ngõ loopt (een opening in de gevelrij). */
export function steegjeNaarNgo(n: Achtersteeg) {
  return { side: n.side, s: n.s0, width: n.breedte, name: n.naam, diepte: steegRanden(n).buiten };
}

/** Panden vóór de steeg worden ondieper, zodat de steeg erachter past. */
export function maxDiepte(stegen: readonly Achtersteeg[] | undefined, side: number, s0: number, s1: number): number {
  let m = Infinity;
  for (const n of stegen ?? []) {
    if (n.side !== side || s1 <= n.s0 - n.breedte || s0 >= n.s1) continue;
    m = Math.min(m, steegRanden(n).binnen);
  }
  return m;
}

/** Ligt (s, d) in de steeg (met marge r)? d = zijdelings vanaf de as, zoals Street.project. */
export function inSteeg(street: Street, n: Achtersteeg, s: number, d: number, r = 0): boolean {
  const { binnen, buiten } = steegRanden(n);
  const dd = d * n.side - street.frontage;
  return s >= n.s0 - n.breedte / 2 + r && s <= n.s1 - r && dd >= binnen + r && dd <= buiten - r;
}

/** Dichtstbijzijnde punt (s, d) in de steeg. */
export function klemInSteeg(street: Street, n: Achtersteeg, s: number, d: number, r: number): [number, number] {
  const { binnen, buiten } = steegRanden(n);
  const cs = Math.max(n.s0 - n.breedte / 2 + r, Math.min(n.s1 - r, s));
  const dd = Math.max(binnen + r, Math.min(buiten - r, d * n.side - street.frontage));
  return [cs, n.side * (street.frontage + dd)];
}

/** Waterstand in de steeg (m) bij dit weer: groeit met hoe nat het is en hoe zwaar de bui. */
export function ngoPeil(w: { nat: number; zwaarte: number }): number {
  return NGO_WATER_MAX * w.nat * w.zwaarte;
}

/** Vertraging door het water (1 = geen). */
export function ngoRem(w: { nat: number; zwaarte: number }, rijdt: boolean): number {
  const f = ngoPeil(w) / NGO_WATER_MAX;
  if (f < NGO_NAT_VANAF) return 1;
  const t = Math.min(1, (f - NGO_NAT_VANAF) / (1 - NGO_NAT_VANAF));
  const min = rijdt ? NGO_TRAAG.rijden : NGO_TRAAG.lopen;
  return 1 - (1 - min) * t;
}

export type NgoSpul = { soort: 'was' | 'krukjes' | 'scooter' | 'kook' | 'emmers'; s: number; kant: 1 | -1 };
export type NgoIndeling = {
  steeg: Achtersteeg;
  spul: NgoSpul[];
  /** Het peertje boven een deur (s). */
  peertje: number;
  /** Schuurtjes [s0, s1, hoogte, kleur]. */
  schuren: { s0: number; s1: number; h: number; c: string }[];
};

/**
 * Wat er in de steeg staat. Afwisselend tegen de noordmuur (kant +1, de achtergevels) en de lage
 * zuidmuur (kant −1). De waslijnen hangen erboven en houden niemand tegen.
 */
export function ngoIndeling(street: Street, n: Achtersteeg, seed: number, eindS: number): NgoIndeling {
  const rng = createRng(seed).fork(`ngo:${street.def.id}:${n.s0}`);
  const spul: NgoSpul[] = [];
  const soorten: NgoSpul['soort'][] = ['was', 'krukjes', 'scooter', 'kook', 'emmers', 'was', 'krukjes'];
  let s = n.s0 + 4 + rng.range(0, 2);
  let k: 1 | -1 = rng.chance(0.5) ? 1 : -1;
  let i = rng.int(0, soorten.length - 1);
  while (s < eindS - 3) {
    spul.push({ soort: soorten[i % soorten.length], s, kant: k });
    i++;
    k = (k === 1 ? -1 : 1) as 1 | -1;
    s += rng.range(...SPUL_AFSTAND);
  }
  const peertje = n.s0 + (eindS - n.s0) * rng.range(0.35, 0.65);
  const schuren: NgoIndeling['schuren'] = [];
  let a = n.s0 - n.breedte / 2 - 1;
  while (a < eindS) {
    const w = Math.min(rng.range(...SCHUUR.breedte), eindS - a);
    schuren.push({ s0: a, s1: a + w, h: rng.range(...SCHUUR.hoogte), c: rng.pick(KLEUR.schuur) });
    a += w;
  }
  return { steeg: n, spul, peertje, schuren };
}

/** Frame op (s, afstand achter de gevellijn), lokale z wijst naar de straat, x langs de straat. */
function frame(street: Street, n: Achtersteeg, s: number, achter: number): LocalFrame {
  const f = street.frameAt(Math.max(0, Math.min(street.length, s)));
  const off = n.side * (street.frontage + achter);
  return new LocalFrame(f.x + f.nx * off, f.z + f.nz * off, Math.atan2(-n.side * f.nx, -n.side * f.nz));
}

/** Botsers en trage zones van de aankleding. */
export function ngoBotsers(street: Street, ind: NgoIndeling): { boxes: Obb[]; slow: Circle[] } {
  const n = ind.steeg;
  const boxes: Obb[] = [];
  const slow: Circle[] = [];
  const vrijRand = (n.breedte - VRIJ) / 2; // zoveel mag iets de steeg in steken
  for (const it of ind.spul) {
    // kant +1 = tegen de achtergevels (dicht bij de straat), −1 = tegen de lage muur
    const achter = it.kant === 1 ? steegRanden(n).binnen + vrijRand / 2 : steegRanden(n).buiten - vrijRand / 2;
    const f = frame(street, n, it.s, achter);
    if (it.soort === 'scooter') boxes.push({ x: f.x, z: f.z, hx: 0.75, hz: vrijRand / 2, yaw: f.yaw });
    else if (it.soort === 'kook' || it.soort === 'emmers') boxes.push({ x: f.x, z: f.z, hx: 0.4, hz: vrijRand / 2, yaw: f.yaw });
    else if (it.soort === 'krukjes') slow.push({ x: f.x, z: f.z, r: 0.8 });
  }
  return { boxes, slow };
}

/** Onderdelen: vloer zit in StreetGround; hier de muur, de schuurtjes en de aankleding. */
export function ngoParts(street: Street, ind: NgoIndeling): PartSet {
  const set: PartSet = {};
  const n = ind.steeg;
  const { binnen, buiten } = steegRanden(n);
  const vrijRand = (n.breedte - VRIJ) / 2;
  // De lage muur langs de zuidkant, in stukken zodat hij de bocht volgt
  for (const sch of ind.schuren) {
    const sm = (sch.s0 + sch.s1) / 2, w = sch.s1 - sch.s0;
    const fm = frame(street, n, sm, buiten + 0.1);
    box(set, 'gevel', fm, [0, MUUR_HOOGTE / 2, 0], [w, MUUR_HOOGTE, 0.2], KLEUR.muur);
    box(set, 'dak', fm, [0, MUUR_HOOGTE + 0.04, 0], [w, 0.08, 0.26], KLEUR.muurRand);
    // Schuurtje met golfplaat, iets schuin aflopend naar het zuiden
    const fs = frame(street, n, sm, buiten + 0.2 + ERF + SCHUUR.diepte / 2);
    box(set, 'gevel', fs, [0, sch.h / 2, 0], [w - 0.1, sch.h, SCHUUR.diepte], sch.c);
    box(set, 'dak', fs, [0, sch.h + 0.05, 0], [w + 0.1, 0.1, SCHUUR.diepte + 0.4], KLEUR.golfplaat);
    // Een deurtje in de muur
    box(set, 'opening', fm, [0, MUUR_HOOGTE / 2 - 0.05, 0.11], [0.7, MUUR_HOOGTE - 0.1, 0.03], STAD.opening);
  }
  // Achterkant van de panden vóór de steeg: deuren met een richel
  for (const it of ind.spul) {
    const kant = it.kant === 1 ? binnen + vrijRand / 2 : buiten - vrijRand / 2;
    const f = frame(street, n, it.s, kant);
    switch (it.soort) {
      case 'was': {
        // Een waslijn dwars over de steeg op 2,3 m
        const a = frame(street, n, it.s, binnen), b = frame(street, n, it.s + 0.6, buiten);
        rod(set, 'draad', [a.x, 2.3, a.z], [b.x, 2.3, b.z], 0.02, STAD.draad);
        for (let j = 0; j < 3; j++) {
          const t = 0.2 + j * 0.3;
          const fx = frame(street, n, it.s + 0.6 * t, binnen + (buiten - binnen) * t);
          box(set, 'was', fx, [0, 1.95, 0], [0.45, 0.6, 0.03], STAD.was[(j + Math.round(it.s)) % STAD.was.length], Math.PI / 2);
        }
        break;
      }
      case 'krukjes':
        for (const [dx, dz] of [[-0.3, 0], [0.25, 0.1], [0, -0.05]] as const) {
          box(set, 'kruk', f, [dx, 0.15, dz * vrijRand], [0.26, 0.3, 0.26], STAD.kruk[Math.abs(Math.round(it.s * 3)) % STAD.kruk.length]);
        }
        break;
      case 'scooter':
        box(set, 'scooterLijf', f, [0, 0.42, 0], [1.5, 0.42, 0.34], STAD.scooter[Math.abs(Math.round(it.s)) % STAD.scooter.length]);
        box(set, 'zadel', f, [-0.2, 0.68, 0], [0.6, 0.1, 0.3], STAD.zadel);
        for (const x of [0.62, -0.62]) rod(set, 'wiel', f.world(x, 0.22, -0.05), f.world(x, 0.22, 0.05), 0.42, STAD.wiel);
        break;
      case 'kook':
        // Een gasbrander met een pan, een krukje en een tafeltje
        box(set, 'tafeltje', f, [0, 0.2, 0], [0.5, 0.4, 0.4], KLEUR.pan);
        box(set, 'koopwaar', f, [0, 0.47, 0], [0.32, 0.14, 0.32], KLEUR.pan);
        box(set, 'koopwaar', f, [0, 0.41, 0], [0.18, 0.02, 0.18], KLEUR.vuur);
        box(set, 'kruk', f, [0.55, 0.15, 0], [0.26, 0.3, 0.26], STAD.kruk[0]);
        break;
      case 'emmers':
        for (const dx of [-0.25, 0.1, 0.4]) box(set, 'pot', f, [dx, 0.2, 0], [0.32, 0.4, 0.32], dx > 0.2 ? STAD.kruk[1] : STAD.kruk[0]);
        break;
    }
  }
  // Achtergevels: kleine ramen en hier en daar een airco
  const rr = createRng(Math.round(ind.peertje * 1000)).fork('achtergevel');
  for (let s = n.s0 + 1.5; s < (ind.schuren.at(-1)?.s1 ?? n.s1) - 1; s += rr.range(2.6, 4)) {
    const f = frame(street, n, s, binnen + 0.03);
    for (const y of [1.7, 4.9, 8.1]) {
      if (!rr.chance(0.6)) continue;
      box(set, 'raam', f, [0, y, 0], [0.8, 0.9, 0.05], STAD.raam);
      if (y > 2 && rr.chance(0.25)) box(set, 'airco', f, [0.7, y - 0.3, -0.2], [0.7, 0.45, 0.35], STAD.airco);
    }
  }
  // Het peertje boven een deur in de achtergevel
  const fp = frame(street, n, ind.peertje, binnen + 0.25);
  box(set, 'opening', frame(street, n, ind.peertje, binnen + 0.02), [0, 1.05, 0], [0.9, 2.1, 0.04], STAD.opening);
  box(set, 'peertje', fp, [0, 2.45, 0], [0.16, 0.16, 0.16], KLEUR.peertje);
  return set;
}
