import { useRef, useState, type PointerEvent } from 'react';
import { joystick } from '../player/input';

const STRAAL = 52; // px

/**
 * Virtuele joystick links (1.8). Raak ergens in de linkerhelft aan: de joystick verschijnt
 * onder je duim. Zonder aanraking staat hij als hint linksonder.
 */
export function Joystick() {
  const [base, setBase] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pointer = useRef<number | null>(null);

  const update = (e: PointerEvent, b: { x: number; y: number }) => {
    let dx = e.clientX - b.x;
    let dy = e.clientY - b.y;
    const len = Math.hypot(dx, dy);
    if (len > STRAAL) {
      dx = (dx / len) * STRAAL;
      dy = (dy / len) * STRAAL;
    }
    setKnob({ x: dx, y: dy });
    // Kleine dode zone, daarna lineair tot volle snelheid aan de rand
    const m = Math.min(1, len / STRAAL);
    const mag = m < 0.12 ? 0 : (m - 0.12) / 0.88;
    joystick.x = len > 0 ? (dx / Math.min(len, STRAAL)) * mag : 0;
    joystick.y = len > 0 ? (dy / Math.min(len, STRAAL)) * mag : 0;
  };

  const end = () => {
    pointer.current = null;
    setBase(null);
    setKnob({ x: 0, y: 0 });
    joystick.x = 0;
    joystick.y = 0;
  };

  const shown = base ?? { x: 0, y: 0 };
  return (
    <div
      style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: '45%', zIndex: 5, touchAction: 'none' }}
      onPointerDown={(e) => {
        if (pointer.current !== null) return;
        pointer.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        const b = { x: e.clientX, y: e.clientY };
        setBase(b);
        update(e, b);
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pointer.current && base) update(e, base);
      }}
      onPointerUp={(e) => e.pointerId === pointer.current && end()}
      onPointerCancel={(e) => e.pointerId === pointer.current && end()}
    >
      <div
        style={{
          position: 'fixed',
          left: base ? shown.x - STRAAL : `calc(28px + env(safe-area-inset-left))`,
          top: base ? shown.y - STRAAL : undefined,
          bottom: base ? undefined : 28,
          width: STRAAL * 2,
          height: STRAAL * 2,
          borderRadius: '50%',
          border: '2px solid rgba(243,238,226,0.35)',
          background: 'rgba(28,31,38,0.25)',
          opacity: base ? 1 : 0.5,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: STRAAL - 22 + knob.x,
            top: STRAAL - 22 + knob.y,
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'rgba(243,238,226,0.55)',
          }}
        />
      </div>
    </div>
  );
}
