/**
 * Voetgangers op de stoep (4.1 en 1.6): buurtbewoners en toeristen uit een generator,
 * met willekeurige lengte en kleding uit een palet per groep, met of zonder helm of rugzak.
 * Ze wandelen langs de stoep, blijven soms staan, draaien om bij een obstakel en gaan opzij
 * als je claxonneert. Pure simulatie zonder three.js.
 */
import { createRng, type Rng } from '../core/rng';
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import type { Layout } from '../world/generate';
import type { Colliders } from '../world/collision';
import { CLAXON_BEREIK } from '../game/horn';

export const VOETGANGER_STRAAL = 0.25;
/** Grens voor de telefoon (5.1, voorstel): hooguit 80 lopende figuren. */
export const AANTAL_VOETGANGERS = 80;
/** Voetgangers verschijnen en verdwijnen alleen buiten deze afstand (geen plotse sprongen in beeld). */
export const WISSEL_AFSTAND = 24;

export type Groep = 'buurt' | 'toerist';

export type Ped = {
  x: number;
  z: number;
  yaw: number;
  /** Looprichting langs de straat: +1 naar het oosten, −1 naar het westen. */
  dir: 1 | -1;
  /** Gewenste zijdelingse positie (d) op de stoep. */
  lane: number;
  side: 1 | -1;
  speed: number;
  /** gevallen: ligt even op de grond na een aanrijding; schelden: staat op en scheldt. */
  state: 'lopen' | 'staan' | 'opzij' | 'gevallen' | 'schelden';
  timer: number;
  /** Hoe lang al bijna niet vooruit (s). */
  vast: number;
  /** Uitwijkrichting bij de claxon. */
  ox: number;
  oz: number;
  phase: number;
  groep: Groep;
  lengte: number;
  shirt: string;
  broek: string;
  huid: string;
  helm: string | null;
  rugzak: string | null;
  /** Loopt langs de rand van de rijweg (de stoep staat vol scooters, 5.4 punt 8). */
  rijweg: boolean;
  /** Doet mee volgens de drukte van het uur? */
  actief: boolean;
  /** Vaste trekking: actief als rol < drukte. */
  rol: number;
};

const P = PALETTE;
const KLEDING: Record<Groep, readonly string[]> = {
  buurt: [P.stad.hoofd, P.stad.accent, P.familie.accent, P.oudeGarde.basis, P.ziekenhuis.basis, P.westerlingen.hoofd, P.familie.basis],
  toerist: [P.westerlingen.hoofd, P.familie.hoofd, P.ziekenhuis.hoofd, P.stad.accent, P.westerlingen.basis],
};
const BROEK = [P.stad.basis, STAD.jeans, P.oudeGarde.basis, P.ziekenhuis.basis];
const HUID_BUURT = [STAD.huid, mix(STAD.huid, P.oudeGarde.basis, 0.25)];
const HUID_TOERIST = [mix(STAD.huid, P.westerlingen.hoofd, 0.45), mix(STAD.huid, P.jubileum.hoofd, 0.2)];

/** Voorstel: dit deel van de voetgangers loopt op de rand van de rijweg. */
export const DEEL_OP_RIJWEG = 0.3;

function band(layout: Layout): [number, number] {
  const st = layout.street;
  return [st.halfRoad + 0.45, st.frontage - 0.4];
}

/** Zijdelingse band (|d|) waarin deze voetganger loopt. */
function bandVan(layout: Layout, p: { rijweg: boolean }): [number, number] {
  const hr = layout.street.halfRoad;
  return p.rijweg ? [hr - 1.3, hr - 0.4] : band(layout);
}

export function spawnPedestrians(layout: Layout, seed: number, n = AANTAL_VOETGANGERS): Ped[] {
  const rng = createRng(seed).fork('voetgangers');
  const st = layout.street;
  const [d0, d1] = band(layout);
  const peds: Ped[] = [];
  for (let i = 0; i < n; i++) {
    const groep: Groep = rng.chance(0.3) ? 'toerist' : 'buurt';
    const side = rng.chance(0.5) ? 1 : -1;
    const s = rng.range(4, st.length - 4);
    const rijweg = rng.chance(DEEL_OP_RIJWEG);
    const [l0, l1] = rijweg ? bandVan(layout, { rijweg }) : [d0, d1];
    const lane = rng.range(l0, l1);
    const [x, z] = st.pointAt(s, side * lane);
    const dir = rng.chance(0.5) ? 1 : -1;
    peds.push({
      x, z, yaw: 0, dir, lane, side,
      speed: groep === 'toerist' ? rng.range(0.8, 1.2) : rng.range(1.0, 1.5),
      state: rng.chance(0.25) ? 'staan' : 'lopen',
      timer: rng.range(0.5, 4),
      vast: 0, ox: 0, oz: 0,
      phase: rng.range(0, 6.28),
      groep,
      lengte: groep === 'toerist' ? rng.range(1.62, 1.9) : rng.range(1.5, 1.75),
      shirt: rng.pick(KLEDING[groep]),
      broek: rng.pick(BROEK),
      huid: rng.pick(groep === 'toerist' ? HUID_TOERIST : HUID_BUURT),
      helm: groep === 'buurt' && rng.chance(0.3) ? rng.pick([STAD.helm, P.westerlingen.hoofd, P.familie.accent]) : null,
      rugzak: groep === 'toerist' && rng.chance(0.7) ? rng.pick([P.stad.accent, P.familie.basis, P.stad.basis]) : null,
      actief: true,
      rijweg,
      rol: (i + 0.5) / n,
    });
  }
  return peds;
}

export type Speler = { x: number; z: number; fx: number; fz: number; straal: number };

/** Claxon: wie binnen bereik en voor je is, gaat opzij (weg van je rijlijn, naar de gevel). */
export function hornBlast(peds: Ped[], layout: Layout, sp: Speler) {
  const st = layout.street;
  for (const p of peds) {
    if (!p.actief) continue;
    const rx = p.x - sp.x, rz = p.z - sp.z;
    const dist = Math.hypot(rx, rz);
    if (dist > CLAXON_BEREIK) continue;
    const voor = rx * sp.fx + rz * sp.fz;
    if (voor < -1.5) continue; // achter je: geen reden om opzij te gaan
    // Loodrecht op je rijrichting, naar de kant waar de voetganger al staat
    let px = -sp.fz, pz = sp.fx;
    if (rx * px + rz * pz < 0) { px = -px; pz = -pz; }
    // En een beetje naar de gevel toe
    const { s, d } = st.project(p.x, p.z);
    const f = st.frameAt(s);
    const out = Math.sign(d) || p.side;
    let ox = px + f.nx * out * 0.8, oz = pz + f.nz * out * 0.8;
    const l = Math.hypot(ox, oz) || 1;
    ox /= l; oz /= l;
    p.state = 'opzij';
    p.timer = 1.1 + (1 - dist / CLAXON_BEREIK) * 0.6;
    p.ox = ox;
    p.oz = oz;
  }
}

/** Boven deze snelheid (m/s) val je om als een scooter je raakt (5.4, voorstel). */
export const OMVAL_SNELHEID = 6;

export type Rijder = Speler & { speed: number };

/**
 * Een rijdende speler tussen voetgangers (5.4 punt 6): wie voor je loopt springt opzij; wie je
 * toch raakt in volle vaart valt om en scheldt je daarna uit. Geen verwondingen.
 * Geeft het aantal omvergereden voetgangers terug.
 */
export function scooterTussenVoetgangers(peds: Ped[], sp: Rijder): Ped[] {
  const omver: Ped[] = [];
  if (sp.speed < 1.5) return omver;
  for (const p of peds) {
    if (!p.actief || p.state === 'gevallen' || p.state === 'schelden') continue;
    const rx = p.x - sp.x, rz = p.z - sp.z;
    if (Math.abs(rx) > 4 || Math.abs(rz) > 4) continue;
    const voor = rx * sp.fx + rz * sp.fz;
    const zij = rx * -sp.fz + rz * sp.fx; // links (+) of rechts (−) van de rijlijn
    const dist = Math.hypot(rx, rz);
    if (dist < sp.straal + VOETGANGER_STRAAL + 0.05 && voor > -0.2) {
      if (sp.speed > OMVAL_SNELHEID) {
        p.state = 'gevallen';
        p.timer = 1.6;
        // omvallen in de rijrichting
        p.yaw = Math.atan2(sp.fx, sp.fz);
        omver.push(p);
      }
      continue;
    }
    // Opzij springen als je eraan komt (hoe sneller, hoe eerder)
    const reik = 1.2 + sp.speed * 0.35;
    if (voor > 0 && voor < reik && Math.abs(zij) < 1.1 && p.state !== 'opzij') {
      const kant = zij >= 0 ? 1 : -1;
      p.state = 'opzij';
      p.timer = 0.55;
      p.ox = -sp.fz * kant;
      p.oz = sp.fx * kant;
    }
  }
  return omver;
}

/**
 * `spoorVrij`: de trein komt (5.1). Niemand loopt dan nog op de rails of de rijweg: wie er is,
 * stapt rustig naar de kant.
 */
export function stepPedestrians(peds: Ped[], dt: number, layout: Layout, col: Colliders, rng: Rng, sp: Speler, drukte = 1, spoorVrij = false) {
  const st = layout.street;
  const [d0] = band(layout);
  for (const p of peds) {
    // Drukte volgens het uur: alleen wisselen buiten beeld
    const wil = p.rol < drukte;
    if (wil !== p.actief && Math.hypot(p.x - sp.x, p.z - sp.z) > WISSEL_AFSTAND) p.actief = wil;
    if (!p.actief) continue;
    p.timer -= dt;
    let vx = 0, vz = 0;
    if (p.state === 'gevallen' || p.state === 'schelden') {
      if (p.state === 'schelden') {
        // naar de speler kijken
        const want = Math.atan2(sp.x - p.x, sp.z - p.z);
        p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 6);
      }
      if (p.timer <= 0) {
        if (p.state === 'gevallen') { p.state = 'schelden'; p.timer = 2.4; }
        else { p.state = 'lopen'; p.timer = rng.range(3, 8); }
      }
      continue;
    }
    if (p.state === 'opzij') {
      vx = p.ox * 2.8;
      vz = p.oz * 2.8;
      if (p.timer <= 0) { p.state = 'staan'; p.timer = rng.range(0.6, 1.5); }
    } else if (p.state === 'staan') {
      if (p.timer <= 0) { p.state = 'lopen'; p.timer = rng.range(5, 15); }
    } else {
      const { s, d } = st.project(p.x, p.z);
      if ((s < 3 && p.dir < 0) || (s > st.length - 3 && p.dir > 0)) p.dir = (-p.dir) as 1 | -1;
      const f = st.frameAt(s);
      // Naar een punt een meter verder op de eigen rijstrook
      const lane = spoorVrij && p.rijweg ? d0 + 0.15 : p.lane;
      const tx = f.x + f.tx * p.dir * 1.0 + f.nx * p.side * lane;
      const tz = f.z + f.tz * p.dir * 1.0 + f.nz * p.side * lane;
      const ddx = tx - p.x, ddz = tz - p.z;
      const l = Math.hypot(ddx, ddz) || 1;
      vx = (ddx / l) * p.speed;
      vz = (ddz / l) * p.speed;
      void d;
      if (p.timer <= 0) {
        p.state = 'staan';
        p.timer = rng.range(1.5, 5);
      }
    }
    const nx = p.x + vx * dt, nz = p.z + vz * dt;
    const r = col.resolve(nx, nz, VOETGANGER_STRAAL);
    // Niet over de rijweg wandelen: blijf op de stoep van je eigen kant
    let { s, d } = st.project(r.x, r.z);
    void s;
    let x = r.x, z = r.z;
    const ondergrens = p.rijweg && !spoorVrij ? bandVan(layout, p)[0] - 0.3 : d0 - 0.3;
    if (p.state !== 'opzij' && d * p.side < ondergrens) {
      // Bij een naderende trein stap je naar de kant (geen sprong); anders blijf je op je strook
      d = p.side * (p.rijweg && spoorVrij ? Math.min(ondergrens, d * p.side + 2.2 * dt) : ondergrens);
      [x, z] = st.pointAt(st.project(r.x, r.z).s, d);
    }
    const gevraagd = Math.hypot(vx, vz) * dt;
    const gedaan = Math.hypot(x - p.x, z - p.z);
    if (p.state === 'lopen' && gevraagd > 0) {
      p.vast = gedaan < gevraagd * 0.35 ? p.vast + dt : Math.max(0, p.vast - dt);
      if (p.vast > 0.5) {
        // Vast: andere strook proberen, of omdraaien
        p.vast = 0;
        if (rng.chance(0.5)) {
          const [l0, l1] = bandVan(layout, p);
          p.lane = rng.range(l0, l1);
        }
        else p.dir = (-p.dir) as 1 | -1;
      }
    }
    if (gedaan > 1e-4) {
      const want = Math.atan2(x - p.x, z - p.z);
      const diff = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw));
      p.yaw += diff * Math.min(1, dt * 8);
      p.phase += (gedaan / Math.max(dt, 1e-4)) * dt * 6;
    }
    p.x = x;
    p.z = z;
  }
  // Niet door elkaar en niet door de speler lopen
  for (let i = 0; i < peds.length; i++) {
    const a = peds[i];
    if (!a.actief) continue;
    for (let j = i + 1; j < peds.length; j++) {
      const b = peds[j];
      if (!b.actief) continue;
      const dx = b.x - a.x, dz = b.z - a.z;
      if (Math.abs(dx) > 0.5 || Math.abs(dz) > 0.5) continue;
      const dist = Math.hypot(dx, dz);
      const min = VOETGANGER_STRAAL * 2;
      if (dist < min && dist > 1e-6) {
        const push = (min - dist) / 2;
        a.x -= (dx / dist) * push; a.z -= (dz / dist) * push;
        b.x += (dx / dist) * push; b.z += (dz / dist) * push;
      }
    }
    const dx = a.x - sp.x, dz = a.z - sp.z;
    const dist = Math.hypot(dx, dz);
    const min = VOETGANGER_STRAAL + sp.straal;
    if (dist < min && dist > 1e-6) {
      a.x += (dx / dist) * (min - dist);
      a.z += (dz / dist) * (min - dist);
    }
  }
}

/** Aantal voetgangers dichtbij (voor "wringen door een menigte"). */
export function crowdNear(peds: readonly Ped[], x: number, z: number, r: number): boolean {
  let n = 0;
  for (const p of peds) if (p.actief && Math.abs(p.x - x) < r && Math.abs(p.z - z) < r && Math.hypot(p.x - x, p.z - z) < r) n++;
  return n >= 1;
}
