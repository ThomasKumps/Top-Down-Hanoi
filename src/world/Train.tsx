import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PALETTE, STAD } from '../core/palette';
import { game } from '../game/state';
import { LOC_LENGTE, WAGON_LENGTE, WAGONS, treinDelen } from '../game/train';
import type { Street } from './street';
import { TREIN_BREEDTE } from './spoorsteeg';

const W = TREIN_BREEDTE;

function Blok({ p, s, c, basic }: { p: [number, number, number]; s: [number, number, number]; c: string; basic?: boolean }) {
  return (
    <mesh position={p} castShadow={!basic}>
      <boxGeometry args={s} />
      {basic ? <meshBasicMaterial color={c} /> : <meshStandardMaterial color={c} roughness={0.75} />}
    </mesh>
  );
}

/** Eén wagen; lokale +z is de rijrichting, oorsprong in het midden op de rails. */
function Wagen({ len, loc }: { len: number; loc: boolean }) {
  const ramen = loc ? [] : Array.from({ length: Math.floor((len - 2) / 1.6) }, (_, i) => -len / 2 + 1.6 + i * 1.6);
  return (
    <>
      {/* Onderstel en draaistellen in roest */}
      <Blok p={[0, 0.75, 0]} s={[W - 0.3, 0.45, len - 0.4]} c={STAD.treinRoest} />
      {[-len / 2 + 2, len / 2 - 2].map((z) => (
        <Blok key={z} p={[0, 0.38, z]} s={[W - 0.6, 0.5, 2.2]} c={STAD.wiel} />
      ))}
      {/* Bak in verbleekt blauw, met een gele bies */}
      <Blok p={[0, 2.15, 0]} s={[W, loc ? 2.5 : 2.4, len - 0.5]} c={STAD.treinBlauw} />
      <Blok p={[0, 1.15, 0]} s={[W + 0.02, 0.18, len - 0.5]} c={PALETTE.familie.hoofd} />
      <Blok p={[0, 3.48, 0]} s={[W - 0.25, 0.22, len - 0.7]} c={STAD.treinDak} />
      {ramen.map((z) =>
        [1, -1].map((side) => <Blok key={`${z}${side}`} p={[(side * (W + 0.02)) / 2, 2.45, z]} s={[0.02, 0.7, 1.0]} c={STAD.treinRaam} />),
      )}
      {loc && (
        <>
          {/* Cabine vooraan met voorruit, koplamp en roestige neus */}
          <Blok p={[0, 2.75, len / 2 - 0.24]} s={[W - 0.5, 0.75, 0.04]} c={STAD.treinRaam} />
          <Blok p={[0, 1.3, len / 2 - 0.1]} s={[W - 0.2, 0.9, 0.25]} c={STAD.treinRoest} />
          {[1, -1].map((side) => (
            <Blok key={side} p={[(side * (W + 0.02)) / 2, 2.6, len / 2 - 1.6]} s={[0.02, 0.8, 1.1]} c={STAD.treinRaam} />
          ))}
          <Blok p={[0, 3.6, 0]} s={[0.6, 0.3, len * 0.5]} c={STAD.treinDak} />
        </>
      )}
    </>
  );
}

/** De trein (3.1, 5.1): eenvoudige blokken die over het spoor van het steegje schuiven. */
export function Train({ street, nacht }: { street: Street; nacht: boolean }) {
  const groepen = useRef<(THREE.Group | null)[]>([]);
  const lamp = useRef<THREE.Mesh>(null);
  const licht = useRef<THREE.SpotLight>(null);
  const doel = useMemo(() => new THREE.Object3D(), []);
  const lens = [LOC_LENGTE, ...Array.from({ length: WAGONS }, () => WAGON_LENGTE)];

  useFrame(() => {
    const tr = game.trein;
    const delen = treinDelen(tr);
    groepen.current.forEach((g, i) => {
      if (!g) return;
      const d = delen[i];
      g.visible = !!d;
      if (!d) return;
      const sm = (d.kop + d.staart) / 2;
      const sc = Math.max(0, Math.min(street.length, sm));
      const f = street.frameAt(sc);
      g.position.set(f.x + f.tx * (sm - sc), 0, f.z + f.tz * (sm - sc));
      g.rotation.y = Math.atan2(f.tx * tr.dir, f.tz * tr.dir);
    });
    const kop = groepen.current[0];
    const aan = !!kop?.visible;
    if (lamp.current) lamp.current.visible = aan;
    if (licht.current) {
      licht.current.visible = aan && nacht;
      if (kop && aan) {
        doel.position.set(0, 0, 25).applyMatrix4(kop.matrixWorld);
        doel.updateMatrixWorld();
      }
    }
  });

  return (
    <>
      {lens.map((len, i) => (
        <group key={i} ref={(el) => void (groepen.current[i] = el)} visible={false}>
          <Wagen len={len} loc={i === 0} />
          {i === 0 && (
            <>
              <mesh ref={lamp} position={[0, 2.0, len / 2 + 0.02]}>
                <sphereGeometry args={[0.16, 10, 8]} />
                <meshBasicMaterial color={STAD.lamp} />
              </mesh>
              {/* Koplamp die 's nachts door het steegje schijnt */}
              <spotLight ref={licht} position={[0, 2.0, len / 2 + 0.3]} target={doel} angle={0.45} penumbra={0.6} intensity={60} distance={45} decay={1.2} color={STAD.lamp} />
            </>
          )}
        </group>
      ))}
      <primitive object={doel} />
    </>
  );
}
