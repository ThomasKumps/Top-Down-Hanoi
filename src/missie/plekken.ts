/**
 * Plekken met een naam voor de missies (hoofdstuk 11): het beginpunt en de doelen van stappen.
 * Puur: hangt alleen af van de vorm van de straat (seed). Mei (11.5, beslist): het hotel van Mark en
 * Jodie, de karaokebar van Lâm bij de opening van Tạ Hiện en het bia hơi-hoekje aan Hàng Bạc.
 */
import type { Layout } from '../world/generate';
import type { Street, Side } from '../world/street';
import { parcelFrame } from '../world/facades';
import { zetOverdracht } from '../npc/overdracht';
import { eetplekken } from '../npc/klanten';
import type { Vrij } from '../npc/zicht';
import { TEMPEL_DEUR, THE_HUC } from '../world/ngocSon';

/**
 * Het meer (hoofdstuk 12, De tempel op het meer): het hotel van het gezelschap ligt zo ver langs
 * Đinh Tiên Hoàng van de brug (m, richting het noorden) aan de kant van de panden (voorstel).
 */
export const MEER_HOTEL = { vanBrug: -45 };

export type Plek = { x: number; z: number; naam: string };

/** Ligging op Hàng Bạc (voorstel): zijstraat, kant, en hoeveel meter naast de opening. */
export const BAR = { zijstraat: 'Tạ Hiện', naast: 3 }; // oostkant van de opening, in de straat zelf
export const BIA = { zijstraat: 'Đinh Liệt', naast: -3 }; // de westhoek van Đinh Liệt, schuin over de bar
export const HOTEL = { zijstraat: 'Mã Mây', naast: -5 }; // westkant van Mã Mây (de backpackersbuurt)
/** Cô Lan (OG, mei): haar chè-kraampje aan het westeinde, waar de nachtmarkt van Hàng Đào begint (voorstel). */
export const COLAN = { zijstraat: 'Hàng Đào / Hàng Ngang', naast: 6 };
/** Juni (17.1): het trà đá-stalletje van Bảo, aan de oostkant van Mã Mây (voorstel 17.5 nr. 13). */
export const TRADA = { zijstraat: 'Mã Mây', naast: 4 };
/** Het bún chả-stalletje: het eetplekje het dichtst bij dit deel van de weg van het hotel naar de bar. */
export const STAL_TUSSEN = 0.55;
/** Zo ver van bar en hotel moet het stalletje minstens liggen (m). */
export const STAL_MIN = 20;

/** Een deuropening: zo dicht mogelijk bij de gevel waar je nog kunt staan, rond positie s. */
export function deurBij(st: Street, vrij: Vrij, s: number, kant: Side): { x: number; z: number } | null {
  for (const ds of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2]) {
    for (let d = st.frontage - 0.3; d > st.halfRoad + 0.5; d -= 0.2) {
      const [x, z] = st.pointAt(s + ds, kant * d);
      if (vrij(x, z)) return { x, z };
    }
  }
  return null;
}

/** Een plek op de stoep vlak bij de rijweg (waar je met een groepje kunt staan), rond s. */
export function stoepBij(st: Street, vrij: Vrij, s: number, kant: Side): { x: number; z: number } | null {
  for (const ds of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1]) {
    for (let d = st.halfRoad + 0.7; d < st.frontage - 0.3; d += 0.2) {
      const [x, z] = st.pointAt(s + ds, kant * d);
      if (vrij(x, z)) return { x, z };
    }
  }
  return null;
}

/** s van een plek naast een zijstraat: rand van de opening plus `naast` meter (teken = richting). */
function naastOpening(st: Street, zijstraat: string, naast: number): { s: number; kant: Side } | null {
  const g = st.def.gaps.find((x) => x.name === zijstraat);
  if (!g) return null;
  return { s: g.s + Math.sign(naast) * (g.width / 2 + Math.abs(naast)), kant: g.side };
}

export function missiePlekken(layout: Pick<Layout, 'street' | 'sidewalk' | 'keys'>, vrij: Vrij): Record<string, Plek> {
  const uit: Record<string, Plek> = {};
  const st = layout.street;
  for (const k of layout.keys) {
    if (k.straat !== st.def.id) continue;
    const [x, , z] = parcelFrame(st, k).world(0, 0, 1.6);
    uit[k.id] = { x, z, naam: k.naamEn };
  }
  // Proefmissie: het eetstalletje het dichtst bij de zilverwinkel en de deur van Lâm (10.4 stap 5)
  const bij = uit.zilverwinkel ?? { x: 0, z: 0 };
  const s = zetOverdracht(layout, vrij, bij, 0);
  if (s) {
    uit.stalletje = { ...s.o.tafel, naam: 'Bún chả stall' };
    uit.deur = { x: s.o.lam.k.x, z: s.o.lam.k.z, naam: "Lâm's door" };
  }
  // Mei: Bún chả en een envelop
  const zet = (id: string, naam: string, w: { zijstraat: string; naast: number }, vind: typeof deurBij) => {
    const o = naastOpening(st, w.zijstraat, w.naast);
    const p = o && vind(st, vrij, o.s, o.kant);
    if (p) uit[id] = { ...p, naam };
  };
  // Het meer: hotel van het gezelschap, de oostkop van de brug en de tempeldeur
  if (st.def.meer?.ngocSon) {
    const [bx, bz] = THE_HUC.a;
    // Vlak vóór de brug op de oever (de brug zelf begint in het park)
    const brug = [0, 0.5, 1, 1.5, 2, 3].map((t) => ({ x: bx + t, z: bz })).find((p) => vrij(p.x, p.z)) ?? { x: bx, z: bz };
    uit.brug = { ...brug, naam: 'Thê Húc Bridge' };
    uit.tempel = { ...TEMPEL_DEUR, naam: 'Ngọc Sơn Temple' };
    const s = st.project(bx, bz).s + MEER_HOTEL.vanBrug;
    const h = deurBij(st, vrij, s, 1);
    if (h) uit.meerhotel = { ...h, naam: "The tourists' hotel" };
  }
  zet('hotel', 'The hotel', HOTEL, deurBij);
  zet('bar', "Lâm's karaoke bar", BAR, deurBij);
  zet('bia', 'Bia hơi corner', BIA, stoepBij);
  zet('colan', "Cô Lan's chè stall", COLAN, stoepBij);
  // Juni (17.1): het stalletje van Bảo en het midden van de achtersteeg
  zet('trada', 'Iced tea stall', TRADA, stoepBij);
  for (const n of st.def.stegen ?? []) {
    const [x, z] = st.pointAt((n.s0 + n.s1) / 2, n.side * (st.frontage + n.diepte));
    if (vrij(x, z)) uit.ngo = { x, z, naam: 'The back alley' };
  }
  const { hotel, bar } = uit;
  if (hotel && bar) {
    const mid = { x: bar.x + (hotel.x - bar.x) * STAL_TUSSEN, z: bar.z + (hotel.z - bar.z) * STAL_TUSSEN };
    const ver = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
    const stal = eetplekken(layout)
      .filter((p) => ver(p, bar) >= STAL_MIN && ver(p, hotel) >= STAL_MIN)
      .sort((a, b) => ver(a, mid) - ver(b, mid))[0];
    if (stal) uit.buncha = { ...stal, naam: 'Bún chả stall' };
  }
  return uit;
}
