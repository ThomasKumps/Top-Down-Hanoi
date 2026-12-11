import { mix } from '../core/color';
import { PALETTE as P } from '../core/palette';
import { OVERGANG_S, tempelSpel, useTafel } from '../tafel/tafel';

const TEKST = P.westerlingen.hoofd;
/** Grijs van het stokjesnummer (12.2). */
export const NUMMER_GRIJS = mix(P.ziekenhuis.basis, P.westerlingen.hoofd, 0.35);

/**
 * Over het tafelbeeld: de donkere randen (8.2, vignet in plaats van nabewerking) en de overgang
 * naar zwart tussen straat en tafel (8.1). In het tempelbeeld (12.1) ook de knop om te schudden
 * (vasthouden) en het nummer van het gevallen stokje, even groot in beeld.
 */
export function TafelLaag() {
  const t = useTafel();
  const laat = () => (tempelSpel.vast = false);
  return (
    <>
      {t.toon && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 13,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse 62% 58% at 50% 38%, rgba(28,31,38,0) 45%, rgba(28,31,38,0.6) 80%, rgba(28,31,38,0.92) 100%)',
          }}
        />
      )}
      {t.toon && t.set === 'tempel' && t.schudt && (
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            tempelSpel.vast = true;
          }}
          onPointerUp={laat}
          onPointerCancel={laat}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            position: 'fixed',
            zIndex: 16,
            right: 'calc(20px + env(safe-area-inset-right))',
            bottom: 26,
            width: 104,
            height: 104,
            borderRadius: '50%',
            border: `2px solid ${mix(P.oudeGarde.accent, TEKST, 0.4)}`,
            background: `${P.oudeGarde.accent}cc`,
            color: TEKST,
            font: 'inherit',
            fontSize: 14,
            lineHeight: 1.2,
            touchAction: 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
            animation: 'dlg-fade 0.3s ease-out',
          }}
        >
          Hold to shake
        </button>
      )}
      {t.toon && t.set === 'tempel' && t.groot && t.stokje !== null && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 16,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: TEKST,
            fontSize: 'min(26vh, 150px)',
            fontWeight: 300,
            textShadow: '0 0 24px rgba(28,31,38,0.8)',
            animation: 'dlg-fade 0.5s ease-out',
          }}
        >
          {t.stokje}
        </div>
      )}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 14,
          pointerEvents: t.zwart ? 'auto' : 'none',
          background: 'rgb(28,31,38)',
          opacity: t.zwart ? 1 : 0,
          transition: `opacity ${OVERGANG_S}s ease-in-out`,
        }}
      />
    </>
  );
}
