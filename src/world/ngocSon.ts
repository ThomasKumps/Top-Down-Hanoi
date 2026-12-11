/**
 * Đền Ngọc Sơn en wat erbij hoort (hoofdstuk 12, stap 1b): de rode brug Thê Húc, de poort Đài
 * Nghiên aan de oever, de poort Đắc Nguyệt op het eiland, de tempel (drie zalen achter elkaar),
 * het paviljoen Trấn Ba en Tháp Bút op zijn heuveltje. Geen generator maar vaste bouwwerken,
 * zoals de sleutelpanden; pure functies voor onderdelen en botsers.
 *
 * Plaats en maat uit OpenStreetMap (© OpenStreetMap-bijdragers, ODbL), opgehaald 11 dec. 2026:
 * brug way 9566542 (footway, layer 1) en 1526333993 (building=bridge), tempel 178995262
 * (height 12), Đình Trấn Ba 178995271 (building=roof), Tháp Bút 1580455261 (heuvel) en
 * 1580455262 (toren), poort node 11304581188 (barrier=gate). Meters rond 21.0306 N, 105.8528 E.
 * De indeling van de zalen, de hoogtes en de vormen zijn een vereenvoudiging (voorstel).
 */
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import { LocalFrame, box, push, rod, type PartSet } from './parts';
import type { Obb } from './collision';

export type Brug = { a: readonly [number, number]; b: readonly [number, number]; breedte: number };

/** Cầu Thê Húc: van de oever (oost) naar het eiland (west), iets langer dan in OSM zodat beide uiteinden op het droge liggen. */
export const THE_HUC: Brug = { a: [27.6, -16.7], b: [-28.6, -21.4], breedte: 3.4 };

/** Draaiing van het tempelcomplex (de oostgevel in OSM loopt 8,4° uit het noorden). */
const TEMPEL_YAW = 0.147;
/** Midden van het tempelcomplex; lokaal +z = zuid (de voorkant), +x = oost. */
const TEMPEL = new LocalFrame(-44, -14, TEMPEL_YAW);
const TRAN_BA = new LocalFrame(-38.7, 12.2, TEMPEL_YAW);
const THAP_BUT = { x: 61, z: -3.1 };

/** Zalen van de tempel: midden (lokaal), breedte, diepte, hoogte van de muren (voorstel). */
const ZALEN = [
  { naam: 'hậu cung', lx: 0, lz: -11, b: 8, d: 5, h: 3.4 },
  { naam: 'chính điện', lx: 0, lz: -4, b: 21, d: 7, h: 4.4 },
  { naam: 'bái đường', lx: 0, lz: 5.5, b: 23, d: 7.5, h: 4.2 },
] as const;
/** Veranda met rode zuilen vóór de voorste zaal; het midden blijft vrij voor de deur. */
const VERANDA = 2.2;
/** Binnenhof tussen de middelste en de voorste zaal (lokaal). */
const HOF_X = 10.3;
const HOF_Z = 0.6;
const ZUILEN_X = [-9.8, -7, -4.2, -1.4, 1.4, 4.2, 7, 9.8];

const KLEUR = {
  brug: mix(PALETTE.jubileum.hoofd, PALETTE.oudeGarde.accent, 0.4),
  muur: mix(PALETTE.familie.hoofd, PALETTE.stad.hoofd, 0.55),
  dak: mix(PALETTE.oudeGarde.basis, PALETTE.stad.basis, 0.35),
  zuil: PALETTE.oudeGarde.accent,
  sier: PALETTE.macht.accent,
  steen: mix(PALETTE.oudeGarde.hoofd, PALETTE.stad.hoofd, 0.35),
  heuvel: mix(PALETTE.westerlingen.basis, PALETTE.oudeGarde.basis, 0.35),
  deur: mix(PALETTE.oudeGarde.accent, PALETTE.stad.basis, 0.45),
};

/** Waar de tempelwachter staat en Đức hem aanspreekt (stap 5): vóór de deur van de voorste zaal. */
export const TEMPEL_DEUR = (() => {
  const [x, , z] = TEMPEL.world(0, 0, ZALEN[2].lz + ZALEN[2].d / 2 + VERANDA - 0.6);
  return { x, z };
})();

/** De tempelwachter (12.1): onder de veranda, iets naast de deur, met zijn gezicht naar het plein. */
export const TEMPEL_WACHTER = (() => {
  const [x, , z] = TEMPEL.world(0.8, 0, ZALEN[2].lz + ZALEN[2].d / 2 + 0.7);
  return { x, z, yaw: TEMPEL_YAW };
})();

/** Rechthoek (als Obb) waar geen bomen komen: bebouwing en geplaveide pleinen, plus de brug. */
export function ngocSonVrij(): Obb[] {
  const [bx, bz, bhx, bhz, byaw] = brugKader(THE_HUC);
  const [px, , pz] = TEMPEL.world(0, 0, 1);
  return [
    { x: px, z: pz, hx: 15, hz: 15, yaw: TEMPEL_YAW },
    { x: TRAN_BA.x, z: TRAN_BA.z, hx: 6.5, hz: 7, yaw: TEMPEL_YAW },
    { x: bx, z: bz, hx: bhx + 3, hz: bhz + 2, yaw: byaw },
    { x: THAP_BUT.x, z: THAP_BUT.z, hx: 7, hz: 7, yaw: 0 },
  ];
}

/** Middelpunt, halve lengte, halve breedte en yaw van de brug (lokale x = dwars, z = langs). */
function brugKader(b: Brug): [number, number, number, number, number] {
  const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1];
  return [(b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2, b.breedte / 2, Math.hypot(dx, dz) / 2, Math.atan2(dx, dz)];
}

/** Dak in drie lagen dozen: overstek, schild, nok met sieraden; hoeken iets opgewipt. */
function dak(set: PartSet, f: LocalFrame, lx: number, lz: number, b: number, d: number, y: number) {
  box(set, 'tempel', f, [lx, y + 0.15, lz], [b + 1.8, 0.3, d + 1.8], KLEUR.dak);
  box(set, 'tempel', f, [lx, y + 0.75, lz], [b + 0.6, 0.9, d * 0.72], KLEUR.dak);
  box(set, 'tempel', f, [lx, y + 1.35, lz], [b - 0.4, 0.35, 0.55], KLEUR.dak);
  for (const sx of [-1, 1]) {
    box(set, 'tempel', f, [lx + sx * (b / 2 - 0.2), y + 1.7, lz], [0.35, 0.5, 0.35], KLEUR.sier);
    for (const sz of [-1, 1]) box(set, 'tempel', f, [lx + sx * (b / 2 + 0.85), y + 0.42, lz + sz * (d / 2 + 0.85)], [0.35, 0.35, 0.35], KLEUR.dak);
  }
}

export function ngocSonParts(): PartSet {
  const set: PartSet = {};

  // ——— Cầu Thê Húc: dek, leuningen met palen, lampjes op elke derde paal ———
  const [bx, bz, , bhl, byaw] = brugKader(THE_HUC);
  const bf = new LocalFrame(bx, bz, byaw);
  const hw = THE_HUC.breedte / 2;
  box(set, 'brug', bf, [0, 0.05, 0], [THE_HUC.breedte, 0.2, bhl * 2], KLEUR.brug);
  let n = 0;
  for (const sx of [-1, 1]) {
    box(set, 'brug', bf, [sx * (hw - 0.08), 0.95, 0], [0.12, 0.1, bhl * 2], KLEUR.brug);
    box(set, 'brug', bf, [sx * (hw - 0.08), 0.5, 0], [0.06, 0.06, bhl * 2], KLEUR.brug);
    for (let t = -bhl; t <= bhl + 0.01; t += 1.9) {
      box(set, 'brug', bf, [sx * (hw - 0.08), 0.5, t], [0.14, 1.0, 0.14], KLEUR.brug);
      if (n++ % 3 === 0) {
        const [x, , z] = bf.world(sx * (hw - 0.08), 0, t);
        push(set, 'lamp', { p: [x, 1.12, z], q: [0, 0, 0, 1], s: [0.2, 0.2, 0.2], c: STAD.lamp });
      }
    }
    // Pijlers in het water
    for (let t = -bhl + 3; t < bhl - 2; t += 4.6) {
      const [x, , z] = bf.world(sx * (hw - 0.4), 0, t);
      rod(set, 'zuil', [x, -0.4, z], [x, 0, z], 0.35, KLEUR.brug);
    }
  }

  // ——— Poort Đài Nghiên aan de oever en Đắc Nguyệt op het eiland ———
  for (const [eind, hoog] of [[THE_HUC.a, false], [THE_HUC.b, true]] as const) {
    const pf = new LocalFrame(eind[0], eind[1], byaw);
    const kolom = hoog ? 1.3 : 0.7;
    const h = hoog ? 3.6 : 3;
    for (const sx of [-1, 1]) box(set, 'tempel', pf, [sx * (hw + kolom / 2 - 0.1), h / 2, 0], [kolom, h, kolom], hoog ? KLEUR.muur : KLEUR.steen);
    box(set, 'tempel', pf, [0, h + 0.3, 0], [THE_HUC.breedte + kolom * 2, 0.6, kolom], hoog ? KLEUR.muur : KLEUR.steen);
    if (hoog) {
      // Đắc Nguyệt: een bovenverdieping met dak
      box(set, 'tempel', pf, [0, h + 1.5, 0], [THE_HUC.breedte + 1, 1.8, 2.2], KLEUR.muur);
      box(set, 'tempel', pf, [0, h + 1.5, 1.12], [1.2, 0.9, 0.05], KLEUR.deur);
      dak(set, pf, 0, 0, THE_HUC.breedte + 1, 2.2, h + 2.4);
    } else {
      // Đài Nghiên: de inktsteen boven op de poort
      box(set, 'tempel', pf, [0, h + 0.85, 0], [1.4, 0.5, 0.9], KLEUR.steen);
    }
  }

  // ——— Đền Ngọc Sơn: plein, drie zalen, veranda met rode zuilen ———
  box(set, 'vloer', TEMPEL, [0, 0.02, 1], [28, 0.04, 28], STAD.pad);
  for (const z of ZALEN) {
    box(set, 'tempel', TEMPEL, [z.lx, 0.2, z.lz], [z.b + 0.8, 0.4, z.d + 0.8], KLEUR.steen);
    box(set, 'tempel', TEMPEL, [z.lx, z.h / 2, z.lz], [z.b, z.h, z.d], KLEUR.muur);
    dak(set, TEMPEL, z.lx, z.lz, z.b, z.d, z.h);
  }
  // Muurtjes die het binnenhof tussen de zalen afsluiten
  for (const sx of [-1, 1]) box(set, 'tempel', TEMPEL, [sx * HOF_X, 1.4, HOF_Z], [0.5, 2.8, 2.6], KLEUR.muur);
  const voor = ZALEN[2];
  const vz = voor.lz + voor.d / 2;
  // Deuren in de voorgevel
  for (const dx of [-6, 0, 6]) box(set, 'tempel', TEMPEL, [dx, 1.3, vz + 0.03], [dx === 0 ? 2 : 1.4, 2.6, 0.08], KLEUR.deur);
  // Veranda: dak op zuilen vóór de zaal
  for (const lx of ZUILEN_X) {
    const [x, , z] = TEMPEL.world(lx, 0, vz + VERANDA - 0.3);
    rod(set, 'zuil', [x, 0, z], [x, voor.h - 0.4, z], 0.34, KLEUR.zuil);
  }
  box(set, 'tempel', TEMPEL, [0, voor.h - 0.2, vz + VERANDA / 2], [voor.b + 0.6, 0.3, VERANDA + 0.6], KLEUR.dak);
  // Wierookvat op het plein
  const [wx, , wz] = TEMPEL.world(0, 0, vz + VERANDA + 3.2);
  rod(set, 'zuil', [wx, 0, wz], [wx, 0.9, wz], 0.9, KLEUR.sier);
  rod(set, 'zuil', [wx, 0.9, wz], [wx, 1.05, wz], 1.1, KLEUR.sier);

  // ——— Đình Trấn Ba: open paviljoen op acht zuilen ———
  box(set, 'tempel', TRAN_BA, [0, 0.15, 0], [8.2, 0.3, 9.2], KLEUR.steen);
  for (const lx of [-3.6, 0, 3.6]) {
    for (const lz of [-4.1, 0, 4.1]) {
      if (lx === 0 && lz === 0) continue;
      const [x, , z] = TRAN_BA.world(lx, 0, lz);
      rod(set, 'zuil', [x, 0.3, z], [x, 3.4, z], 0.3, KLEUR.zuil);
    }
  }
  dak(set, TRAN_BA, 0, 0, 7.4, 8.4, 3.4);

  // ——— Tháp Bút op Núi Độc Tôn ———
  const { x: tx, z: tz } = THAP_BUT;
  push(set, 'heuvel', { p: [tx, -0.6, tz], q: [0, 0, 0, 1], s: [10, 5.2, 10], c: KLEUR.heuvel });
  let y = 1.8, w = 1.9;
  for (let i = 0; i < 5; i++) {
    push(set, 'toren', { p: [tx, y + 0.6, tz], q: [0, 0, 0, 1], s: [w, 1.2, w], c: KLEUR.steen });
    push(set, 'toren', { p: [tx, y + 1.25, tz], q: [0, 0, 0, 1], s: [w + 0.3, 0.12, w + 0.3], c: KLEUR.steen });
    y += 1.3;
    w -= 0.2;
  }
  // De punt van het penseel
  push(set, 'toren', { p: [tx, y + 0.8, tz], q: [0, 0, 0, 1], s: [0.35, 1.6, 0.35], c: KLEUR.steen });
  return set;
}

/** Botsers: zalen, zuilen, poorten, het paviljoen en de heuvel van Tháp Bút. */
export function ngocSonBotsers(): Obb[] {
  const uit: Obb[] = [];
  const obb = (f: LocalFrame, lx: number, lz: number, hx: number, hz: number) => {
    const [x, , z] = f.world(lx, 0, lz);
    uit.push({ x, z, hx, hz, yaw: f.yaw });
  };
  for (const z of ZALEN) obb(TEMPEL, z.lx, z.lz, z.b / 2 + 0.3, z.d / 2 + 0.3);
  for (const sx of [-1, 1]) obb(TEMPEL, sx * HOF_X, HOF_Z, 0.35, 1.4);
  const voor = ZALEN[2];
  for (const lx of ZUILEN_X) obb(TEMPEL, lx, voor.lz + voor.d / 2 + VERANDA - 0.3, 0.17, 0.17);
  obb(TEMPEL, 0, voor.lz + voor.d / 2 + VERANDA + 3.2, 0.5, 0.5);
  for (const lx of [-3.6, 0, 3.6]) for (const lz of [-4.1, 0, 4.1]) if (lx || lz) obb(TRAN_BA, lx, lz, 0.15, 0.15);
  const [, , , , byaw] = brugKader(THE_HUC);
  const hw = THE_HUC.breedte / 2;
  for (const [eind, kolom] of [[THE_HUC.a, 0.7], [THE_HUC.b, 1.3]] as const) {
    const pf = new LocalFrame(eind[0], eind[1], byaw);
    for (const sx of [-1, 1]) obb(pf, sx * (hw + kolom / 2 - 0.1), 0, kolom / 2, kolom / 2);
  }
  uit.push({ x: THAP_BUT.x, z: THAP_BUT.z, hx: 3.9, hz: 3.9, yaw: Math.PI / 4 });
  uit.push({ x: THAP_BUT.x, z: THAP_BUT.z, hx: 3.9, hz: 3.9, yaw: 0 });
  return uit;
}
