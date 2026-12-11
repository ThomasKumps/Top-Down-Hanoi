import type { CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { buttons } from '../player/input';
import { useGameValue } from './useGameValue';

const base: CSSProperties = {
  position: 'fixed',
  borderRadius: '50%',
  border: `2px solid ${PALETTE.westerlingen.hoofd}55`,
  background: `${PALETTE.stad.basis}88`,
  color: PALETTE.westerlingen.hoofd,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  fontSize: 12,
  lineHeight: 1.1,
  touchAction: 'none',
  zIndex: 6,
  WebkitTapHighlightColor: 'transparent',
};

/** Knop die ingedrukt blijft zolang je duim erop staat. */
function HoldButton({ style, onChange, children }: { style: CSSProperties; onChange: (down: boolean) => void; children: React.ReactNode }) {
  return (
    <div
      style={{ ...base, ...style }}
      onPointerDown={(e) => {
        e.stopPropagation();
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        onChange(true);
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
    >
      {children}
    </div>
  );
}

/** Knop die één keer drukt. */
function TapButton({ style, onTap, onRelease, children }: { style: CSSProperties; onTap: () => void; onRelease?: () => void; children: React.ReactNode }) {
  return (
    <div
      style={{ ...base, ...style }}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (onRelease) (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        onTap();
      }}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
    >
      {children}
    </div>
  );
}

/** Knoppen rechts voor de duim (4.1, bediening). */
export function Controls() {
  const mode = useGameValue((g) => g.mode);
  const canMount = useGameValue((g) => g.canMount);
  const pakbaar = useGameValue((g) => g.pakbaar !== null);
  const praat = useGameValue((g) => g.praatbaar !== null);
  const klant = useGameValue((g) => g.klantActie);
  const actief = mode === 'rijden' || canMount || pakbaar || praat || klant !== null;
  const right = 'calc(20px + env(safe-area-inset-right))';
  return (
    <>
      {/* Actie: grote knop rechts */}
      <TapButton
        style={{
          right,
          bottom: 26,
          width: 92,
          height: 92,
          fontSize: 14,
          opacity: actief ? 1 : 0.45,
          background: actief ? `${PALETTE.familie.accent}cc` : base.background,
        }}
        onTap={() => {
          buttons.action = true;
          buttons.actionHeld = true;
        }}
        onRelease={() => (buttons.actionHeld = false)}
      >
        {mode === 'rijden' ? 'Get off' : praat ? 'Talk' : klant === 'geef' ? 'Hold: hand over' : klant === 'vertel' ? 'Tell' : klant === 'eten' ? 'Eat' : canMount ? 'Ride' : pakbaar ? 'Take' : 'Action'}
      </TapButton>
      {/* Claxon: kleine knop rechts boven */}
      <TapButton
        style={{ right: `calc(${right} + 18px)`, bottom: 136, width: 56, height: 56, fontSize: 22 }}
        onTap={() => (buttons.horn = true)}
      >
        📯
      </TapButton>
      {/* Rennen of remmen: tweede knop links van de actieknop */}
      <HoldButton
        style={{ right: `calc(${right} + 104px)`, bottom: 22, width: 72, height: 72 }}
        onChange={(d) => (buttons.run = d)}
      >
        {mode === 'rijden' ? 'Brake' : 'Run'}
      </HoldButton>
    </>
  );
}
