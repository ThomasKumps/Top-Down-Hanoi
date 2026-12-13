import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE, STAD } from '../core/palette';
import { mix } from '../core/color';
import { game } from '../game/state';
import { WIEL_STRAAL } from './scooterModel';

function B({ p, s, c, r, outline }: { p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]; outline?: boolean }) {
  return (
    <mesh position={p} rotation={r} castShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.6} />
      {outline && <Outlines thickness={0.03} color={STAD.contour} />}
    </mesh>
  );
}

const PUFFS = 4;
/** Karton, zoals de dozen in het verkeer (Traffic.tsx). */
const DOOS = mix(PALETTE.stad.hoofd, PALETTE.familie.basis, 0.3);

/**
 * Đứcs scooter (4.2): oude stadsscooter zonder merknaam, dozen en cilinders in verbleekt
 * blauw met stickers. Helt in bochten, wielen draaien, rookwolkje bij het optrekken.
 */
export function Scooter() {
  const root = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const lamp = useRef<THREE.Mesh>(null);
  const lading = useRef<THREE.Group>(null);

  useFrame(() => {
    const r = root.current;
    if (!r) return;
    // Op een gestolen scooter blijft Đứcs eigen scooter staan waar hij hem liet (5.4 punt 7)
    const weg = game.gestolen !== null;
    const s = weg ? { ...game.scooter, ...game.eigen, lean: 0, puff: 10 } : game.scooter;
    r.rotation.order = 'YXZ';
    r.position.set(s.x, 0, s.z);
    r.rotation.set(0, s.yaw, s.lean);
    for (const w of wheels.current) if (w) w.rotation.x = s.wheel;
    // Lading (16.1): dozen achterop zolang een missiestap dat zegt, en alleen op zijn eigen scooter onder hem
    if (lading.current) lading.current.visible = game.lading && !weg;
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const t = s.puff - i * 0.08;
      const visible = t > 0 && t < 0.9;
      m.visible = visible;
      if (visible) {
        const k = t / 0.9;
        m.position.set(-0.22 - k * 0.2, 0.3 + k * 0.5, -0.95 - k * 0.6 - i * 0.1);
        m.scale.setScalar(0.12 + k * 0.35);
        (m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - k);
      }
    });
  });

  const c = STAD.scooterDuc;
  const dk = STAD.scooterDucDonker;
  return (
    <group ref={root}>
      {/* Wielen */}
      {[-0.62, 0.66].map((z, i) => (
        <group key={z} position={[0, WIEL_STRAAL, z]} ref={(el) => (wheels.current[i] = el)}>
          <mesh rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[WIEL_STRAAL, WIEL_STRAAL, 0.11, 14]} />
            <meshStandardMaterial color={STAD.wiel} />
          </mesh>
          {/* Spaakje zodat je het draaien ziet */}
          <B p={[0.06, 0, 0]} s={[0.02, 0.3, 0.05]} c={PALETTE.oudeGarde.hoofd} />
        </group>
      ))}
      {/* Voetplank, achterlijf, voorscherm, stuur */}
      <B p={[0, 0.3, 0.05]} s={[0.36, 0.1, 0.8]} c={dk} />
      <B p={[0, 0.5, -0.45]} s={[0.4, 0.42, 0.75]} c={c} outline />
      <B p={[0, 0.82, -0.32]} s={[0.32, 0.1, 0.68]} c={STAD.zadel} />
      <B p={[0, 0.65, 0.55]} s={[0.42, 0.78, 0.14]} c={c} r={[-0.25, 0, 0]} outline />
      <B p={[0, 0.42, 0.66]} s={[0.22, 0.22, 0.3]} c={dk} />
      <B p={[0, 1.05, 0.52]} s={[0.62, 0.05, 0.05]} c={STAD.antenne} />
      <B p={[0, 1.0, 0.6]} s={[0.22, 0.14, 0.12]} c={c} />
      <mesh ref={lamp} position={[0, 1.0, 0.67]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshBasicMaterial color={STAD.lamp} />
      </mesh>
      {/* Stickers als kleurvlakjes */}
      <B p={[0.205, 0.55, -0.5]} s={[0.02, 0.12, 0.16]} c={PALETTE.jubileum.hoofd} />
      <B p={[-0.205, 0.5, -0.35]} s={[0.02, 0.1, 0.1]} c={PALETTE.familie.hoofd} />
      <B p={[0.12, 0.85, 0.63]} s={[0.1, 0.08, 0.02]} c={PALETTE.westerlingen.hoofd} r={[-0.25, 0, 0]} />
      {/* Lading: twee kartonnen dozen achterop (16.1) */}
      <group ref={lading} visible={false}>
        <B p={[0, 1.05, -0.62]} s={[0.55, 0.4, 0.45]} c={DOOS} outline />
        <B p={[0.03, 1.44, -0.62]} s={[0.5, 0.38, 0.42]} c={mix(DOOS, PALETTE.westerlingen.hoofd, 0.25)} outline />
      </group>
      {/* Uitlaat en rookwolkjes */}
      <B p={[-0.22, 0.28, -0.75]} s={[0.07, 0.07, 0.35]} c={STAD.antenne} />
      {Array.from({ length: PUFFS }, (_, i) => (
        <mesh key={i} ref={(el) => (puffs.current[i] = el)} visible={false}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color={STAD.rook} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
