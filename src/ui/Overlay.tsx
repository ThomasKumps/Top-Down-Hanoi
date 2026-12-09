import { PALETTE } from '../core/palette';
import type { CSSProperties } from 'react';

const attributie: CSSProperties = {
  position: 'fixed',
  right: 'calc(6px + env(safe-area-inset-right))',
  bottom: 'calc(4px + env(safe-area-inset-bottom))',
  fontSize: 10,
  padding: '2px 6px',
  borderRadius: 4,
  background: 'rgba(28,31,38,0.7)',
  color: PALETTE.westerlingen.hoofd,
  pointerEvents: 'auto',
  zIndex: 16, // boven het tekstvak (regel 8: altijd in beeld)
};

/** Verplichte vermelding voor de OSM-data (3.1). Altijd in beeld. */
export function OsmAttributie() {
  return (
    <a style={{ ...attributie, textDecoration: 'none' }} href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
      © OpenStreetMap-bijdragers
    </a>
  );
}

/** Het spel is voor een liggend scherm; staand vragen we om te draaien. */
export function DraaiMelding() {
  return (
    <div className="draai-melding">
      <div>
        <div style={{ fontSize: 40 }}>⟲</div>
        Rotate your phone
      </div>
    </div>
  );
}
