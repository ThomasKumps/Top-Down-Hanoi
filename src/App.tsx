import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from './core/palette';
import { DEFAULT_SETTINGS } from './core/settings';
import { WorldCamera } from './camera/WorldCamera';
import { World } from './world/World';
import type { StreetDef } from './world/street';

/** Stap 4: rechte proefstraat om de gevelgenerator te bekijken. */
const PROEFSTRAAT: StreetDef = {
  id: 'proef',
  name: 'Proefstraat',
  points: [[-60, 0], [60, 0]],
  roadWidth: 7,
  sidewalkWidth: 2.5,
  gaps: [{ side: 1, s: 70, width: 7 }],
};

export function App() {
  const target = useRef(new THREE.Vector3(0, 0, 0));
  return (
    <Canvas dpr={[1, 2]}>
      <color attach="background" args={[PALETTE.stad.basis]} />
      <WorldCamera target={target} />
      <hemisphereLight args={[PALETTE.westerlingen.hoofd, PALETTE.stad.basis, 0.9]} />
      <directionalLight position={[-20, 40, 15]} intensity={2.2} color={PALETTE.westerlingen.hoofd} />
      <World def={PROEFSTRAAT} settings={DEFAULT_SETTINGS} />
    </Canvas>
  );
}
