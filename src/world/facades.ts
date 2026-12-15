/**
 * Gevelgenerator (3.1). Verdeelt elke straatrand in percelen en kiest per perceel met een
 * vaste seed breedte, hoogte, gelijkvloers, bovenverdiepingen, kleur en uithangbord.
 *
 * Belangrijk voor het determinisme: ALLE trekkingen gebeuren altijd, ongeacht dag/nacht of
 * jubileumniveau. Die instellingen bepalen alleen hoe de trekkingen gebruikt worden. Zo
 * verandert de straat niet van vorm als je in het testpaneel nacht of jubileum aanzet.
 */
import { maxDiepte } from './ngo';
import { createRng, type Rng } from '../core/rng';
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import { lampNiveau, type WorldSettings } from '../core/settings';
import { Street, type Side } from './street';
import { LocalFrame, box, rod, type PartSet } from './parts';
import { zoneAt } from './zones';

/** Regels uit de tabel in 3.1 (voorstel). */
export const GEVEL = {
  breedteMin: 3,
  breedteMax: 5,
  diepteMin: 15,
  diepteMax: 30,
  verdiepingMin: 2,
  verdiepingMax: 5,
  verdiepingHoogte: 3,
  kansTerugwijkend: 0.25,
  terugwijking: 2,
  /** Ruimte die aan het begin en einde van de straat vrij blijft voor de kruising. */
  hoekMarge: 1.5,
  kansBalkon: 0.45,
  kansLuiken: 0.5,
  kansAirco: 0.4,
  kansPlanten: 0.3,
  kansWas: 0.25,
  kansBord: 0.8,
  kansVerticaalBord: 0.3,
  kansLuifel: 0.35,
  /** Kans dat een rolluik van een open winkel 's nachts dicht is. */
  kansNachtDichtWinkel: 0.8,
  kansNachtDichtEetstal: 0.3,
  kansRaamLichtNacht: 0.45,
  kansWatertank: 0.6,
  kansAntenne: 0.35,
} as const;

export type GroundType = 'winkel' | 'rolluik' | 'eetstal';

export type Floor = {
  balkon: boolean;
  luiken: boolean;
  airco: boolean;
  planten: boolean;
  was: boolean;
  ramen: number;
  /** Trekking voor verlicht raam 's nachts. */
  lichtRol: number;
};

export type Parcel = {
  id: string;
  side: Side;
  /** Begin en breedte langs de straat. */
  s0: number;
  width: number;
  depth: number;
  floors: number;
  terugwijkend: boolean;
  color: string;
  ground: GroundType;
  /** Trekking om te bepalen of het rolluik 's nachts dicht is. */
  nachtRol: number;
  luifel: boolean;
  bord: null | { verticaal: boolean; color: string; blokjes: number; vertKant: -1 | 1 };
  upper: Floor[];
  dak: { tank: boolean; tankX: number; antenne: boolean };
  /** Trekking voor jubileumvlaggen. */
  vlagRol: number;
  /** Startindex in de kleuren van de koopwaar. */
  blokjesIndex: number;
  /** Kleurwereld van de zone waarin het perceel ligt (voor accentkleuren). */
  wereld: string | null;
};

/** Stuk straatrand dat niet gegenereerd wordt (sleutelpanden). */
export type Reserved = { side: Side; s0: number; s1: number };

export function generateParcels(street: Street, seed: number, reserved: readonly Reserved[] = []): Parcel[] {
  const parcels: Parcel[] = [];
  // Aan het meer staan alleen aan kant +1 panden; kant −1 is park en water
  for (const side of street.def.meer ? ([1] as const) : ([1, -1] as const)) {
    const rng = createRng(seed).fork(`gevels:${street.def.id}:${side}`);
    let s: number = GEVEL.hoekMarge;
    let n = 0;
    const end = street.length - GEVEL.hoekMarge;
    while (s < end - GEVEL.breedteMin) {
      let w = rng.range(GEVEL.breedteMin, GEVEL.breedteMax);
      // Laatste perceel: de rest opvullen of oprekken in plaats van een smal stukje te laten.
      if (end - (s + w) < GEVEL.breedteMin) w = Math.min(end - s, GEVEL.breedteMax + 1.5);
      const blocked = !street.isFree(side, s, s + w) || reserved.some((r) => r.side === side && s + w > r.s0 && s < r.s1);
      if (blocked) {
        // Verder schuiven tot voorbij de opening of het sleutelpand.
        const nextFree = Math.min(
          ...street.def.gaps.filter((g) => g.side === side && g.s + g.width / 2 > s).map((g) => g.s + g.width / 2 + 0.3),
          ...reserved.filter((r) => r.side === side && r.s1 > s).map((r) => r.s1),
          end,
        );
        // Opvullen tot aan de opening als er genoeg plaats is.
        const nextBlock = Math.min(
          ...street.def.gaps.filter((g) => g.side === side && g.s - g.width / 2 > s).map((g) => g.s - g.width / 2 - 0.3),
          ...reserved.filter((r) => r.side === side && r.s0 >= s).map((r) => r.s0),
        );
        if (nextBlock - s >= GEVEL.breedteMin * 0.8 && nextBlock - s < GEVEL.breedteMax + 1.5) {
          parcels.push(makeParcel(rng, street, side, s, nextBlock - s, n++));
        }
        s = Math.max(nextFree, s + 0.5);
        continue;
      }
      parcels.push(makeParcel(rng, street, side, s, w, n++));
      s += w;
    }
  }
  return parcels;
}

function makeParcel(rng: Rng, street: Street, side: Side, s0: number, width: number, n: number): Parcel {
  const floors = rng.int(GEVEL.verdiepingMin, GEVEL.verdiepingMax);
  const groundRoll = rng.next();
  const ground: GroundType = groundRoll < 0.5 ? 'winkel' : groundRoll < 0.8 ? 'rolluik' : 'eetstal';
  const menger = rng.pick(STAD.gevelMengers);
  const color = mix(STAD.gevelBasis, menger, rng.range(0.05, menger === PALETTE.stad.basis ? 0.22 : 0.4));
  const upper: Floor[] = [];
  for (let i = 1; i < floors; i++) {
    upper.push({
      balkon: rng.chance(GEVEL.kansBalkon),
      luiken: rng.chance(GEVEL.kansLuiken),
      airco: rng.chance(GEVEL.kansAirco),
      planten: rng.chance(GEVEL.kansPlanten),
      was: rng.chance(GEVEL.kansWas),
      ramen: width > 4 ? rng.int(1, 2) : 1,
      lichtRol: rng.next(),
    });
  }
  const hasBord = rng.chance(GEVEL.kansBord);
  const verticaal = rng.chance(GEVEL.kansVerticaalBord);
  const bordColor = rng.pick(STAD.bord);
  const blokjes = rng.int(2, 4);
  const vertKant = rng.chance(0.5) ? 1 : -1;
  const [x, z] = street.pointAt(s0 + width / 2, 0);
  const zone = zoneAt(x, z, street.def.id);
  return {
    id: `${street.def.id}:${side}:${n}`,
    side,
    s0,
    width,
    // Achter een achtersteeg (17.1) ondieper; de trekking gebeurt altijd
    depth: Math.min(rng.range(GEVEL.diepteMin, GEVEL.diepteMax), maxDiepte(street.def.stegen, side, s0, s0 + width)),
    floors,
    terugwijkend: floors >= 3 && rng.chance(GEVEL.kansTerugwijkend),
    color,
    ground,
    nachtRol: rng.next(),
    luifel: rng.chance(GEVEL.kansLuifel),
    bord: hasBord ? { verticaal, color: bordColor, blokjes, vertKant } : null,
    upper,
    dak: { tank: rng.chance(GEVEL.kansWatertank), tankX: rng.range(-0.3, 0.3), antenne: rng.chance(GEVEL.kansAntenne) },
    vlagRol: rng.next(),
    blokjesIndex: rng.int(0, 9),
    wereld: zone?.wereld ?? null,
  };
}

/** Is het gelijkvloers open (geen rolluik dicht)? */
export function isOpen(p: Parcel, s: WorldSettings): boolean {
  if (p.ground === 'rolluik') return false;
  if (!s.nacht) return true;
  const kans = p.ground === 'eetstal' ? GEVEL.kansNachtDichtEetstal : GEVEL.kansNachtDichtWinkel;
  return p.nachtRol >= kans;
}

/** Krijgt dit perceel een jubileumvlag? Niveau 1 = één vlag per straat, 5 = bijna overal. */
export function hasFlag(p: Parcel, all: readonly Parcel[], s: WorldSettings): boolean {
  if (s.jubileum === 0) return false;
  if (s.jubileum === 1) {
    // De ene vlag hangt aan het perceel met de laagste trekking.
    let min = all[0];
    for (const q of all) if (q.vlagRol < min.vlagRol) min = q;
    return p === min;
  }
  return p.vlagRol < ((s.jubileum - 1) / 4) * 0.85;
}

/** Frame van een perceel: oorsprong midden onderaan de gevel, lokale +z naar de straat. */
export function parcelFrame(street: Street, p: { side: Side; s0: number; width: number }): LocalFrame {
  const f = street.frameAt(p.s0 + p.width / 2);
  const d = p.side * street.frontage;
  // Gevel kijkt naar de straat: −side · normaal.
  const fx = -p.side * f.nx;
  const fz = -p.side * f.nz;
  return new LocalFrame(f.x + f.nx * d, f.z + f.nz * d, Math.atan2(fx, fz));
}

const H = GEVEL.verdiepingHoogte;

/** Zet percelen om in onderdelen voor InstancedMesh. */
export function facadeParts(street: Street, parcels: readonly Parcel[], s: WorldSettings): PartSet {
  const lampen = lampNiveau(s);
  const set: PartSet = {};
  for (const p of parcels) {
    const f = parcelFrame(street, p);
    const w = p.width - 0.08; // smalle naad tussen panden, zodat je de percelen leest
    const accent = p.wereld ? (PALETTE as Record<string, { accent: string }>)[p.wereld]?.accent : undefined;
    const vol = p.terugwijkend ? p.floors - 1 : p.floors;
    const h = vol * H;

    // Volume en dak
    box(set, 'gevel', f, [0, h / 2, -p.depth / 2], [w, h, p.depth], p.color);
    box(set, 'dak', f, [0, h + 0.06, -p.depth / 2], [w - 0.15, 0.12, p.depth - 0.15], mix(p.color, STAD.dak, 0.6));
    if (p.terugwijkend) {
      const d2 = p.depth - GEVEL.terugwijking;
      box(set, 'gevel', f, [0, h + H / 2, -GEVEL.terugwijking - d2 / 2], [w, H, d2], mix(p.color, STAD.gevelBasis, 0.4));
      box(set, 'dak', f, [0, h + H + 0.06, -GEVEL.terugwijking - d2 / 2], [w - 0.15, 0.12, d2 - 0.15], STAD.dak);
      // Reling op het terras van de terugwijkende verdieping
      box(set, 'reling', f, [0, h + 0.5, -0.05], [w, 0.9, 0.06], STAD.reling);
    }
    const dakH = p.floors * H;

    // Gelijkvloers
    const open = isOpen(p, s);
    const ow = w - 0.6;
    if (open) {
      // Winkels gaan bij valavond een voor een aan (de trekking bepaalt wanneer)
      const winkelLicht = lampen > 0 && lampen >= 0.15 + 0.6 * p.nachtRol;
      box(set, winkelLicht ? 'openingLicht' : 'opening', f, [0, 1.25, 0.02], [ow, 2.5, 0.06], winkelLicht ? STAD.raamLicht : STAD.opening);
      if (p.ground === 'winkel') {
        // Koopwaar vooraan in de winkel
        const n = Math.max(2, Math.floor(ow / 0.9));
        for (let i = 0; i < n; i++) {
          const lx = -ow / 2 + (i + 0.5) * (ow / n);
          box(set, 'koopwaar', f, [lx, 0.45, 0.35], [ow / n - 0.15, 0.9, 0.6], STAD.koopwaar[(i + p.floors + p.blokjesIndex) % STAD.koopwaar.length]);
        }
      }
    } else {
      box(set, 'rolluik', f, [0, 1.25, 0.03], [ow, 2.5, 0.06], accent && p.nachtRol < 0.3 ? accent : STAD.rolluik);
    }
    if (p.luifel && p.ground !== 'rolluik') {
      // Niveau 5: de hele wijk rood en geel, ook de luifels
      const luifel = s.jubileum === 5 ? (p.vlagRol < 0.5 ? STAD.vlag : STAD.ster) : accent && p.vlagRol > 0.5 ? accent : STAD.luik;
      box(set, 'luifel', f, [0, 2.75, 0.55], [w - 0.2, 0.06, 1.1], luifel);
    }

    // Uithangbord
    if (p.bord) {
      const bc = accent && p.nachtRol > 0.5 ? accent : p.bord.color;
      if (p.bord.verticaal) {
        const lx = p.bord.vertKant * (w / 2 - 0.3);
        box(set, 'bord', f, [lx, 4.3, 0.45], [0.12, 2.4, 0.7], bc);
        for (let i = 0; i < p.bord.blokjes; i++) {
          box(set, 'bordBlokje', f, [lx, 5.2 - i * 0.55, 0.45], [0.16, 0.35, 0.45], STAD.bordBlokje[i % 2 === 0 ? 0 : 1]);
        }
      } else {
        const bw = w * 0.85;
        box(set, 'bord', f, [0, 3.2, 0.12], [bw, 0.7, 0.12], bc);
        for (let i = 0; i < p.bord.blokjes; i++) {
          const bx = -bw / 2 + ((i + 0.5) * bw) / p.bord.blokjes;
          box(set, 'bordBlokje', f, [bx, 3.2, 0.2], [(bw / p.bord.blokjes) * 0.6, 0.3, 0.04], STAD.bordBlokje[p.bord.blokjes % 2]);
        }
      }
    }

    // Bovenverdiepingen
    p.upper.forEach((fl, idx) => {
      const i = idx + 1;
      if (p.terugwijkend && i === p.floors - 1) return; // de terugwijkende verdieping heeft geen gevelversiering
      const y0 = i * H;
      const lit = fl.lichtRol < GEVEL.kansRaamLichtNacht * lampen;
      const rw = fl.ramen === 2 ? w * 0.3 : w * 0.45;
      for (let r = 0; r < fl.ramen; r++) {
        const lx = fl.ramen === 2 ? (r === 0 ? -w / 4 : w / 4) : 0;
        box(set, lit ? 'raamLicht' : 'raam', f, [lx, y0 + 1.5, 0.02], [rw, 1.8, 0.05], lit ? STAD.raamLicht : STAD.raam);
        if (fl.luiken) {
          box(set, 'luik', f, [lx - rw / 2 - 0.2, y0 + 1.5, 0.06], [0.35, 1.9, 0.06], STAD.luik);
          box(set, 'luik', f, [lx + rw / 2 + 0.2, y0 + 1.5, 0.06], [0.35, 1.9, 0.06], STAD.luik);
        }
      }
      if (fl.balkon) {
        // Balkonvloer iets boven de verdiepingslijn, zodat het uithangbord eronder vrij blijft.
        box(set, 'balkon', f, [0, y0 + 0.75, 0.45], [w - 0.4, 0.2, 0.9], STAD.balkon);
        box(set, 'reling', f, [0, y0 + 1.3, 0.88], [w - 0.4, 0.9, 0.05], STAD.reling);
        if (fl.planten) {
          for (const lx of [-w / 2 + 0.6, w / 2 - 0.6]) {
            box(set, 'pot', f, [lx, y0 + 1.05, 0.6], [0.35, 0.4, 0.35], STAD.pot);
            box(set, 'plant', f, [lx, y0 + 1.5, 0.6], [0.6, 0.55, 0.6], STAD.plant);
          }
        }
        if (fl.was) {
          const n = 3 + (i % 2);
          for (let k = 0; k < n; k++) {
            const lx = -w / 2 + 0.6 + (k * (w - 1.2)) / (n - 1);
            box(set, 'was', f, [lx, y0 + 2.2, 0.75], [0.5, 0.7, 0.04], STAD.was[(k + i) % STAD.was.length]);
          }
        }
      } else if (fl.planten) {
        box(set, 'plant', f, [w / 2 - 0.5, y0 + 0.4, 0.25], [0.5, 0.45, 0.45], STAD.plant);
      }
      if (fl.airco) {
        const lx = (i % 2 === 0 ? 1 : -1) * (w / 2 - 0.55);
        box(set, 'airco', f, [lx, y0 + 2.5, 0.2], [0.8, 0.5, 0.35], STAD.airco);
      }
    });

    // Dak: watertank en antenne
    if (p.dak.tank) {
      box(set, 'tank', f, [p.dak.tankX * w, dakH + 0.6, -p.depth * 0.35], [1.0, 1.1, 1.0], STAD.tank);
    }
    if (p.dak.antenne) {
      box(set, 'antenne', f, [-p.dak.tankX * w, dakH + 1.2, -p.depth * 0.6], [0.06, 2.4, 0.06], STAD.antenne);
    }

    // Jubileumvlag aan de eerste verdieping
    if (hasFlag(p, parcels, s)) {
      const lx = (p.side === 1 ? 1 : -1) * (w / 2 - 0.4);
      const a = f.world(lx, 4.2, 0.1);
      const b = f.world(lx, 5.3, 1.3);
      rod(set, 'vlagstok', a, b, 0.05, STAD.antenne);
      box(set, 'vlag', f, [lx + 0.45, 5.0, 1.1], [0.9, 0.6, 0.03], STAD.vlag);
      box(set, 'ster', f, [lx + 0.45, 5.0, 1.12], [0.22, 0.22, 0.03], STAD.ster);
    }
  }
  return set;
}
