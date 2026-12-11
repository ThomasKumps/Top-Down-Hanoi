/**
 * Opstelling per missie (hoofdstuk 11): wie er staat als een missie begint, met de gereedschappen
 * uit hoofdstuk 10. Schrijft in `npc` (geen React). Mei komt hier in stap 4.
 */
import { npc } from '../npc/store';
import { zetOverdracht } from '../npc/overdracht';
import type { Vrij } from '../npc/zicht';
import type { Layout } from '../world/generate';

type Zet = (layout: Layout, vrij: Vrij, plekken: Record<string, { x: number; z: number }>, t: number) => void;

const OPSTELLING: Record<string, Zet> = {
  // Proefmissie: Mark en Jodie aan het stalletje bij de zilverwinkel, Lâm in zijn deur
  proef: (layout, vrij, plekken, t) => {
    const s = zetOverdracht(layout, vrij, plekken.zilverwinkel ?? { x: 0, z: 0 }, t);
    if (!s) return;
    npc.kijkers = [...s.klanten.leden, s.o.lam];
    npc.klanten = s.klanten;
    npc.overdracht = s.o;
    npc.volgen = null;
  },
};

export function zetOp(id: string, layout: Layout, vrij: Vrij, plekken: Record<string, { x: number; z: number }>, t: number) {
  OPSTELLING[id]?.(layout, vrij, plekken, t);
}

/** Na de missie: haar kijkers, klanten en overdracht weg. */
export function ruimOp() {
  npc.kijkers = [];
  npc.klanten = null;
  npc.overdracht = null;
  npc.volgen = null;
}
