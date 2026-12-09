import type { CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { buttons } from '../player/input';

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

/** Knoppen rechts voor de duim (4.1, bediening). */
export function Controls() {
  return (
    <HoldButton
      style={{ right: 'calc(24px + env(safe-area-inset-right))', bottom: 30, width: 76, height: 76, fontSize: 13 }}
      onChange={(d) => (buttons.run = d)}
    >
      Run
    </HoldButton>
  );
}
