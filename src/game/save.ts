/**
 * Bewaren (5.1, beslist): bij slapen, automatisch om de paar minuten, en telkens als de pagina
 * naar de achtergrond gaat (Safari sluit tabbladen zonder waarschuwing).
 */
import type { GameState } from './state';
import type { Clock } from './clock';

const KEY = 'gta-hanoi:save';
export const AUTOSAVE_SEC = 120; // echte seconden (voorstel)

export type SaveData = {
  versie: 1;
  seed: number;
  savedAt: number;
  clock: Clock;
  mode: GameState['mode'];
  duc: { x: number; z: number; yaw: number };
  scooter: { x: number; z: number; yaw: number };
  repGewoon: number;
  repOnderwereld: number;
  doel: null | { x: number; z: number; naam?: string };
};

/** Na 'Nieuw spel' niet meer bewaren tot de pagina herladen is. */
let uit = false;

export function saveGame(g: GameState, seed: number, doel: SaveData['doel']) {
  const data: SaveData = {
    versie: 1,
    seed,
    savedAt: Date.now(),
    clock: { ...g.clock },
    // Op een gestolen scooter bewaren we Đức te voet; zijn eigen scooter blijft waar hij stond.
    mode: g.gestolen !== null ? 'lopen' : g.mode,
    duc: g.gestolen !== null ? { x: g.scooter.x, z: g.scooter.z, yaw: g.scooter.yaw } : { x: g.duc.x, z: g.duc.z, yaw: g.duc.yaw },
    scooter: g.gestolen !== null ? { ...g.eigen } : { x: g.scooter.x, z: g.scooter.z, yaw: g.scooter.yaw },
    repGewoon: g.repGewoon,
    repOnderwereld: g.repOnderwereld,
    doel,
  };
  if (uit) return data;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* opslag vol of geblokkeerd */
  }
  return data;
}

export function loadGame(seed: number): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as SaveData;
    return d.versie === 1 && d.seed === seed ? d : null;
  } catch {
    return null;
  }
}

export function lastSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SaveData) : null;
  } catch {
    return null;
  }
}

export function deleteSave() {
  uit = true;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* negeren */
  }
}
