import { PALETTE } from '../core/palette';
import { MAANDEN, isNacht, uur } from '../game/clock';
import { useGameValue } from './useGameValue';

/** In beeld volgens 1.8: alleen Geld (later), de maand en een icoon voor dag of nacht. */
export function Hud() {
  const maand = useGameValue((g) => MAANDEN[g.clock.maand]);
  const nacht = useGameValue((g) => isNacht(uur(g.clock)));
  return (
    <div
      style={{
        position: 'fixed',
        top: 'calc(8px + env(safe-area-inset-top))',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 8,
        padding: '4px 12px',
        borderRadius: 14,
        background: `${PALETTE.stad.basis}aa`,
        color: PALETTE.westerlingen.hoofd,
        fontSize: 14,
        pointerEvents: 'none',
      }}
    >
      {maand} {nacht ? '☾' : '☀'}
    </div>
  );
}
