/**
 * Eigenaars van gestolen scooters (5.4 punt 7). Wie zijn scooter kwijt is rent erachteraan tot
 * hij hem uit het oog verliest. Haalt hij Đức in, dan trekt hij hem eraf, maakt ruzie en rijdt
 * weg. Een achtergelaten scooter pakt hij gewoon terug. Pure simulatie zonder three.js.
 */
import type { Colliders } from '../world/collision';

/** Voorstel: iets sneller dan Đức rent, trager dan een scooter. */
export const ACHTERVOLG_SNELHEID = 4.6;
/** Verder dan dit (m) en lang genoeg: uit het oog verloren. */
export const UIT_ZICHT = 26;
export const OPGEEF_TIJD = 2;
export const INHAAL_AFSTAND = 0.9;
export const EIGENAAR_STRAAL = 0.3;
export const MAX_EIGENAARS = 3;

export type Eigenaar = {
  actief: boolean;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  fase: 'rennen' | 'ruzie';
  timer: number;
  /** Hoe lang al te ver weg (s). */
  uitZicht: number;
  /** Index van zijn scooter in het verkeer. */
  fiets: number;
  shirt: string;
  helm: string;
  phase: number;
};

export type EigenaarEvent = { type: 'ingehaald' | 'teruggepakt' | 'opgegeven' | 'klaar'; e: Eigenaar };

export function nieuweEigenaars(): Eigenaar[] {
  return Array.from({ length: MAX_EIGENAARS }, () => ({
    actief: false, x: 0, z: 0, yaw: 0, speed: 0, fase: 'rennen' as const, timer: 0, uitZicht: 0, fiets: -1, shirt: '', helm: '', phase: 0,
  }));
}

/** Een eigenaar laten verschijnen naast zijn scooter (of null als er al te veel zijn). */
export function eigenaarErbij(list: Eigenaar[], x: number, z: number, fiets: number, shirt: string, helm: string): Eigenaar | null {
  const e = list.find((o) => o.actief && o.fiets === fiets) ?? list.find((o) => !o.actief);
  if (!e) return null;
  Object.assign(e, { actief: true, x, z, yaw: 0, speed: 0, fase: 'rennen', timer: 0.6, uitZicht: 0, fiets, shirt, helm });
  return e;
}

/**
 * `fietsPos(i)` geeft de plek van scooter i; `bereden(i)` of Đức er nu op zit.
 * `speler` is waar Đức is (voor het uit-het-oog-verliezen).
 */
export function stepEigenaars(
  list: Eigenaar[],
  dt: number,
  col: Colliders,
  fietsPos: (i: number) => { x: number; z: number },
  bereden: (i: number) => boolean,
  speler: { x: number; z: number },
): EigenaarEvent[] {
  const ev: EigenaarEvent[] = [];
  for (const e of list) {
    if (!e.actief) continue;
    e.timer -= dt;
    if (e.fase === 'ruzie') {
      e.speed = 0;
      const want = Math.atan2(speler.x - e.x, speler.z - e.z);
      e.yaw += Math.atan2(Math.sin(want - e.yaw), Math.cos(want - e.yaw)) * Math.min(1, dt * 6);
      if (e.timer <= 0) {
        e.actief = false;
        ev.push({ type: 'klaar', e });
      }
      continue;
    }
    const doel = fietsPos(e.fiets);
    const dx = doel.x - e.x, dz = doel.z - e.z;
    const dist = Math.hypot(dx, dz);
    // Eerst even verbaasd stilstaan, dan rennen
    e.speed = e.timer > 0 ? 0 : Math.min(ACHTERVOLG_SNELHEID, e.speed + dt * 8);
    if (dist < INHAAL_AFSTAND) {
      if (bereden(e.fiets)) {
        e.fase = 'ruzie';
        e.timer = 2.4;
        ev.push({ type: 'ingehaald', e });
      } else {
        e.actief = false;
        ev.push({ type: 'teruggepakt', e });
      }
      continue;
    }
    const ds = Math.hypot(speler.x - e.x, speler.z - e.z);
    e.uitZicht = ds > UIT_ZICHT && bereden(e.fiets) ? e.uitZicht + dt : 0;
    if (e.uitZicht > OPGEEF_TIJD) {
      e.actief = false;
      ev.push({ type: 'opgegeven', e });
      continue;
    }
    const step = Math.min(dist, e.speed * dt);
    const r = col.resolve(e.x + (dx / dist) * step, e.z + (dz / dist) * step, EIGENAAR_STRAAL);
    e.x = r.x;
    e.z = r.z;
    if (step > 1e-4) e.yaw = Math.atan2(dx, dz);
    e.phase += e.speed * dt * 3.2;
  }
  return ev;
}
