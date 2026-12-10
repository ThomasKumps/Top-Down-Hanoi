import { PALETTE } from '../core/palette';
import { MAANDEN, isNacht, uur } from '../game/clock';
import { useGameValue } from './useGameValue';
import { Geld } from './Geld';

/** In beeld volgens 1.8: alleen Geld (in đồng, 9.2), de maand en een icoon voor dag of nacht. */
export function Hud() {
  const maand = useGameValue((g) => MAANDEN[g.clock.maand]);
  const nacht = useGameValue((g) => isNacht(uur(g.clock)));
  // Bel bij een naderende trein (5.1): zichtbaar tijdens de waarschuwing
  // Weer: regen of bewolking verdringt het dag-icoon
  const weer = useGameValue((g) => (g.weer.regen > 0.02 ? 'regen' : g.weer.bewolking > 0.5 ? 'wolk' : null));
  const trein = useGameValue((g) => g.trein.fase === 'waarschuwing');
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
        whiteSpace: 'nowrap',
      }}
    >
      <Geld />
      <span style={{ opacity: 0.5, margin: '0 8px' }}>·</span>
      {maand} {weer === 'regen' ? '🌧' : weer === 'wolk' ? '☁' : nacht ? '☾' : '☀'}
      {trein && <span style={{ marginLeft: 8, color: PALETTE.familie.hoofd }}>🔔 Train</span>}
    </div>
  );
}
