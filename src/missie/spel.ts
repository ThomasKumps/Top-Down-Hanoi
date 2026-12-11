/**
 * Het missiemodel in het spel (hoofdstuk 11): de Ink-functies, gebeurtenissen die knopen starten,
 * en de wachtrij van knopen. Puur op `GameState` (geen React); Game.tsx roept dit elk frame aan.
 */
import type { GameState } from '../game/state';
import { MISSIES } from './missies';
import { bied, knoopBij, lopend, maandBegin, rond, start, stapMissie, zoek, type MissieGebeurtenis, type Waarneming } from './model';

/** De functies die Ink krijgt (EXTERNAL bied, gelukt, mislukt, missie). Een onbekende id is een schrijffout. */
export function missieFuncties(g: GameState) {
  return {
    bied: (id: string) => bied(g.missies, MISSIES, id),
    gelukt: () => rond(g.missies, 'gelukt'),
    mislukt: () => rond(g.missies, 'mislukt'),
    missie: (id: string) => g.missies.stand[zoek(MISSIES, id).id],
  };
}

/** Zet de knoop van een praat- of tafelstap in de wachtrij (die stap begint met zijn gesprek). */
function begin(g: GameState) {
  const l = lopend(g.missies, MISSIES);
  if (l && (l.stap.soort === 'praat' || l.stap.soort === 'tafel')) g.missieRij.push(l.stap.knoop);
}

/** De missie begint (testpaneel nu; in stap 3 het beginpunt in de wereld). */
export function startMissie(g: GameState, id: string): boolean {
  const ok = start(g.missies, MISSIES, id, g.clock.minuut / 60);
  if (ok) begin(g);
  return ok;
}

/** Een gebeurtenis uit hoofdstuk 10: start de knoop die de lopende stap ervoor noemt. */
export function missieGebeurtenis(g: GameState, wat: MissieGebeurtenis) {
  const k = knoopBij(g.missies, MISSIES, wat);
  if (k && !g.missieRij.includes(k)) g.missieRij.push(k);
}

/** Elk frame: de maand (vanzelf aangeboden missies) en of de lopende stap af is. */
export function stapMissies(g: GameState, w: Omit<Waarneming, 'uur'>) {
  maandBegin(g.missies, MISSIES, g.clock.maand);
  const r = stapMissie(g.missies, MISSIES, { ...w, uur: g.clock.minuut / 60 });
  if (r && 'verder' in r) begin(g);
  return r;
}

/** De volgende knoop uit de wachtrij, als er geen gesprek loopt. */
export function volgendeKnoop(g: GameState): string | null {
  return g.missieRij.shift() ?? null;
}
