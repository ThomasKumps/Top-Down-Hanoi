import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from './core/palette';
import { WorldCamera } from './camera/WorldCamera';

/** Tijdelijke testscène voor stap 3: een raster van 1 m-blokjes om schaal en hoek te controleren. */
function Schaalraster() {
  const blokken = [];
  for (let x = -15; x <= 15; x += 5) {
    blokken.push(
      <mesh key={x} position={[x, 0.5, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={x === 0 ? PALETTE.jubileum.hoofd : PALETTE.stad.hoofd} />
      </mesh>,
    );
  }
  return (
    <>
      {blokken}
      {/* Noordpijl: wijst naar −z */}
      <mesh position={[0, 0.5, -6]}>
        <boxGeometry args={[0.6, 1, 3]} />
        <meshStandardMaterial color={PALETTE.stad.accent} />
      </mesh>
      <gridHelper args={[60, 60, PALETTE.stad.accent, PALETTE.ziekenhuis.basis]} />
    </>
  );
}

export function App() {
  const target = useRef(new THREE.Vector3(0, 0, 0));
  return (
    <Canvas dpr={[1, 2]}>
      <color attach="background" args={[PALETTE.stad.basis]} />
      <WorldCamera target={target} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} />
      <Schaalraster />
    </Canvas>
  );
}
