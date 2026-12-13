/**
 * De aanhouding in het spel (hoofdstuk 16, stap 4): de gevolgen voor de wereld die Ink niet zelf
 * doet. `neemInBeslag` (Ink `inbeslag()`): een gestolen scooter gaat terug, Đứcs eigen scooter
 * staat tot de volgende ochtend op het bureau, twee uur weg. `stapAanhouding` elk beeld: het gesprek
 * voorbij → de agenten laten hem gaan; de scooter terug in de ochtend; Bảo bij de bia hơi of het
 * bonnetje.
 */
import type { GameState } from '../game/state';
import { DAG_EINDE } from '../game/clock';
import { laatScooterStaan } from '../game/steal';
import { npc } from './store';
import { speldagVan } from './agenten';
import { BESLAG_MINUTEN, baoGemist, baoWacht, OP_HET_BUREAU, opHetBureau } from './aanhouding';
import type { Persoon } from './personen';

/** Knopen in ink/agent.ink. */
export const AANHOUDING_KNOOP = 'agent_aanhouding';
export const BAO_KNOOP = 'agent_bao';
export const BON_KNOOP = 'agent_bao_bon';
export const AGENT_KNOPEN = [AANHOUDING_KNOOP, BAO_KNOOP, BON_KNOOP];

/** Ink `inbeslag()`: wat de agent meenam. */
export function neemInBeslag(g: GameState): 'gestolen' | 'eigen' | 'geen' {
  let wat: 'gestolen' | 'eigen' | 'geen' = 'geen';
  if (g.gestolen !== null && npc.verkeer) {
    const b = npc.verkeer.bikes[g.gestolen];
    laatScooterStaan(g, npc.verkeer);
    // Terug naar wie hij was: uit de straat
    if (b) Object.assign(b, { fase: 'weg' as const, z: -1e4, speed: 0 });
    wat = 'gestolen';
  } else if (g.mode === 'rijden') {
    const s = g.scooter;
    g.agentGeheugen.beslag = { tot: speldagVan(g.clock.maand, g.clock.dag), x: s.x, z: s.z, yaw: s.yaw };
    g.mode = 'lopen';
    g.wilAfstappen = false;
    Object.assign(g.duc, { x: s.x, z: s.z, yaw: s.yaw, speed: 0 });
    Object.assign(s, { ...OP_HET_BUREAU, speed: 0, lean: 0, wobble: 0, yawRate: 0 });
    wat = 'eigen';
  }
  g.clock.minuut = Math.min(DAG_EINDE - 1, g.clock.minuut + BESLAG_MINUTEN);
  return wat;
}

/** Ink-functies voor spelWereld. */
export function aanhoudingFuncties(g: GameState) {
  return {
    aanhouding: () => g.aanhouding?.reden ?? 'verdacht',
    boete: () => g.aanhouding?.prijs ?? 2,
    inbeslag: () => neemInBeslag(g),
  };
}

/**
 * Elk beeld (Game.tsx). `gesprek` = het lopende gesprek (knoop of null); `bia` = de bia hơi op
 * Hàng Bạc (alleen daar wacht Bảo).
 */
export function stapAanhouding(g: GameState, gesprek: string | null, bia: { x: number; z: number; yaw: number } | null) {
  const dag = speldagVan(g.clock.maand, g.clock.dag);
  const m = g.agentGeheugen;
  // Het gesprek van de aanhouding is begonnen, en daarna voorbij
  const a = g.aanhouding;
  if (a) {
    if (gesprek === AANHOUDING_KNOOP) a.gestart = true;
    else if (a.gestart && gesprek === null) g.aanhouding = null;
  }
  // De ochtend na de inbeslagname: de scooter staat weer waar hij hem kwijtraakte
  if (m.beslag && !opHetBureau(m, dag)) {
    const b = m.beslag;
    if (g.gestolen !== null) g.eigen = { x: b.x, z: b.z, yaw: b.yaw };
    else if (g.mode === 'lopen') Object.assign(g.scooter, { x: b.x, z: b.z, yaw: b.yaw, speed: 0, lean: 0, wobble: 0 });
    m.beslag = null;
  }
  // Bảo bij de bia hơi, of het bonnetje
  if (gesprek === BAO_KNOOP || gesprek === BON_KNOOP) m.bao = null;
  const wacht = bia !== null && baoWacht(m, dag, g.clock.minuut);
  const i = npc.personen.findIndex((p) => p.id === 'bao');
  if (wacht && i < 0 && bia) {
    const p: Persoon = { id: 'bao', knoop: BAO_KNOOP, x: bia.x, z: bia.z, yaw: bia.yaw, rustYaw: bia.yaw };
    npc.personen.push(p);
  } else if (!wacht && i >= 0 && gesprek !== BAO_KNOOP) npc.personen.splice(i, 1);
  if (baoGemist(m, dag, g.clock.minuut) && gesprek === null && !g.missieRij.includes(BON_KNOOP)) {
    g.missieRij.push(BON_KNOOP);
    m.bao = null;
  }
}
