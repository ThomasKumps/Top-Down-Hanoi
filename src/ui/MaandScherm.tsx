import { useEffect, useRef, useState } from 'react';
import { game } from '../game/state';
import { MAANDEN } from '../game/clock';
import { PALETTE } from '../core/palette';
import { useGameValue } from './useGameValue';

/** De maand in het Vietnaams (9.2), met de Engelse naam eronder. */
export const MAANDEN_VI = ['Tháng Năm', 'Tháng Sáu', 'Tháng Bảy', 'Tháng Tám', 'Tháng Chín', 'Tháng Mười'] as const;
/** Hoe lang het zwarte beeld blijft staan, en hoe lang het in- en uitfaden duurt (voorstel). */
export const MAANDSCHERM_S = 2;
export const MAANDSCHERM_FADE_S = 0.5;

/**
 * De maandafsluiting op het scherm (9.2): zwart, de nieuwe maand, twee seconden, dan de stad in
 * die maand. Geen meters. De klok staat zolang stil.
 */
export function MaandScherm() {
  const wissel = useGameValue((g) => g.maandWissel);
  const vorige = useRef(wissel);
  const [maand, setMaand] = useState<number | null>(null);
  const [zichtbaar, setZichtbaar] = useState(false);
  useEffect(() => {
    if (wissel === vorige.current) return;
    vorige.current = wissel;
    setMaand(game.clock.maand);
    setZichtbaar(true);
    game.pauze = true;
    // Geen opruimfunctie: de ref zorgt dat elke wissel één keer telt, ook als React het effect herhaalt
    setTimeout(() => {
      setZichtbaar(false);
      game.pauze = game.pauzeMenu || document.hidden;
    }, (MAANDSCHERM_FADE_S + MAANDSCHERM_S) * 1000);
    setTimeout(() => setMaand(null), (2 * MAANDSCHERM_FADE_S + MAANDSCHERM_S) * 1000);
  }, [wissel]);
  if (maand === null) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: PALETTE.stad.basis,
        color: PALETTE.westerlingen.hoofd,
        opacity: zichtbaar ? 1 : 0,
        transition: `opacity ${MAANDSCHERM_FADE_S}s ease-in-out`,
        animation: `maandIn ${MAANDSCHERM_FADE_S}s ease-in-out`,
        pointerEvents: 'auto',
      }}
    >
      <style>{'@keyframes maandIn { from { opacity: 0 } to { opacity: 1 } }'}</style>
      <div style={{ fontSize: 44, fontWeight: 600 }}>{MAANDEN_VI[maand]}</div>
      <div style={{ fontSize: 18, marginTop: 8, opacity: 0.7 }}>{MAANDEN[maand]}</div>
    </div>
  );
}
