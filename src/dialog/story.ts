import { Story } from 'inkjs';
import json from 'virtual:ink-story';
import type { GameState } from '../game/state';
import { koppel, type Wereld } from './reader';
import { envelopBezoek, meldKlus, zetSpoor } from '../game/maandSpel';
import { missieFuncties } from '../missie/spel';
import { aanhoudingFuncties } from '../npc/aanhoudingSpel';
import { isVraag, kieuGroep, lot, kanVragen } from '../lot/lot';
import { isMeter, METERS, verschuifMeter, waarde, type MeterNaam } from '../game/meters';

/** Een nieuw verhaal uit de gecompileerde Ink (hoofdstuk 7), met de functies uit `wereld`. */
export function maakStory(wereld?: Wereld): Story {
  const story = new Story(json);
  if (wereld) koppel(story, wereld);
  return story;
}

/** Namen van alle knopen, zonder de interne van Ink (die beginnen met een punt of 'global'). */
export function knopen(story: Story): string[] {
  const namen = [...story.mainContentContainer.namedContent.keys()];
  return namen.filter((n) => !n.startsWith('.') && n !== 'global decl').sort();
}

/** Meternamen in Ink (7.1): de lijst uit hoofdstuk 9 (game/meters.ts). */
export { METERS };

/** De wereld zoals Ink haar ziet, uit de spelstatus. Een onbekende meter is een fout. */
export function spelWereld(g: GameState, jubileum: () => number): Wereld {
  const naam = (n: string): MeterNaam => {
    if (!isMeter(n)) throw new Error(`onbekende meter "${n}" (bekend: ${METERS.join(', ')})`);
    return n;
  };
  return {
    meter: (n) => waarde(g.meters, naam(n)),
    verschuif: (n, s) => {
      verschuifMeter(g.meters, naam(n), s);
    },
    maand: () => g.clock.maand + 1,
    dag: () => g.clock.dag + 1,
    uur: () => Math.floor(g.clock.minuut / 60),
    weer: () => g.weer.fase,
    jubileum,
    gestolen: () => g.gestolen !== null,
    klus: (k) => meldKlus(g, k),
    spoor: (n) => zetSpoor(g, n),
    ...missieFuncties(g),
    lot: (v) => {
      if (!isVraag(v)) throw new Error(`onbekende vraag "${v}" (bekend: thanh, ti, huis)`);
      return lot(g.meters, v);
    },
    kieu: () => kieuGroep(g.meters, g.maandStand.verloop.klussen.laatste),
    magLot: () => kanVragen(g.lot, g.clock),
    envelop: () => envelopBezoek(g),
    ...aanhoudingFuncties(g),
  };
}
