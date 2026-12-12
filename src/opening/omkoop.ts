/**
 * De omkoping op het kruispunt (15.1, beat 2), puur: een agent in olijfgroen aan de hoek van Hàng Bạc
 * en Đinh Liệt zet een scooter vóór Đức aan de kant; de bestuurder schuift iets in zijn hand en rijdt
 * door. Zonder tekst of camerabeweging; het begint als Đức nadert, zodat hij het ziet. Getallen: voorstel.
 */
import type { Street } from '../world/street';

/** Het kruispunt met Đinh Liệt (s langs Hàng Bạc) en waar de agent staat (d, kant −1 = zuid). */
export const OMKOOP_S = 144.6;
export const AGENT_D = -3.6;
/** De scooter stopt hier, net vóór de agent (Đức rijdt naar dalende s). */
export const STOP_S = OMKOOP_S + 1.2;
export const STOP_D = -2.5;
/** Het begint als Đức zo ver van het kruispunt is (m). */
export const OMKOOP_START_M = 42;
/** De scooter verschijnt zo ver vóór het kruispunt en rijdt zo snel (m, m/s). */
export const OMKOOP_VAN_M = 14;
export const OMKOOP_SNELHEID = 5;
/** Stilstaan, het overhandigen, nog even blijven staan (s). */
export const GEEF_S = 1.4;
/** Het geven wacht tot Đức zo dichtbij is, zodat hij het ziet (m). */
export const ZIET_M = 16;
export const WACHT_S = 0.9;

export type Omkoop = {
  fase: 'wacht' | 'rijdt' | 'stopt' | 'geeft' | 'weg' | 'klaar';
  t: number;
  s: number;
  d: number;
  /** 0 = in de hand van de bestuurder, 1 = in de hand van de agent; daarna weg. */
  envelop: number;
};

export function nieuweOmkoop(): Omkoop {
  return { fase: 'wacht', t: 0, s: OMKOOP_S + OMKOOP_VAN_M, d: -1.4, envelop: 0 };
}

/** Een stap; `ducS` = waar Đức is op Hàng Bạc. Geeft 'fluit' als de agent fluit. */
export function stapOmkoop(o: Omkoop, ducS: number, dt: number): 'fluit' | null {
  o.t += dt;
  let ev: 'fluit' | null = null;
  const zet = (f: Omkoop['fase']) => {
    o.fase = f;
    o.t = 0;
  };
  switch (o.fase) {
    case 'wacht':
      if (ducS - OMKOOP_S < OMKOOP_START_M && ducS > OMKOOP_S) {
        zet('rijdt');
        ev = 'fluit';
      }
      break;
    case 'rijdt': {
      // Naar de stoeprand bij de agent
      o.s = Math.max(STOP_S, o.s - OMKOOP_SNELHEID * dt);
      const u = 1 - (o.s - STOP_S) / (OMKOOP_VAN_M - (STOP_S - OMKOOP_S));
      o.d = -1.4 + (STOP_D + 1.4) * Math.min(1, Math.max(0, u));
      if (o.s <= STOP_S) zet('stopt');
      break;
    }
    case 'stopt':
      // Wachten tot Đức het kan zien; is hij al voorbij, dan meteen
      if (o.t > 0.5 && (ducS - OMKOOP_S < ZIET_M || ducS < OMKOOP_S)) zet('geeft');
      break;
    case 'geeft':
      o.envelop = Math.min(1, o.t / GEEF_S);
      if (o.t > GEEF_S + WACHT_S) {
        o.envelop = 2;
        zet('weg');
      }
      break;
    case 'weg':
      o.s -= Math.min(7, 2 + o.t * 4) * dt;
      o.d = Math.min(-1.4, o.d + dt);
      if (o.s < 0) zet('klaar');
      break;
  }
  return ev;
}

/** Positie en rijrichting van de scooter (naar dalende s). */
export function omkoopPlek(street: Street, o: Omkoop) {
  const [x, z] = street.pointAt(o.s, o.d);
  const f = street.frameAt(o.s);
  return { x, z, yaw: Math.atan2(-f.tx, -f.tz) };
}

/** Waar de agent staat, met zijn gezicht naar de rijweg. */
export function agentPlek(street: Street) {
  const [x, z] = street.pointAt(OMKOOP_S, AGENT_D);
  const f = street.frameAt(OMKOOP_S);
  return { x, z, yaw: Math.atan2(f.nx, f.nz) };
}
