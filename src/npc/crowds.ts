/**
 * Stilstaande groepjes (5.4 punt 8): eters op krukjes, verkopers en klanten bij kraampjes,
 * schakers met toeschouwers. Ze komen uit de stoepindeling, dus ze zitten waar de krukjes staan.
 * Hoeveel er zijn volgt de drukte van het uur (eters). Pure data zonder three.js.
 */
import { createRng } from '../core/rng';
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import type { Layout } from '../world/generate';
import { curbFrame } from '../world/sidewalk';

export type Houding = 'zit' | 'staat';
export type Soort = 'eter' | 'verkoper' | 'klant' | 'schaker' | 'kijker';

export type Zitter = {
  x: number;
  z: number;
  yaw: number;
  houding: Houding;
  soort: Soort;
  /** Actief als rol < drukte (vaste trekking, zodat ze geleidelijk komen en gaan). */
  rol: number;
  shirt: string;
  broek: string;
  huid: string;
  lengte: number;
  /** Fase voor kleine bewegingen (eten, zetten). */
  fase: number;
  /** Bia hơi op de rails (spoorsteegje): plek op het spoor en plek tegen de gevel als de trein komt. */
  spoor?: { x0: number; z0: number; yaw0: number; x1: number; z1: number; yaw1: number };
};

/** Een schaakbord op een krukje tussen twee spelers. */
export type Bord = { x: number; z: number; yaw: number };

export type Groepjes = { mensen: Zitter[]; borden: Bord[] };

const P = PALETTE;
const SHIRT = [P.stad.hoofd, P.stad.accent, P.familie.accent, P.oudeGarde.basis, P.ziekenhuis.basis, P.westerlingen.hoofd, P.familie.basis, P.oudeGarde.hoofd];
const BROEK = [P.stad.basis, STAD.jeans, P.oudeGarde.basis, P.ziekenhuis.basis];
const HUID = [STAD.huid, mix(STAD.huid, P.oudeGarde.basis, 0.25)];
export const ZITTER_STRAAL = 0.28;

export function generateCrowds(layout: Layout, seed: number): Groepjes {
  const rng = createRng(seed).fork('groepjes');
  const st = layout.street;
  const mensen: Zitter[] = [];
  const borden: Bord[] = [];
  const mens = (x: number, z: number, yaw: number, houding: Houding, soort: Soort, rol: number) =>
    mensen.push({
      x, z, yaw, houding, soort, rol,
      shirt: rng.pick(SHIRT), broek: rng.pick(BROEK), huid: rng.pick(HUID),
      lengte: rng.range(1.5, 1.75), fase: rng.range(0, 6.28),
    });
  for (const it of layout.sidewalk.items) {
    if (it.s < 1 || it.s > st.length - 1) continue;
    const f = curbFrame(st, it.side, it.s, it.d);
    if (it.type === 'spoorkrukjes') {
      // Bia hơi op de rails: eters rond het tafeltje; voor de trein staan ze op tegen de gevel
      const [cx, cz] = st.pointAt(it.s, it.off);
      for (let i = 0; i < it.n; i++) {
        const a = (i / it.n) * Math.PI * 2;
        const [x0, z0] = st.pointAt(it.s + Math.cos(a) * 0.62, it.off + Math.sin(a) * 0.48);
        const [x1, z1] = st.pointAt(it.s + 0.9 + i * 0.55, it.naar * (st.frontage - 0.35));
        const yaw0 = Math.atan2(cx - x0, cz - z0);
        const yaw1 = Math.atan2(cx - x1, cz - z1);
        mens(x0, z0, yaw0, 'zit', 'eter', rng.next());
        mensen[mensen.length - 1].spoor = { x0, z0, yaw0, x1, z1, yaw1 };
      }
      continue;
    }
    if (it.type === 'krukjes') {
      const [cx, , cz] = f.world(0, 0, 0);
      if (!it.tafel && it.n >= 2) {
        // Schakers: twee tegenover elkaar, bord ertussen, soms toeschouwers
        for (const a of [0, Math.PI]) {
          const [x, , z] = f.world(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.48);
          mens(x, z, Math.atan2(cx - x, cz - z), 'zit', 'schaker', rng.range(0, 0.15));
        }
        borden.push({ x: cx, z: cz, yaw: f.yaw });
        for (let k = 0; k < 2; k++) {
          const [x, , z] = f.world(rng.range(-0.5, 0.5), 0, -0.85 - k * 0.1);
          if (rng.chance(0.7)) mens(x, z, Math.atan2(cx - x, cz - z), 'staat', 'kijker', rng.range(0.2, 0.9));
        }
        continue;
      }
      // Eters: één per krukje, rond het tafeltje, naar het midden gekeerd
      for (let i = 0; i < it.n; i++) {
        const a = (i / it.n) * Math.PI * 2;
        const [x, , z] = f.world(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.48);
        mens(x, z, Math.atan2(cx - x, cz - z), 'zit', 'eter', rng.next());
      }
    } else if (it.type === 'kraam') {
      // Verkoper achter de kraam (gevelkant), klanten aan de straatkant
      const [vx, , vz] = f.world(rng.range(-0.3, 0.3), 0, -0.75);
      mens(vx, vz, f.yaw, 'staat', 'verkoper', 0.02);
      for (let k = 0; k < 2; k++) {
        const [x, , z] = f.world(-0.45 + k * 0.9 + rng.range(-0.15, 0.15), 0, 0.75);
        mens(x, z, f.yaw + Math.PI, 'staat', 'klant', rng.range(0.1, 1));
      }
    }
  }
  return { mensen, borden };
}

/** De trein komt: wie op de rails zit, staat op en gaat tegen de gevel staan (k = 0…1). */
export function ruimSpoorOp(g: Groepjes, k: number) {
  const e = k * k * (3 - 2 * k);
  for (const m of g.mensen) {
    const sp = m.spoor;
    if (!sp) continue;
    m.x = sp.x0 + (sp.x1 - sp.x0) * e;
    m.z = sp.z0 + (sp.z1 - sp.z0) * e;
    m.houding = k > 0.08 ? 'staat' : 'zit';
    m.yaw = k > 0.08 ? sp.yaw1 : sp.yaw0;
  }
}

/** Đức (of een andere cirkel) niet door zittende mensen laten lopen. */
export function duwWeg(g: Groepjes, drukte: number, x: number, z: number, r: number): [number, number] {
  for (const m of g.mensen) {
    if (m.rol >= drukte) continue;
    const dx = x - m.x, dz = z - m.z;
    if (Math.abs(dx) > 1 || Math.abs(dz) > 1) continue;
    const d = Math.hypot(dx, dz);
    const min = r + ZITTER_STRAAL;
    if (d < min && d > 1e-6) {
      x += (dx / d) * (min - d);
      z += (dz / d) * (min - d);
    }
  }
  return [x, z];
}
