/**
 * Plekken met een naam voor de missies (hoofdstuk 11): het beginpunt en de doelen van stappen.
 * Puur: hangt alleen af van de vorm van de straat (seed). Mei voegt hier in stap 4 het hotel,
 * de karaokebar en het bia hơi-hoekje toe (11.5: aan Hàng Bạc).
 */
import type { Layout } from '../world/generate';
import { parcelFrame } from '../world/facades';
import { zetOverdracht } from '../npc/overdracht';
import type { Vrij } from '../npc/zicht';

export type Plek = { x: number; z: number; naam: string };

export function missiePlekken(layout: Pick<Layout, 'street' | 'sidewalk' | 'keys'>, vrij: Vrij): Record<string, Plek> {
  const uit: Record<string, Plek> = {};
  for (const k of layout.keys) {
    if (k.straat !== layout.street.def.id) continue;
    const [x, , z] = parcelFrame(layout.street, k).world(0, 0, 1.6);
    uit[k.id] = { x, z, naam: k.naamEn };
  }
  // Proefmissie: het eetstalletje het dichtst bij de zilverwinkel en de deur van Lâm (10.4 stap 5)
  const bij = uit.zilverwinkel ?? { x: 0, z: 0 };
  const s = zetOverdracht(layout, vrij, bij, 0);
  if (s) {
    uit.stalletje = { ...s.o.tafel, naam: 'Bún chả stall' };
    uit.deur = { x: s.o.lam.k.x, z: s.o.lam.k.z, naam: "Lâm's door" };
  }
  return uit;
}
