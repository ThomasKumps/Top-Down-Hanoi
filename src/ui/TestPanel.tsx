import { PALETTE } from '../core/palette';
import { useState, type CSSProperties } from 'react';
import { clampJubileum, type WorldSettings } from '../core/settings';

const paneel: CSSProperties = {
  position: 'fixed',
  top: 'calc(8px + env(safe-area-inset-top))',
  right: 'calc(8px + env(safe-area-inset-right))',
  zIndex: 20,
  background: 'rgba(28,31,38,0.85)',
  color: PALETTE.westerlingen.hoofd,
  borderRadius: 10,
  padding: '8px 10px',
  fontSize: 13,
  width: 220,
  boxSizing: 'border-box',
};
const knop: CSSProperties = {
  font: 'inherit',
  fontSize: 14,
  minWidth: 36,
  height: 32,
  borderRadius: 6,
  border: '1px solid rgba(243,238,226,0.35)',
  background: 'rgba(243,238,226,0.1)',
  color: PALETTE.westerlingen.hoofd,
  touchAction: 'manipulation',
};
const rij: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 };

type Props = { settings: WorldSettings; onChange: (s: WorldSettings) => void };

/** Testpaneel (3.3): seed, jubileumniveau en dag/nacht. Wijzigingen werken meteen. */
export function TestPanel({ settings, onChange }: Props) {
  const [open, setOpen] = useState(true);
  const set = (patch: Partial<WorldSettings>) => onChange({ ...settings, ...patch });

  if (!open) {
    return (
      <button style={{ ...paneel, width: 'auto', padding: '6px 12px', ...{ border: 'none', font: 'inherit', fontSize: 13 } }} onClick={() => setOpen(true)}>
        Test ▾
      </button>
    );
  }
  return (
    <div style={paneel} onPointerDown={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Testpaneel</strong>
        <button style={{ ...knop, height: 26, minWidth: 30 }} onClick={() => setOpen(false)} aria-label="Sluiten">
          ▴
        </button>
      </div>

      <div style={rij}>
        <span style={{ width: 62 }}>Seed</span>
        <button style={knop} onClick={() => set({ seed: Math.max(0, settings.seed - 1) })}>−</button>
        <input
          style={{ ...knop, width: 64, textAlign: 'center', fontSize: 16 }}
          type="number"
          inputMode="numeric"
          value={settings.seed}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            if (Number.isFinite(n) && n >= 0) set({ seed: n });
          }}
        />
        <button style={knop} onClick={() => set({ seed: settings.seed + 1 })}>+</button>
      </div>
      <div style={rij}>
        <span style={{ width: 62 }}></span>
        {/* Een nieuwe seed kiezen mag wel willekeurig: het is de seed zelf, niet de wereld. */}
        <button style={{ ...knop, flex: 1 }} onClick={() => set({ seed: Math.floor(Math.random() * 100000) })}>
          🎲 Willekeurig
        </button>
      </div>

      <div style={rij}>
        <span style={{ width: 62 }}>Jubileum</span>
        <input
          style={{ flex: 1 }}
          type="range"
          min={0}
          max={5}
          step={1}
          value={settings.jubileum}
          onChange={(e) => set({ jubileum: clampJubileum(Number(e.target.value)) })}
        />
        <span style={{ width: 14, textAlign: 'right' }}>{settings.jubileum}</span>
      </div>

      <div style={rij}>
        <span style={{ width: 62 }}>Tijd</span>
        <button style={{ ...knop, flex: 1, background: !settings.nacht ? 'rgba(201,166,107,0.5)' : knop.background }} onClick={() => set({ nacht: false })}>
          ☀ Dag
        </button>
        <button style={{ ...knop, flex: 1, background: settings.nacht ? 'rgba(115,147,167,0.5)' : knop.background }} onClick={() => set({ nacht: true })}>
          ☾ Nacht
        </button>
      </div>
    </div>
  );
}
