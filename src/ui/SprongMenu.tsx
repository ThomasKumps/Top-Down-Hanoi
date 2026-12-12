import { useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { PALETTE } from '../core/palette';
import { MAANDEN } from '../game/clock';
import { PROFIELEN, sprongPunten, type ProfielId } from '../game/sprong';
import { doeSprong, inSprong, sprongProfiel } from '../game/sprongModus';
import { BEATS } from '../opening/opening';
import { springNaarOpening } from '../opening/openingModus';
import { useGameValue } from './useGameValue';

const P = PALETTE;
const PROFIEL_SLEUTEL = 'gta-hanoi:sprongprofiel';

function leesProfiel(): ProfielId {
  try {
    const v = localStorage.getItem(PROFIEL_SLEUTEL) as ProfielId | null;
    return v && PROFIELEN.some((p) => p.id === v) ? v : 'familie';
  } catch {
    return 'familie';
  }
}

/**
 * Het sprongmenu (14.1): kies een profiel (de routes van de balanstest; alleen namen), dan een punt.
 * Om te testen: een sprong speelt in een eigen save. Op het titelscherm en in het testpaneel.
 */
export function SprongMenu({ onClose }: { onClose: () => void }) {
  const [profiel, setProfiel] = useState<ProfielId>(leesProfiel);
  const kies = (p: ProfielId) => {
    setProfiel(p);
    try {
      localStorage.setItem(PROFIEL_SLEUTEL, p);
    } catch {
      /* negeren */
    }
  };
  const punten = sprongPunten();
  const maanden = [...new Set(punten.map((p) => p.maand))];
  // Via een portaal: boven het titelscherm en het testpaneel, wat het ook opent
  return createPortal(
    <div style={vlak} onPointerDown={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>Jump</div>
        <button style={{ ...knop, ...stil }} onClick={onClose}>
          Back
        </button>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {PROFIELEN.map((p) => (
          <button key={p.id} style={{ ...knop, ...(profiel === p.id ? {} : stil), height: 30, fontSize: 13 }} onClick={() => kies(p.id)}>
            {p.naam}
          </button>
        ))}
      </div>
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 4 }}>Opening (start values)</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {BEATS.map((b) => (
              <button key={b.id} style={{ ...knop, fontWeight: 400 }} onClick={() => springNaarOpening(b.id)}>
                {b.id === 0 ? 'Opening' : b.naam}
              </button>
            ))}
          </div>
        </div>
        {maanden.map((m) => (
          <div key={m} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 4 }}>{MAANDEN[m]}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {punten
                .filter((p) => p.maand === m)
                .map((p) => (
                  <button
                    key={p.id}
                    style={{ ...knop, textAlign: 'left', fontWeight: 400, opacity: profiel === 'start' && m > 0 ? 0.4 : 1 }}
                    disabled={profiel === 'start' && m > 0}
                    onClick={() => doeSprong(p, profiel)}
                  >
                    {p.naam}
                    {p.plek === 'meer' && <span style={{ opacity: 0.6, fontSize: 12 }}> · the lake</span>}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

/** Het label zolang een sprong loopt (14.1): klein en gedempt, rechtsboven. */
export function SprongLabel() {
  const titel = useGameValue((g) => g.titel);
  if (!inSprong() || titel) return null;
  const p = PROFIELEN.find((x) => x.id === sprongProfiel());
  return (
    <div
      style={{
        position: 'fixed',
        top: 'calc(62px + env(safe-area-inset-top))',
        right: 'calc(10px + env(safe-area-inset-right))',
        zIndex: 9,
        fontSize: 11,
        padding: '2px 8px',
        borderRadius: 4,
        background: `${P.stad.basis}aa`,
        color: P.westerlingen.hoofd,
        opacity: 0.75,
        pointerEvents: 'none',
      }}
    >
      Jump{p ? ` · ${p.naam}` : ''}
    </div>
  );
}

const vlak: CSSProperties = {
  position: 'fixed',
  // Onderaan ruimte voor de OSM-vermelding (regel 8)
  inset: 'calc(10px + env(safe-area-inset-top)) calc(10px + env(safe-area-inset-right)) calc(26px + env(safe-area-inset-bottom)) calc(10px + env(safe-area-inset-left))',
  zIndex: 40, // boven het testpaneel (20), onder niets
  display: 'flex',
  flexDirection: 'column',
  padding: 14,
  borderRadius: 10,
  background: `${P.stad.basis}f2`,
  color: P.westerlingen.hoofd,
  boxSizing: 'border-box',
};

const knop: CSSProperties = {
  minHeight: 34,
  padding: '4px 14px',
  borderRadius: 6,
  border: 'none',
  background: P.westerlingen.hoofd,
  color: P.stad.basis,
  fontFamily: 'inherit',
  fontSize: 14,
  fontWeight: 600,
  touchAction: 'manipulation',
};

const stil: CSSProperties = {
  background: 'transparent',
  color: P.westerlingen.hoofd,
  border: `1px solid ${P.westerlingen.hoofd}66`,
};
