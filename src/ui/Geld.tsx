import { useEffect, useRef, useState } from 'react';
import { geldTekst, waarde } from '../game/meters';
import { useGameValue } from './useGameValue';

/** Hoe lang Geld optelt of aftelt (9.2): een halve seconde, zonder geluid. */
export const GELD_TEL_S = 0.5;

/** Geld op het scherm (1.8, 9.2): het enige getal, in đồng. */
export function Geld() {
  const doel = useGameValue((g) => waarde(g.meters, 'geld'));
  const [toon, setToon] = useState(doel);
  const nu = useRef(doel);
  useEffect(() => {
    const van = nu.current;
    if (van === doel) return;
    const start = performance.now();
    let id = 0;
    const stap = () => {
      const t = Math.min(1, (performance.now() - start) / (GELD_TEL_S * 1000));
      // In stappen van een tiende munt (50.000 ₫), zodat het optellen leesbaar blijft
      nu.current = t >= 1 ? doel : Math.round((van + (doel - van) * t) * 10) / 10;
      setToon(nu.current);
      if (t < 1) id = requestAnimationFrame(stap);
    };
    id = requestAnimationFrame(stap);
    return () => cancelAnimationFrame(id);
  }, [doel]);
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{geldTekst(toon)}</span>;
}
