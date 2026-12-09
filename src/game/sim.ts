/**
 * Simulatie van lopen en rijden (4.1). Pure stapfuncties zonder three.js of React:
 * dezelfde invoer geeft dezelfde uitkomst, en ze zijn in Node te testen.
 */
import type { Colliders } from '../world/collision';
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
  const d = g.duc;
  const m = Math.hypot(inp.mx, inp.mz);
  d.crowded = crowdNear || col.inSlowZone(d.x, d.z);
  let v = (inp.run ? t.rennen : t.wandelen) * Math.min(1, m * 1.25);
  if (d.crowded) v *= t.menigteFactor;
  d.running = inp.run && m > 0.1;
  if (m > 0.05) {
    const nx = d.x + (inp.mx / m) * v * dt;
    const nz = d.z + (inp.mz / m) * v * dt;
    const r = col.resolve(nx, nz, DUC_STRAAL);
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
