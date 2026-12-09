import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from '../core/palette';
import { focus, game } from '../game/state';
import { CLAXON_BEREIK } from '../game/horn';

/** Uitdijende ring op de grond bij het claxonneren: zo zie je het bereik. */
export function HornRing() {
  const m = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const r = m.current;
    if (!r) return;
    const t = game.hornAge / 0.5;
    r.visible = t < 1;
    if (!r.visible) return;
    const f = focus(game);
    r.position.set(f.x, 0.05, f.z);
    r.scale.setScalar(0.5 + t * (CLAXON_BEREIK - 0.5));
    (r.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - t);
  });
  return (
    <mesh ref={m} rotation-x={-Math.PI / 2} visible={false}>
      <ringGeometry args={[0.92, 1, 40]} />
      <meshBasicMaterial color={PALETTE.familie.hoofd} transparent depthWrite={false} />
    </mesh>
  );
}
