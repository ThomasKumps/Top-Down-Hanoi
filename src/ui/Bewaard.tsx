import { useEffect, useRef, useState } from 'react';
import { PALETTE } from '../core/palette';
import { useGameValue } from './useGameValue';

/** Hoe lang *Saved* in beeld staat (14.5 nr. 5, voorstel). */
export const BEWAARD_S = 1;

/**
 * Het teken van bewaren (14.1): bij slapen en bij het maandbegin kort *Saved* naast het
 * notitieboekje. Wacht tot het spel niet stilstaat (het maandscherm), zodat je het ziet.
 */
export function Bewaard() {
  const teken = useGameValue((g) => g.bewaardTeken);
  const stil = useGameValue((g) => g.pauze);
  const gezien = useRef(teken);
  const [wacht, setWacht] = useState(false);
  const [toon, setToon] = useState(false);
  useEffect(() => {
    if (teken === gezien.current) return;
    gezien.current = teken;
    setWacht(true);
  }, [teken]);
  useEffect(() => {
    if (!wacht || stil) return;
    setWacht(false);
    setToon(true);
    const t = setTimeout(() => setToon(false), BEWAARD_S * 1000);
    return () => clearTimeout(t);
  }, [wacht, stil]);
  return (
    <div
      style={{
        position: 'fixed',
        top: 'calc(20px + env(safe-area-inset-top))',
        right: 'calc(66px + env(safe-area-inset-right))',
        zIndex: 9,
        padding: '4px 10px',
        borderRadius: 6,
        fontSize: 13,
        background: PALETTE.westerlingen.hoofd,
        color: PALETTE.stad.basis,
        opacity: toon ? 0.95 : 0,
        transition: 'opacity 0.3s',
        pointerEvents: 'none',
      }}
    >
      Saved
    </div>
  );
}
