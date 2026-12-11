/**
 * Bewaren (5.1, beslist): bij slapen, automatisch om de paar minuten, en telkens als de pagina
 * naar de achtergrond gaat (Safari sluit tabbladen zonder waarschuwing).
 */
import type { GameState } from './state';
import type { Clock } from './clock';
import type { Meters } from './meters';
import { verhaalStand } from '../dialog/dialoog';
import { missieSave, type MissieSave } from '../missie/spel';

const KEY = 'gta-hanoi:save';
/** Elke testplek bewaart apart; Hàng Bạc houdt de oude sleutel. */
const sleutel = (plek: string) => (plek === 'hangBac' ? KEY : `${KEY}:${plek}`);
export const AUTOSAVE_SEC = 120; // echte seconden (voorstel)

export type SaveData = {
  versie: 1;
  seed: number;
  /** Testplek (straat-id); oude saves zonder plek horen bij Hàng Bạc. */
  plek?: string;
  savedAt: number;
  clock: Clock;
  mode: GameState['mode'];
  duc: { x: number; z: number; yaw: number };
  scooter: { x: number; z: number; yaw: number };
  /** Hoofdstuk 9; oude saves zonder meters beginnen met de startwaarden (leesMeters). */
  meters?: Partial<Meters>;
  repStraatDag?: number;
  /** Maandverloop, sporen, betrapt (9.1); zonder: opnieuw. */
  maandStand?: unknown;
  /** Inks eigen stand (variabelen, bezoektellers, 7.1), zodat een scène na herladen niet opnieuw telt. */
  verhaal?: string;
  doel: null | { x: number; z: number; naam?: string; missie?: boolean };
  /** Hoofdstuk 11: missiestand, lopende stap en keuze, notities, wachtende knopen; zonder: opnieuw. */
  missie?: Partial<MissieSave>;
  /** Hoofdstuk 12: wanneer Đức het laatst een stokje schudde; zonder: vandaag mag het weer. */
  lot?: unknown;
};

/** Na 'Nieuw spel' niet meer bewaren tot de pagina herladen is. */
let uit = false;

export function saveGame(g: GameState, seed: number, doel: SaveData['doel'], plek = 'hangBac') {
  const data: SaveData = {
    versie: 1,
    seed,
    plek,
    savedAt: Date.now(),
    clock: { ...g.clock },
    // Op een gestolen scooter bewaren we Đức te voet; zijn eigen scooter blijft waar hij stond.
    mode: g.gestolen !== null ? 'lopen' : g.mode,
    duc: g.gestolen !== null ? { x: g.scooter.x, z: g.scooter.z, yaw: g.scooter.yaw } : { x: g.duc.x, z: g.duc.z, yaw: g.duc.yaw },
    scooter: g.gestolen !== null ? { ...g.eigen } : { x: g.scooter.x, z: g.scooter.z, yaw: g.scooter.yaw },
    meters: { ...g.meters },
    repStraatDag: g.repStraatDag,
    maandStand: { ...g.maandStand, log: null },
    verhaal: verhaalStand() ?? undefined,
    doel,
    missie: missieSave(g),
    lot: g.lot,
  };
  if (uit) return data;
  try {
    localStorage.setItem(sleutel(plek), JSON.stringify(data));
  } catch {
    /* opslag vol of geblokkeerd */
  }
  return data;
}

export function loadGame(seed: number, plek = 'hangBac'): SaveData | null {
  try {
    const raw = localStorage.getItem(sleutel(plek));
    if (!raw) return null;
    const d = JSON.parse(raw) as SaveData;
    return d.versie === 1 && d.seed === seed && (d.plek ?? 'hangBac') === plek ? d : null;
  } catch {
    return null;
  }
}

export function lastSave(plek = 'hangBac'): SaveData | null {
  try {
    const raw = localStorage.getItem(sleutel(plek));
    return raw ? (JSON.parse(raw) as SaveData) : null;
  } catch {
    return null;
  }
}

export function deleteSave() {
  uit = true;
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(sleutel('spoorsteeg'));
  } catch {
    /* negeren */
  }
}
