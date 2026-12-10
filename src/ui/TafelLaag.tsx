import { OVERGANG_S, useTafel } from '../tafel/tafel';

/**
 * Over het tafelbeeld: de donkere randen (8.2, vignet in plaats van nabewerking) en de overgang
 * naar zwart tussen straat en tafel (8.1).
 */
export function TafelLaag() {
  const t = useTafel();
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
