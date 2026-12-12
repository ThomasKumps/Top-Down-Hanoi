import type { CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { hulpGedaan, hulpTeller } from './hulp';
import { useGameValue } from './useGameValue';

const P = PALETTE;

/** De drie hulpwoorden (15.1): klein en gedempt, naast de joystick, de actieknop en de claxon. */
export function Hulp() {
  useGameValue(() => hulpTeller());
  const mode = useGameValue((g) => g.mode);
  const praat = useGameValue((g) => g.praatbaar !== null);
  const titel = useGameValue((g) => g.titel);
  if (titel) return null;
  const right = 'calc(20px + env(safe-area-inset-right))';
  return (
    <>
      <style>{'@keyframes hulpPuls { 0%, 100% { opacity: 0.85 } 50% { opacity: 0.45 } }'}</style>
      {!hulpGedaan('move') && <div style={{ ...woord, left: 'calc(52px + env(safe-area-inset-left))', bottom: 142 }}>Move</div>}
      {!hulpGedaan('talk') && praat && <div style={{ ...woord, right: `calc(${right} + 82px)`, bottom: 128 }}>Talk</div>}
      {!hulpGedaan('horn') && mode === 'rijden' && <div style={{ ...woord, right: `calc(${right} + 82px)`, bottom: 152 }}>Horn</div>}
    </>
  );
}

const woord: CSSProperties = {
  position: 'fixed',
  zIndex: 6,
  fontSize: 13,
  padding: '2px 8px',
  borderRadius: 4,
  color: P.westerlingen.hoofd,
  background: `${P.stad.basis}99`,
  opacity: 0.85,
  pointerEvents: 'none',
  animation: 'hulpPuls 1.6s ease-in-out infinite',
};
