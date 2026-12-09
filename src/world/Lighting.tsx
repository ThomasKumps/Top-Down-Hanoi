import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from '../core/palette';

/**
 * Eenvoudig licht voor de stijltest (1.4). Dag: hard zonlicht met korte schaduwen.
 * Nacht: gedempt en koel; borden, ramen en lampen geven zelf licht (onbelichte materialen).
 * Volledig licht en weer volgen in hoofdstuk 6.
 */
export function Lighting({ nacht, target }: { nacht: boolean; target: React.RefObject<THREE.Vector3> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  useFrame(() => {
    glow.current?.position.set(target.current.x, 3, target.current.z + 1);
    const l = sun.current;
    if (!l) return;
    // Het schaduwvak volgt de speler, zodat een kleine schaduwkaart volstaat.
    const t = target.current;
    l.position.set(t.x - 10, 40, t.z + 8); // hoge zon: korte schaduwen (1.4)
    l.target.position.set(t.x, 0, t.z);
    l.target.updateMatrixWorld();
  });
  return (
    <>
      <color attach="background" args={[PALETTE.stad.basis]} />
      <hemisphereLight
        args={nacht ? [PALETTE.familie.accent, PALETTE.stad.basis, 1.1] : [PALETTE.westerlingen.hoofd, PALETTE.stad.basis, 1.0]}
      />
      <directionalLight
        ref={sun}
        intensity={nacht ? 0.7 : 2.4}
        color={nacht ? PALETTE.familie.accent : PALETTE.westerlingen.hoofd}
        castShadow={!nacht}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0008}
      />
      {/* 's Nachts een warme lichtvlek rond de speler, zodat die leesbaar blijft (1.7) */}
      <pointLight ref={glow} visible={nacht} intensity={nacht ? 18 : 0} distance={10} decay={1.6} color={PALETTE.familie.hoofd} />
    </>
  );
}
