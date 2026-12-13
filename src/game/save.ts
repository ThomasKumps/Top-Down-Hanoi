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
export const AUTOSAVE_SEC = 120; // echte seconden (voorstel)
export const SAVE_VERSIE = 2;

/**
 * Slots (14.1): `spel` = het doorlopende spel, `maand:<n>` = het maandbegin (kopie na het maandscherm),
 * `sprong` = een sprong uit het sprongmenu (raakt het spel niet), `kapot` = een save die niet te lezen was.
 */
export type Slot = 'spel' | 'sprong' | 'kapot' | `maand:${number}`;

/** Elke testplek bewaart apart; Hàng Bạc houdt de oude sleutel. */
function sleutel(plek: string, slot: Slot = 'spel') {
  const basis = plek === 'hangBac' ? KEY : `${KEY}:${plek}`;
  return slot === 'spel' ? basis : `${basis}:${slot}`;
}

/** localStorage, of niets (privémodus, tests zonder opslag). */
function opslag(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export type SaveData = {
  versie: typeof SAVE_VERSIE;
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
  /** Hoofdstuk 16: herkend en aanhoudingen; zonder: vergeten. */
  agenten?: unknown;
};

/** Na 'Nieuw spel' niet meer bewaren tot de pagina herladen is. */
let uit = false;

export function maakSave(g: GameState, seed: number, doel: SaveData['doel'], plek = 'hangBac'): SaveData {
  return {
    versie: SAVE_VERSIE,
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
    agenten: g.agentGeheugen,
  };
}

function schrijf(plek: string, slot: Slot, data: SaveData) {
  if (uit) return;
  try {
    opslag()?.setItem(sleutel(plek, slot), JSON.stringify(data));
  } catch {
    /* opslag vol of geblokkeerd */
  }
}

/** Bewaart het spel (slot `spel`, of `sprong` tijdens een sprong). */
export function saveGame(g: GameState, seed: number, doel: SaveData['doel'], plek = 'hangBac', slot: Slot = 'spel') {
  const data = maakSave(g, seed, doel, plek);
  schrijf(plek, slot, data);
  return data;
}

/** Het maandbegin (14.1): na het maandscherm, en bij een nieuw spel voor mei. Ook het spel zelf. */
export function bewaarMaandbegin(g: GameState, seed: number, doel: SaveData['doel'], plek = 'hangBac', slot: Slot = 'spel') {
  const data = saveGame(g, seed, doel, plek, slot);
  if (slot === 'spel') schrijf(plek, `maand:${g.clock.maand}`, data);
  return data;
}

const getal = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
const plaats = (x: unknown) => !!x && typeof x === 'object' && getal((x as { x: unknown }).x) && getal((x as { z: unknown }).z);

/**
 * Zet een save van elke bekende versie om naar de huidige (14.1); null als ze niet te gebruiken is.
 * Versie 1 → 2: dezelfde velden (versie 2 voegt alleen de slots toe).
 */
export function omzetten(x: unknown): SaveData | null {
  if (!x || typeof x !== 'object') return null;
  const d = x as Omit<Partial<SaveData>, 'versie'> & { versie?: unknown };
  if (d.versie !== 1 && d.versie !== 2) return null;
  const c = d.clock as Partial<Clock> | undefined;
  if (!c || !getal(c.maand) || !getal(c.dag) || !getal(c.minuut)) return null;
  if (!getal(d.seed) || !plaats(d.duc) || !plaats(d.scooter)) return null;
  if (d.mode !== 'lopen' && d.mode !== 'rijden') return null;
  return { ...(d as SaveData), versie: SAVE_VERSIE, savedAt: getal(d.savedAt) ? d.savedAt! : 0, doel: d.doel ?? null };
}

export type Gelezen = { soort: 'leeg' } | { soort: 'kapot' } | { soort: 'ok'; data: SaveData };

/**
 * Leest een slot. Een save die niet te lezen is, wordt nooit weggegooid (14.5 nr. 6): ze gaat naar
 * het slot `kapot` (de vorige kapotte wordt overschreven) en het slot zelf is daarna leeg.
 */
export function leesSave(plek = 'hangBac', slot: Slot = 'spel'): Gelezen {
  const o = opslag();
  let raw: string | null = null;
  try {
    raw = o?.getItem(sleutel(plek, slot)) ?? null;
  } catch {
    return { soort: 'leeg' };
  }
  if (raw === null) return { soort: 'leeg' };
  let data: SaveData | null = null;
  try {
    data = omzetten(JSON.parse(raw));
  } catch {
    data = null;
  }
  if (data && (data.plek ?? 'hangBac') === plek) return { soort: 'ok', data };
  if (slot !== 'kapot')
    try {
      o?.setItem(sleutel(plek, 'kapot'), raw);
      o?.removeItem(sleutel(plek, slot));
    } catch {
      /* negeren */
    }
  return { soort: 'kapot' };
}

/** Wat het laden van het spel opleverde (voor het titelscherm, 14.1); 'nog' = nog niet geladen. */
let uitkomst: 'nog' | 'leeg' | 'kapot' | 'ok' = 'nog';
export const ladenUitkomst = () => uitkomst;

/** Het spel voor deze seed en plek, of null (geen, kapot, of een andere seed). */
export function loadGame(seed: number, plek = 'hangBac', slot: Slot = 'spel'): SaveData | null {
  const r = leesSave(plek, slot);
  const d = r.soort === 'ok' && r.data.seed === seed ? r.data : null;
  uitkomst = d ? 'ok' : r.soort === 'kapot' ? 'kapot' : 'leeg';
  return d;
}

export function lastSave(plek = 'hangBac'): SaveData | null {
  const r = leesSave(plek);
  return r.soort === 'ok' ? r.data : null;
}

/** Is er een kapotte save bewaard (het titelscherm meldt het, 14.1)? */
export function heeftKapot(plek = 'hangBac'): boolean {
  try {
    return opslag()?.getItem(sleutel(plek, 'kapot')) != null;
  } catch {
    return false;
  }
}

/** De maanden (0–5) waarvan een maandbegin bewaard is. */
export function maandbeginnen(plek = 'hangBac'): number[] {
  const uit: number[] = [];
  for (let m = 0; m < 6; m++) if (leesSave(plek, `maand:${m}`).soort === 'ok') uit.push(m);
  return uit;
}

/**
 * Restart month (14.1): het maandbegin van `maand` wordt weer het spel. Daarna de pagina herladen,
 * zodat alles (verkeer, Ink, missies) uit die save opnieuw begint. False als er geen maandbegin is.
 */
export function herstelMaandbegin(plek: string, maand: number): boolean {
  const r = leesSave(plek, `maand:${maand}`);
  if (r.soort !== 'ok') return false;
  schrijf(plek, 'spel', { ...r.data, savedAt: Date.now() });
  return true;
}

/** Nieuw spel: het spel en de maandbeginnen van alle plekken weg (een kapotte save blijft); daarna niet meer bewaren tot herladen. */
export function deleteSave() {
  uit = true;
  const o = opslag();
  if (!o) return;
  try {
    const weg: string[] = [];
    for (let i = 0; i < o.length; i++) {
      const k = o.key(i);
      if (k && k.startsWith(KEY) && !k.endsWith(':kapot')) weg.push(k);
    }
    for (const k of weg) o.removeItem(k);
  } catch {
    /* negeren */
  }
}

let bewaarder: (() => void) | null = null;
/** Game.tsx geeft hier zijn manier van bewaren door (het juiste slot, niet op het titelscherm). */
export function zetBewaarder(f: () => void) {
  bewaarder = f;
}
/** Nu bewaren zoals het spel het doet (vóór een sprong of herlaad). */
export function bewaarNu() {
  bewaarder?.();
}

/** Niet meer bewaren tot de pagina herladen is (vóór een herlaad na Restart month). */
export function stopBewaren() {
  uit = true;
}

/** Alleen voor tests: weer bewaren na deleteSave. */
export function _bewaarWeer() {
  uit = false;
}
