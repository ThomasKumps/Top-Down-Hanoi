/**
 * De aanhouding (hoofdstuk 16.1, stap 4), puur: waarom hij Đức aanhoudt, wat de envelop kost,
 * en wat er daarna blijft hangen (de scooter op het bureau tot morgen, Bảo bij de bia hơi na twee
 * aanhoudingen op één dag). Het gesprek zelf staat in ink/agent.ink; de gevolgen voor de wereld in
 * aanhoudingSpel.ts. Getallen uit 16.1 (goedgekeurd); wat nieuw is staat als voorstel.
 */
import type { StraatDoen, AgentGeheugen } from './agenten';

/** De reden zoals Ink haar krijgt (`aanhouding()`). `verdacht` = rennen, claxon, stoep (voorstel: de rest). */
export type Reden = 'gestolen' | 'botsing' | 'eenrichting' | 'lading' | 'verdacht';
/** Van zwaar naar licht: de zwaarste reden sinds de agent begon te merken telt. */
export const ERNST: readonly Reden[] = ['gestolen', 'botsing', 'lading', 'eenrichting', 'verdacht'];

/** De envelop (16.1): Geld −2, −3 met een gestolen scooter, dubbel als hij herkend werd. */
export const ENVELOP = 2;
export const ENVELOP_GESTOLEN = 3;
/** Zonder envelop: twee uur op het bureau (16.1). */
export const BESLAG_MINUTEN = 120;
/** De naam van Bảo werkt vanaf NG 6 en kost NG −2 (16.1). */
export const BAO_NAAM_VANAF = 6;
/** Zoveel aanhoudingen op één speldag: de volgende ochtend wacht Bảo (16.1). */
export const BAO_NA = 2;
/** Bảo wacht bij de bia hơi van 7:00 tot hier; wie niet komt, vindt een bonnetje (voorstel). */
export const BAO_TOT_MINUUT = 11 * 60;
/** Waar een scooter in beslag "staat": ver buiten elke straat. */
export const OP_HET_BUREAU = { x: 1e5, z: 1e5 };

/** Wat Đức nu doet, als reden (of null als er niets is). */
export function redenNu(doen: StraatDoen): Reden | null {
  if (doen.gestolen) return 'gestolen';
  if (doen.daad) return 'botsing';
  if (doen.lading) return 'lading';
  if (doen.tegenrichting) return 'eenrichting';
  if (doen.rennen || doen.claxon || doen.stoep) return 'verdacht';
  return null;
}

/** De zwaarste van twee redenen. */
export function zwaarste(a: Reden | null, b: Reden | null): Reden | null {
  if (!a) return b;
  if (!b) return a;
  return ERNST.indexOf(a) <= ERNST.indexOf(b) ? a : b;
}

export function envelopPrijs(gestolen: boolean, herkend: boolean): number {
  return (gestolen ? ENVELOP_GESTOLEN : ENVELOP) * (herkend ? 2 : 1);
}

/** Een lopende aanhouding: wat Ink leest, vastgelegd op het moment dat de agent hem had. */
export type Aanhouding = { reden: Reden; prijs: number; herkend: boolean; agent: string };

export function maakAanhouding(reden: Reden | null, gestolen: boolean, herkend: boolean, agent: string): Aanhouding {
  return { reden: reden ?? 'verdacht', prijs: envelopPrijs(gestolen, herkend), herkend, agent };
}

/** Na een aanhouding: telt die van vandaag op tot BAO_NA, dan wacht Bảo morgen. */
export function naTelling(g: AgentGeheugen, n: number, speldag: number) {
  if (n === BAO_NA) g.bao = speldag + 1;
}

/** Staat de eigen scooter vandaag nog op het bureau? */
export function opHetBureau(g: AgentGeheugen, speldag: number): boolean {
  return g.beslag !== null && speldag <= g.beslag.tot;
}

/** Wacht Bảo nu bij de bia hơi? */
export function baoWacht(g: AgentGeheugen, speldag: number, minuut: number): boolean {
  return g.bao === speldag && minuut < BAO_TOT_MINUUT;
}

/** Bảo wachtte vergeefs (of de dag is al voorbij): het bonnetje. */
export function baoGemist(g: AgentGeheugen, speldag: number, minuut: number): boolean {
  return g.bao !== null && (speldag > g.bao || (speldag === g.bao && minuut >= BAO_TOT_MINUUT));
}
