import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { dialoogNu, inkVar, startGesprek } from '../dialog/dialoog';
import { tafelNu } from '../tafel/tafel';
import { game } from '../game/state';
import { kaartNa, leesVars, VAR_NAMEN } from '../opening/opening';
import { beatAf, huidigeBeat, inOpening } from '../opening/openingModus';

const P = PALETTE;
/** Zwart na het laden, voor de wereld verschijnt (s, voorstel). */
export const OPENING_ZWART_S = 1.0;
/** De overgang naar en uit het zwart (s). */
export const OPENING_FADE_S = 0.6;
/** Hoe lang een kaartje in het zwart blijft (s, voorstel). */
export const OPENING_KAART_S = 2.8;

/**
 * De regie van de opening (hoofdstuk 15): elke beat begint in het zwart, de wereld verschijnt, de
 * knoop van de beat speelt; als ze klaar is, wordt het weer zwart (met een kaartje na de koude
 * opening en na het kantoor) en gaat het spel door naar de volgende beat.
 */
export function Opening() {
  const [actief] = useState(() => inOpening());
  const [zwart, setZwart] = useState(true);
  const [kaart, setKaart] = useState<{ titel: string; onder?: string } | null>(null);
  const fase = useRef<'wacht' | 'speelt' | 'af'>('wacht');

  useEffect(() => {
    if (!actief) return;
    const beat = huidigeBeat();
    if (!beat) return;
    const t = setTimeout(() => {
      setZwart(false);
      startGesprek(beat.knoop);
      fase.current = 'speelt';
    }, OPENING_ZWART_S * 1000);
    let raf = 0;
    let gezien = false;
    const kijk = () => {
      raf = requestAnimationFrame(kijk);
      if (fase.current !== 'speelt' || game.pauze) return;
      const loopt = dialoogNu().actief || tafelNu().open;
      if (loopt) gezien = true;
      else if (gezien) {
        // De beat is af: de keuzes uit Ink, dan zwart en verder
        fase.current = 'af';
        const vars = leesVars(Object.fromEntries(VAR_NAMEN.map((n) => [n, inkVar(n)])));
        setZwart(true);
        const k = kaartNa(beat.id);
        const naZwart = OPENING_FADE_S * 1000;
        setTimeout(() => setKaart(k), naZwart);
        setTimeout(() => beatAf(vars), naZwart + (k ? (OPENING_KAART_S + OPENING_FADE_S) * 1000 : 200));
      }
    };
    raf = requestAnimationFrame(kijk);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [actief]);

  if (!actief) return null;
  return (
    <div style={{ ...vlak, opacity: zwart ? 1 : 0 }}>
      {kaart && (
        <div style={{ textAlign: 'center', animation: `openingKaart ${OPENING_FADE_S}s ease-in` }}>
          <div style={{ fontSize: kaart.onder ? 52 : 30, fontWeight: kaart.onder ? 700 : 600, letterSpacing: kaart.onder ? 6 : 0 }}>{kaart.titel}</div>
          {kaart.onder && <div style={{ fontSize: 20, marginTop: 18, opacity: 0.85 }}>{kaart.onder}</div>}
        </div>
      )}
      <style>{'@keyframes openingKaart { from { opacity: 0 } to { opacity: 1 } }'}</style>
    </div>
  );
}

const vlak: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 30,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: P.stad.basis,
  color: P.westerlingen.hoofd,
  transition: `opacity ${OPENING_FADE_S}s ease-in-out`,
  pointerEvents: 'none',
};
