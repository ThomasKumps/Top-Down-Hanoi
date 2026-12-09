import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from '../core/palette';
import { focus, game } from '../game/state';

/** Gedeelde verwijzing naar de pijl in de interface (EdgeArrow). */
export const pijl: { el: HTMLDivElement | null } = { el: null };

const v = new THREE.Vector3();

/**
 * Lampionsymbool boven het doel (1.7, 5.1) en de besturing van de pijl aan de rand van het
 * beeld als het doel buiten zicht is.
 */
export function TargetMarker() {
  const g = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  useFrame(() => {
    const d = game.doel;
    const grp = g.current;
    if (grp) {
      grp.visible = !!d;
      if (d) grp.position.set(d.x, 5.2 + Math.sin(game.time * 2) * 0.15, d.z);
    }
    const el = pijl.el;
    if (!el) return;
    if (!d) {
      el.style.display = 'none';
      return;
    }
    v.set(d.x, 2, d.z).project(camera);
    const binnen = Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.88;
    const f = focus(game);
    const ver = Math.hypot(d.x - f.x, d.z - f.z);
    if (binnen || ver < 3) {
      el.style.display = 'none';
      return;
    }
    // Richting op het scherm vanaf het midden, vastgezet op de rand
    const hoek = Math.atan2(-v.y * size.height, v.x * size.width);
    const rx = size.width / 2 - 44, ry = size.height / 2 - 44;
    const t = Math.min(rx / Math.abs(Math.cos(hoek) || 1e-6), ry / Math.abs(Math.sin(hoek) || 1e-6));
    const px = size.width / 2 + Math.cos(hoek) * t;
    const py = size.height / 2 + Math.sin(hoek) * t;
    el.style.display = 'block';
    el.style.transform = `translate(${px - 18}px, ${py - 18}px) rotate(${hoek}rad)`;
  });

  return (
    <group ref={g} visible={false}>
      {/* Kleine lampion: rood lijf, gele kapjes, licht zichzelf */}
      <mesh>
        <sphereGeometry args={[0.38, 16, 12]} />
        <meshBasicMaterial color={PALETTE.jubileum.hoofd} />
      </mesh>
      {[0.36, -0.36].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.16, 0.16, 0.1, 12]} />
          <meshBasicMaterial color={PALETTE.jubileum.accent} />
        </mesh>
      ))}
      <mesh position-y={-0.62}>
        <cylinderGeometry args={[0.02, 0.02, 0.35, 6]} />
        <meshBasicMaterial color={PALETTE.jubileum.accent} />
      </mesh>
    </group>
  );
}

/** Zachte pijl aan de rand van het beeld die naar het doel wijst. */
export function EdgeArrow() {
  return (
    <div
      ref={(el) => {
        pijl.el = el;
      }}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: 36,
        height: 36,
        display: 'none',
        zIndex: 7,
        pointerEvents: 'none',
        color: PALETTE.jubileum.hoofd,
        fontSize: 30,
        lineHeight: '36px',
        textAlign: 'center',
        opacity: 0.85,
        textShadow: `0 0 6px ${PALETTE.jubileum.accent}`,
      }}
    >
      ➤
    </div>
  );
}
