import { Story } from 'inkjs';
import json from 'virtual:ink-story';
import type { GameState } from '../game/state';
import { koppel, type Wereld } from './reader';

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

/** Meternamen in Ink (7.1) → waar ze in de spelstatus staan. */
export const METERS = ['geld', 'test', 'gewoon', 'onderwereld'] as const;

/** De wereld zoals Ink haar ziet, uit de spelstatus. Een onbekende meter is een fout. */
export function spelWereld(g: GameState, jubileum: () => number): Wereld {
  const plek = (naam: string): { lees(): number; zet(v: number): void } => {
    switch (naam) {
      case 'geld':
      case 'test':
        return { lees: () => g.meters[naam], zet: (v) => (g.meters[naam] = v) };
      case 'gewoon':
        return { lees: () => g.repGewoon, zet: (v) => (g.repGewoon = v) };
      case 'onderwereld':
        return { lees: () => g.repOnderwereld, zet: (v) => (g.repOnderwereld = v) };
    }
    throw new Error(`onbekende meter "${naam}" (bekend: ${METERS.join(', ')})`);
  };
  return {
    meter: (n) => plek(n).lees(),
    verschuif: (n, s) => {
      const m = plek(n);
      m.zet(m.lees() + s);
    },
    maand: () => g.clock.maand + 1,
    dag: () => g.clock.dag + 1,
    uur: () => Math.floor(g.clock.minuut / 60),
    weer: () => g.weer.fase,
    jubileum,
    gestolen: () => g.gestolen !== null,
  };
}
