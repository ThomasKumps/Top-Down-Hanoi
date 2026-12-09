import { Canvas } from '@react-three/fiber';
import { PALETTE } from './core/palette';

export function App() {
  return (
    <Canvas>
      <color attach="background" args={[PALETTE.stad.basis]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} />
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.stad.hoofd} />
      </mesh>
    </Canvas>
  );
}
