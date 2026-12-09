import { Billboard, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type * as THREE from 'three';
import { PALETTE } from '../core/palette';
import { game } from '../game/state';
import fontUrl from '../assets/BeVietnamPro-SemiBold.ttf?url';
import { MAX_WOLKJES, npc } from './store';

/** Scheldwolkjes "#@!" boven wie ruzie maakt of uitscheldt (5.4 punt 6). Vaste voorraad, geen React-state. */
export function Bubbles() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const nu = game.time;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const w = npc.wolkjes[i];
      const zichtbaar = !!w && nu >= w.van && nu < w.tot;
      g.visible = zichtbaar;
      if (zichtbaar) {
        const k = Math.min(1, (nu - w.van) * 6);
        g.position.set(w.x, 2.35 + Math.sin(nu * 9 + i) * 0.04, w.z);
        g.scale.setScalar((0.6 + 0.4 * k) * 1.3);
      }
    });
  });
  return (
    <>
      {Array.from({ length: MAX_WOLKJES }, (_, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} visible={false}>
          <Billboard>
            <mesh>
              <boxGeometry args={[0.95, 0.5, 0.05]} />
              <meshBasicMaterial color={PALETTE.westerlingen.hoofd} />
            </mesh>
            <mesh position={[0.15, -0.3, 0]} rotation-z={0.6}>
              <boxGeometry args={[0.16, 0.16, 0.04]} />
              <meshBasicMaterial color={PALETTE.westerlingen.hoofd} />
            </mesh>
            <Text font={fontUrl} position={[0, 0, 0.04]} fontSize={0.34} color={PALETTE.jubileum.hoofd} anchorX="center" anchorY="middle">
              #@!
            </Text>
          </Billboard>
        </group>
      ))}
    </>
  );
}
