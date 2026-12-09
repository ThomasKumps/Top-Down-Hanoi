/**
 * Jubileumversiering (6.1): 1000 jaar Thăng Long – Hà Nội. Het niveau (0–5) bepaalt wat er hangt:
 *
 * | 1 mei       | hier en daar een vlag (facades.ts: hasFlag)
 * | 2 juni/juli | een vlag aan elke paar panden; vanaf juli de eerste spandoeken over de straat
 * | 3 augustus  | lampjessnoeren over de hoofdstraten
 * | 4 september | lampionnen (sidewalk.ts) en bloemstukken
 * | 5 oktober   | de hele wijk rood en geel: vlaggetjeslijnen langs elke gevel, rode en gele luifels,
 *                 vuurwerk 's nachts (Fireworks.tsx)
 *
 * Pure functie; alle trekkingen gebeuren altijd, het niveau bepaalt alleen wat getekend wordt.
 */
import { mix } from '../core/color';
import { createRng } from '../core/rng';
import { PALETTE, STAD } from '../core/palette';
import type { WorldSettings } from '../core/settings';
import type { Street } from './street';
import { parcelFrame, type Parcel } from './facades';
import { box, push, rod, type PartSet } from './parts';
import { sagPoints } from './sidewalk';

const ROOD = PALETTE.jubileum.hoofd;
const GEEL = PALETTE.jubileum.accent;
const WARM = mix(PALETTE.jubileum.accent, PALETTE.westerlingen.hoofd, 0.45);

/** De tekst op elk spandoek (beslist, 6.1): leesbaar, zodat de deadline zichtbaar wordt. */
export const SPANDOEK_TEKST = 'Kỷ niệm 1000 năm Thăng Long – Hà Nội';
// Voorstel
export const SPANDOEK = { lengte: 16, hoogte: 1.5, y: 4.6, kantel: 0.35 };
/** Het doek hangt aan touwen over de straat, net voor de noordgevels: zo bedekt het de bovenverdieping,
 *  niet de winkels en mensen beneden (voorstel). */
const VOOR_GEVEL = 0.7;
const doekD = (street: Street) => street.frontage - VOOR_GEVEL;
const SPANDOEK_AFSTAND: Record<number, number> = { 2: 150, 3: 110, 4: 80, 5: 55 };
const LAMPJES_AFSTAND: Record<number, number> = { 3: 20, 4: 14, 5: 10 };
const JULI = 2;

/** Versieringsniveau per maand, mei … oktober (tabel 6.1). */
export const JUBILEUM_PER_MAAND = [1, 2, 2, 3, 4, 5] as const;

/** Het niveau dat geldt: vast gezet in het testpaneel, of volgens de maand. */
export function jubileumNiveau(s: Pick<WorldSettings, 'jubileum' | 'jubileumVast'>, maand: number): WorldSettings['jubileum'] {
  return s.jubileumVast ? s.jubileum : JUBILEUM_PER_MAAND[Math.max(0, Math.min(5, maand))];
}

export type Spandoek = { x: number; y: number; z: number; yaw: number; lengte: number; hoogte: number };

/** Hangen er spandoeken? Vanaf niveau 3, of op niveau 2 vanaf juli (de eerste spandoeken). */
export function heeftSpandoeken(s: WorldSettings): boolean {
  return s.jubileum >= 3 || (s.jubileum === 2 && (s.maand ?? 0) >= JULI);
}

/** Spandoeken boven de straat, in de lengte (leesbaar vanuit de camera in het zuiden). */
export function spandoeken(street: Street, s: WorldSettings): Spandoek[] {
  if (!heeftSpandoeken(s)) return [];
  const stap = SPANDOEK_AFSTAND[Math.max(2, s.jubileum)];
  const lengte = Math.min(SPANDOEK.lengte, street.length - 10);
  const out: Spandoek[] = [];
  for (let sm = Math.min(40, street.length / 2); sm <= street.length - lengte / 2 - 4; sm += stap) {
    const f = street.frameAt(sm);
    // Net voor de noordgevels; de tekst kijkt naar het zuiden (naar de camera)
    const d = doekD(street);
    out.push({
      x: f.x + f.nx * d,
      y: SPANDOEK.y,
      z: f.z + f.nz * d,
      yaw: Math.atan2(-f.nx, -f.nz),
      lengte,
      hoogte: SPANDOEK.hoogte,
    });
  }
  return out;
}

export function jubileumParts(street: Street, parcels: readonly Parcel[], s: WorldSettings): PartSet {
  const set: PartSet = {};
  const rng = createRng(s.seed).fork(`jubileum:${street.def.id}`);
  const rollen = Array.from({ length: 256 }, () => rng.next());
  const rol = (i: number) => rollen[i % rollen.length];
  const fr = street.frontage;

  // Touwen van de spandoeken naar de gevels aan beide kanten
  for (const b of spandoeken(street, s)) {
    const { s: sm } = street.project(b.x, b.z);
    for (const e of [-1, 1]) {
      const se = sm + (e * b.lengte) / 2;
      const [ex, ez] = street.pointAt(se, doekD(street));
      for (const kant of [1, -1]) {
        const [gx, gz] = street.pointAt(se, kant * fr);
        rod(set, 'draad', [ex, b.y + b.hoogte / 2, ez], [gx, b.y + 1.2, gz], 0.025, STAD.draad);
      }
    }
  }

  // Lampjessnoeren over de hoofdstraten (niveau 3+); niet in het spoorsteegje
  if (s.jubileum >= 3 && street.def.soort !== 'spoor') {
    const stap = LAMPJES_AFSTAND[s.jubileum];
    let k = 0;
    for (let ss = 6 + stap / 2; ss < street.length - 6; ss += stap) {
      if (!street.isFree(1, ss - 1, ss + 1) || !street.isFree(-1, ss - 1, ss + 1)) continue;
      const [ax, az] = street.pointAt(ss, fr);
      const [bx, bz] = street.pointAt(ss - 1.5, -fr);
      const pts = sagPoints([ax, 5.6, az], [bx, 5.6, bz], 0.5 + rol(k) * 0.4, 24);
      for (let i = 0; i < pts.length - 1; i++) rod(set, 'draad', pts[i], pts[i + 1], 0.02, STAD.draad);
      pts.slice(1, -1).forEach((pt, i) => {
        push(set, 'lampje', { p: [pt[0], pt[1] - 0.12, pt[2]], q: [0, 0, 0, 1], s: [0.14, 0.17, 0.14], c: (i + k) % 4 === 0 ? ROOD : WARM });
      });
      k++;
    }
  }

  parcels.forEach((p, i) => {
    const f = parcelFrame(street, p);
    const w = p.width;
    // Bloemstukken voor gesloten panden (niveau 4+): een bak met rode en gele bloemen
    if (s.jubileum >= 4 && p.ground === 'rolluik' && rol(i * 3 + 1) < (s.jubileum === 4 ? 0.4 : 0.85)) {
      box(set, 'bloembak', f, [0, 0.3, 0.45], [Math.min(1.6, w - 0.6), 0.6, 0.5], mix(ROOD, PALETTE.stad.basis, 0.35));
      const n = 5;
      for (let j = 0; j < n; j++) {
        const lx = (j - (n - 1) / 2) * (Math.min(1.6, w - 0.6) / n);
        box(set, 'bloem', f, [lx, 0.72 + (j % 2) * 0.08, 0.45], [0.32, 0.3, 0.32], (j + i) % 2 === 0 ? ROOD : GEEL);
      }
    }
    // Vlaggetjeslijnen langs elke gevel (niveau 5)
    if (s.jubileum === 5) {
      const n = Math.max(3, Math.floor((w - 0.4) / 0.42));
      for (let j = 0; j < n; j++) {
        const lx = -w / 2 + 0.2 + (j + 0.5) * ((w - 0.4) / n);
        const doorhang = Math.sin(((j + 0.5) / n) * Math.PI) * 0.25;
        box(set, 'vlaggetje', f, [lx, 3.95 - doorhang, 0.18], [0.24, 0.3, 0.02], j % 2 === 0 ? ROOD : GEEL);
      }
    }
  });
  return set;
}
