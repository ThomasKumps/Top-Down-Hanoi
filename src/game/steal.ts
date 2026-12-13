/**
 * Elke scooter is te pakken (5.4 punt 7). Wie stilstaat of wacht (xe ôm) kun je van zijn scooter
 * duwen; een achtergelaten scooter neem je zo mee. Đứcs eigen scooter blijft staan waar hij hem liet.
 */
import type { GameState } from './state';
import { verschuifMeter } from './meters';
import type { Traffic } from '../npc/traffic';

/** Trager dan dit (m/s) en alleen op de scooter: te pakken. */
export const PAK_SNELHEID = 1.5;

export function pakbareScooter(t: Traffic, g: GameState, bereik: number): number | null {
  let best: number | null = null;
  let bestD = bereik;
  t.bikes.forEach((b, i) => {
    const kan = b.fase === 'wachten' || b.fase === 'achtergelaten' || (b.fase === 'straat' && b.speed < PAK_SNELHEID && b.passagiers === 0);
    if (!kan) return;
    const d = Math.hypot(b.x - g.duc.x, b.z - g.duc.z);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

/**
 * Pak scooter i. Geeft de plek van de eigenaar terug als die erbij was (die gaat achter je aan).
 * Stelen kost aanzien bij gewone mensen en levert het op in de onderwereld.
 */
export function pakScooter(g: GameState, t: Traffic, i: number): { eigenaar: null | { x: number; z: number } } {
  const b = t.bikes[i];
  const hadEigenaar = b.fase !== 'achtergelaten';
  g.eigen = { x: g.scooter.x, z: g.scooter.z, yaw: g.scooter.yaw };
  Object.assign(g.scooter, { x: b.x, z: b.z, yaw: b.yaw, speed: 0, yawRate: 0, lean: 0, wobble: 0 });
  g.mode = 'rijden';
  g.gestolen = i;
  g.wilAfstappen = false;
  b.speed = 0;
  b.fase = 'gestolen';
  if (!hadEigenaar) return { eigenaar: null };
  repStraat(g);
  // De rijder staat ernaast (aan de linkerkant)
  const lx = Math.cos(b.yaw), lz = -Math.sin(b.yaw);
  return { eigenaar: { x: b.x + lx * 0.8, z: b.z + lz * 0.8 } };
}

/** Van de gestolen scooter af: die blijft staan, Đứcs eigen scooter is weer "de scooter". */
export function laatScooterStaan(g: GameState, t: Traffic) {
  if (g.gestolen === null) return;
  const b = t.bikes[g.gestolen];
  Object.assign(b, { x: g.scooter.x, z: g.scooter.z, yaw: g.scooter.yaw, speed: 0, lean: 0, fase: 'achtergelaten' as const });
  Object.assign(g.scooter, { ...g.eigen, speed: 0, yawRate: 0, lean: 0, wobble: 0 });
  g.gestolen = null;
  g.mode = 'lopen';
  g.wilAfstappen = false;
}

/**
 * Een daad in de straat die gewone mensen zien (een scooter nemen, iemand omverrijden): Rep −1,
 * hooguit één keer per speldag (9.1, beslist). Geeft true als het meetelde.
 */
export function repStraat(g: GameState): boolean {
  // Een agent die het ziet, telt het voluit (16.1), ook als het vandaag al Rep kostte
  g.straatDaad = g.time;
  const dag = g.clock.maand * 3 + g.clock.dag;
  if (g.repStraatDag === dag) return false;
  g.repStraatDag = dag;
  verschuifMeter(g.meters, 'rep', -1);
  return true;
}
