/**
 * Simulatie van lopen en rijden (4.1). Pure stapfuncties zonder three.js of React:
 * dezelfde invoer geeft dezelfde uitkomst, en ze zijn in Node te testen.
 */
import { ngoRem } from '../world/ngo';
import type { Colliders, Obb } from '../world/collision';
import { SCOOTER_STRAAL, WIEL_STRAAL } from '../vehicle/scooterModel';
import type { Tuning } from '../core/tuning';
import type { GameState } from './state';

export type Input = {
  /** Gewenste richting in wereld-x/z (scherm rechts = oost, omlaag = zuid), lengte ≤ 1. */
  mx: number;
  mz: number;
  run: boolean;
};

export const DUC_STRAAL = 0.3;

/** Draai hoek a naar b met hoogstens `max` radialen. */
export function turnToward(a: number, b: number, max: number): number {
  let d = b - a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return a + Math.max(-max, Math.min(max, d));
}

/** Lopen en rennen, met botsingen en vertraging in een menigte. */
export function stepWalk(g: GameState, inp: Input, dt: number, col: Colliders, t: Tuning, crowdNear = false) {
  if (g.mode !== 'lopen') return;
  const d = g.duc;
  const m = Math.hypot(inp.mx, inp.mz);
  d.crowded = crowdNear || col.inSlowZone(d.x, d.z);
  let v = (inp.run ? t.rennen : t.wandelen) * Math.min(1, m * 1.25);
  if (d.crowded) v *= t.menigteFactor;
  // Door het water van de achtersteeg (17.1)
  if (col.inNgo(d.x, d.z)) v *= ngoRem(g.weer, false);
  d.running = inp.run && m > 0.1;
  if (m > 0.05) {
    const nx = d.x + (inp.mx / m) * v * dt;
    const nz = d.z + (inp.mz / m) * v * dt;
    const r = col.resolve(nx, nz, DUC_STRAAL, [parkedScooterBox(g)]);
    const moved = Math.hypot(r.x - d.x, r.z - d.z);
    d.speed = dt > 0 ? moved / dt : 0;
    d.x = r.x;
    d.z = r.z;
    d.yaw = turnToward(d.yaw, Math.atan2(inp.mx, inp.mz), 14 * dt);
    d.phase += dt * (d.running ? 11 : 7) * Math.min(1, d.speed / Math.max(0.1, t.wandelen));
  } else {
    d.speed = 0;
  }
}


/** De geparkeerde eigen scooter als botser voor Đức te voet. */
export function parkedScooterBox(g: GameState): Obb {
  return { x: g.scooter.x, z: g.scooter.z, hx: 0.25, hz: 0.85, yaw: g.scooter.yaw };
}

export const OPSTAP_AFSTAND = 2.2;
export const AFSTAP_MAX_SNELHEID = 3;
const HELM_TIJD = 0.35;

/**
 * Arcaderijden (tabel 4.1). De joystick geeft de gewenste richting; de scooter draait daar
 * met een kleine draaicirkel naartoe en trekt op tot de topsnelheid. Tegen de rijrichting
 * in duwen of de remknop remt kort en krachtig.
 */
export function stepScooter(g: GameState, inp: Input & { brake: boolean }, dt: number, col: Colliders, t: Tuning, crowdNear = false) {
  const s = g.scooter;
  const m = Math.hypot(inp.mx, inp.mz);
  const stoep = col.onSidewalk(s.x, s.z);
  const krukjes = crowdNear || col.inSlowZone(s.x, s.z);
  const water = col.inNgo(s.x, s.z) ? ngoRem(g.weer, true) : 1;
  const top = t.topsnelheid * (stoep ? t.stoepFactor : 1) * (krukjes ? t.menigteFactor : 1) * water;
  const accel = t.topsnelheid / Math.max(0.3, t.optrekTijd);
  const prevYaw = s.yaw;
  const wasSlow = s.speed < 1;

  let braking = inp.brake || g.wilAfstappen;
  if (m > 0.1) {
    const want = Math.atan2(inp.mx, inp.mz);
    const diff = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw));
    if (Math.abs(diff) > 2.3 && s.speed > 0.8) {
      braking = true; // terugtrekken = remmen
    } else {
      // Kleine draaicirkel; bij lage snelheid toch wendbaar (arcade).
      const rate = Math.max(1.8, Math.abs(s.speed) / Math.max(0.5, t.draaicirkel));
      s.yaw = turnToward(s.yaw, want, rate * dt);
      if (!braking) {
        const target = top * Math.min(1, m * 1.15) * Math.max(0.3, Math.cos(diff));
        if (s.speed < target) s.speed = Math.min(target, s.speed + accel * dt);
        else s.speed = Math.max(target, s.speed - t.uitrollen * 2 * dt);
      }
    }
  } else if (!braking) {
    s.speed = Math.max(0, s.speed - t.uitrollen * dt);
  }
  if (braking) s.speed = Math.max(0, s.speed - t.remkracht * dt);
  // Te snel op de stoep (net opgereden): snel afremmen naar de stoepsnelheid.
  if (s.speed > top) s.speed = Math.max(top, s.speed - t.remkracht * 0.6 * dt);

  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw);
  const r = col.resolve(s.x + fx * s.speed * dt, s.z + fz * s.speed * dt, SCOOTER_STRAAL);
  if (r.hit) {
    const h = r.hit as { nx: number; nz: number };
    const impact = s.speed * Math.max(0, -(fx * h.nx + fz * h.nz));
    if (impact > 2) {
      // Botsen: vertragen en even wankelen; geen schade en geen val (4.1).
      s.speed *= 0.3;
      s.wobble = 0.7;
    } else {
      s.speed *= 1 - Math.min(1, Math.max(0, -(fx * h.nx + fz * h.nz))) * 0.5;
    }
  }
  s.x = r.x;
  s.z = r.z;

  const yawDelta = Math.atan2(Math.sin(s.yaw - prevYaw), Math.cos(s.yaw - prevYaw));
  s.yawRate = dt > 0 ? yawDelta / dt : 0;
  s.wobble = Math.max(0, s.wobble - dt);
  const leanTarget = Math.max(-0.5, Math.min(0.5, -s.yawRate * s.speed * 0.07)) + Math.sin(g.time * 28) * s.wobble * 0.35;
  s.lean += (leanTarget - s.lean) * Math.min(1, dt * 8);
  s.wheel += (s.speed * dt) / WIEL_STRAAL;
  s.puff = wasSlow && s.speed >= 1 && !braking ? 0 : s.puff + dt;
}

/** Op- en afstappen met de actieknop; de helm gaat vanzelf op en af. */
export function stepMount(g: GameState, action: boolean, dt: number, col: Colliders) {
  const s = g.scooter;
  const d = g.duc;
  g.canMount = g.mode === 'lopen' && Math.hypot(d.x - s.x, d.z - s.z) < OPSTAP_AFSTAND;
  if (action && g.mode === 'rijden' && s.speed > AFSTAP_MAX_SNELHEID) {
    g.wilAfstappen = !g.wilAfstappen; // nog eens drukken annuleert
    action = false;
  }
  if (g.mode === 'rijden' && g.wilAfstappen && s.speed <= AFSTAP_MAX_SNELHEID) action = true;
  if (action) {
    g.wilAfstappen = false;
    if (g.mode === 'lopen' && g.canMount) {
      g.mode = 'rijden';
      s.speed = 0;
      s.wobble = 0;
    } else if (g.mode === 'rijden' && s.speed <= AFSTAP_MAX_SNELHEID) {
      g.mode = 'lopen';
      s.speed = 0;
      s.lean = 0;
      // Afstappen aan de linkerkant (lokale +x), of rechts als daar geen plaats is.
      const lx = Math.cos(s.yaw), lz = -Math.sin(s.yaw);
      let best = { x: s.x, z: s.z, dist: Infinity };
      for (const side of [1, -1]) {
        const tx = s.x + lx * 0.75 * side, tz = s.z + lz * 0.75 * side;
        const r = col.resolve(tx, tz, DUC_STRAAL, [parkedScooterBox(g)]);
        const dist = Math.hypot(r.x - tx, r.z - tz);
        if (dist < best.dist) best = { x: r.x, z: r.z, dist };
      }
      d.x = best.x;
      d.z = best.z;
      d.yaw = s.yaw;
      d.speed = 0;
    }
  }
  if (g.mode === 'rijden') {
    // Đức rijdt mee
    d.x = s.x;
    d.z = s.z;
    d.yaw = s.yaw;
  }
  const helmTarget = g.mode === 'rijden' ? 1 : 0;
  g.helm += Math.sign(helmTarget - g.helm) * Math.min(Math.abs(helmTarget - g.helm), dt / HELM_TIJD);
}
