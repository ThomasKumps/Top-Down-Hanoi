import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from './core/palette';
import { DEFAULT_SETTINGS } from './core/settings';
import { WorldCamera } from './camera/WorldCamera';
import { World } from './world/World';
import { HANG_BAC } from './world/hangBac';
import { DraaiMelding, OsmAttributie } from './ui/Overlay';

export function App() {
  const target = useRef(new THREE.Vector3(-60, 0, -9));
  return (
    <>
    <Canvas dpr={[1, 2]}>
      <color attach="background" args={[PALETTE.stad.basis]} />
      <WorldCamera target={target} />
      <hemisphereLight args={[PALETTE.westerlingen.hoofd, PALETTE.stad.basis, 0.9]} />
      <directionalLight position={[-20, 40, 15]} intensity={2.2} color={PALETTE.westerlingen.hoofd} />
      <World def={HANG_BAC} settings={DEFAULT_SETTINGS} />
    </Canvas>
    <OsmAttributie />
    <DraaiMelding />
    </>
  );
}
