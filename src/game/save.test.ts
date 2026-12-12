import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createGameState } from './state';
import {
  _bewaarWeer,
  bewaarMaandbegin,
  deleteSave,
  heeftKapot,
  herstelMaandbegin,
  leesSave,
  loadGame,
  maandbeginnen,
  omzetten,
  saveGame,
  SAVE_VERSIE,
} from './save';

/** Hoofdstuk 14 stap 1: opslaan versie 2 (slots, omzetten, kapotte save, maandbegin). */

class Geheugen {
  m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}

let mem: Geheugen;
beforeEach(() => {
  mem = new Geheugen();
  (globalThis as { localStorage?: unknown }).localStorage = mem;
  _bewaarWeer();
});
afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

const V1 = {
  versie: 1,
  seed: 7,
  savedAt: 1000,
  clock: { maand: 0, dag: 1, minuut: 600 },
  mode: 'lopen',
  duc: { x: 1, z: 2, yaw: 0 },
  scooter: { x: 3, z: 4, yaw: 0 },
  meters: { geld: 5 },
  doel: null,
};

describe('save versie 2', () => {
  it('zet een save van versie 1 om (oude saves zonder plek horen bij Hàng Bạc)', () => {
    mem.setItem('gta-hanoi:save', JSON.stringify(V1));
    const d = loadGame(7);
    expect(d?.versie).toBe(SAVE_VERSIE);
    expect(d?.clock).toEqual(V1.clock);
    expect(d?.meters).toEqual({ geld: 5 });
    // Een andere seed: niet laden, maar ook niet kapot
    expect(loadGame(8)).toBeNull();
    expect(heeftKapot()).toBe(false);
  });

  it('weigert wat geen save is', () => {
    expect(omzetten(null)).toBeNull();
    expect(omzetten({ ...V1, versie: 9 })).toBeNull();
    expect(omzetten({ ...V1, clock: { maand: 'mei' } })).toBeNull();
    expect(omzetten({ ...V1, duc: null })).toBeNull();
    expect(omzetten({ ...V1, mode: 'vliegen' })).toBeNull();
  });

  it('een onleesbare save wordt bewaard als kapot, niet weggegooid', () => {
    mem.setItem('gta-hanoi:save', '{"versie": 1, "clock": kap');
    expect(leesSave().soort).toBe('kapot');
    expect(heeftKapot()).toBe(true);
    expect(mem.getItem('gta-hanoi:save:kapot')).toBe('{"versie": 1, "clock": kap');
    expect(leesSave().soort).toBe('leeg');
    // Nieuw spel laat de kapotte staan
    deleteSave();
    expect(heeftKapot()).toBe(true);
  });

  it('elke plek apart; het maandbegin wordt na een herstel weer het spel', () => {
    const g = createGameState();
    g.meters.geld = 4;
    bewaarMaandbegin(g, 7, null, 'hangBac');
    expect(maandbeginnen()).toEqual([0]);
    // Verder spelen: dag 2, minder geld
    g.clock.dag = 2;
    g.meters.geld = 0;
    saveGame(g, 7, null, 'hangBac');
    saveGame(g, 7, null, 'spoorsteeg');
    expect(loadGame(7)?.meters?.geld).toBe(0);
    expect(herstelMaandbegin('hangBac', 0)).toBe(true);
    const d = loadGame(7)!;
    expect(d.clock.dag).toBe(0);
    expect(d.meters?.geld).toBe(4);
    expect(loadGame(7, 'spoorsteeg')?.clock.dag).toBe(2);
    expect(herstelMaandbegin('hangBac', 3)).toBe(false);
  });

  it('juni: een tweede maandbegin; een sprong raakt het spel niet', () => {
    const g = createGameState();
    bewaarMaandbegin(g, 7, null);
    g.clock.maand = 1;
    bewaarMaandbegin(g, 7, null);
    expect(maandbeginnen()).toEqual([0, 1]);
    g.clock.maand = 3;
    bewaarMaandbegin(g, 7, null, 'hangBac', 'sprong');
    expect(maandbeginnen()).toEqual([0, 1]);
    expect(loadGame(7)?.clock.maand).toBe(1);
    expect(loadGame(7, 'hangBac', 'sprong')?.clock.maand).toBe(3);
  });

  it('nieuw spel wist spel en maandbeginnen van alle plekken, en bewaart daarna niet meer', () => {
    const g = createGameState();
    bewaarMaandbegin(g, 7, null);
    saveGame(g, 7, null, 'hoGuom');
    deleteSave();
    expect(loadGame(7)).toBeNull();
    expect(loadGame(7, 'hoGuom')).toBeNull();
    expect(maandbeginnen()).toEqual([]);
    saveGame(g, 7, null);
    expect(loadGame(7)).toBeNull();
  });
});
