import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';
import { PALETTE, STAD } from '../core/palette';
import { mix } from '../core/color';

/** Bloed (15.2): het rood van het palet, gedonkerd. */
const BLOED = mix(PALETTE.jubileum.hoofd, PALETTE.stad.basis, 0.35);
import { game } from '../game/state';
import { SEAT } from '../vehicle/scooterModel';

const CONTOUR = 0.04; // iets dikker dan normaal: de speler valt op (1.7)

function Part({
  geo,
  color,
  outline,
  ...props
}: { geo: React.ReactNode; color: string; outline?: boolean } & React.ComponentProps<'mesh'>) {
  return (
    <mesh castShadow {...props}>
      {geo}
      <meshStandardMaterial color={color} roughness={0.75} />
      {outline && <Outlines thickness={CONTOUR} color={STAD.contour} />}
    </mesh>
  );
}

/**
 * Đức (1.6): capsule als lichaam, bol als hoofd, donkerblauwe windbreaker, jeans, sneakers,
 * helm met stickers en een canvas tas. Lopen, rennen en zitten op de scooter.
 */
export function Duc() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const helm = useRef<THREE.Group>(null);
  const bloed = useRef<THREE.Group>(null);
  const amp = useRef(0);
  const lig = useRef(0);

  useFrame((_, dt) => {
    const r = root.current;
    if (!r || !body.current) return;
    const g = game;
    const riding = g.mode === 'rijden';
    r.rotation.order = 'YXZ';
    if (riding) {
      const s = g.scooter;
      r.position.set(s.x, 0, s.z);
      r.rotation.set(0, s.yaw, s.lean);
      body.current.position.set(0, SEAT.y - 0.78, SEAT.z);
      body.current.rotation.x = 0.12;
      for (const leg of [legL.current, legR.current]) if (leg) leg.rotation.x = -1.35;
      for (const arm of [armL.current, armR.current]) if (arm) arm.rotation.x = -1.05;
    } else {
      const d = g.duc;
      // Gevallen (opzij geduwd door de trein): even op zijn zij
      const val = g.val.fase === 'gevallen' ? 1 : 0;
      lig.current += (val - lig.current) * Math.min(1, dt * 8);
      r.position.set(d.x, lig.current * 0.18, d.z);
      r.rotation.set(0, d.yaw, lig.current * 1.45 * g.val.kant);
      const target = Math.min(1, d.speed / 1.2);
      amp.current += (target - amp.current) * Math.min(1, dt * 10);
      const a = amp.current * (d.running ? 0.95 : 0.6);
      const sw = Math.sin(d.phase);
      if (legL.current) legL.current.rotation.x = sw * a;
      if (legR.current) legR.current.rotation.x = -sw * a;
      if (armL.current) armL.current.rotation.x = -sw * a * 0.8;
      if (armR.current) armR.current.rotation.x = sw * a * 0.8;
      body.current.rotation.x = d.running ? 0.18 * amp.current : 0;
      body.current.position.set(0, Math.abs(Math.cos(d.phase)) * 0.05 * amp.current, 0);
    }
    if (bloed.current) bloed.current.visible = g.bloed;
    // Helm: van de tas naar het hoofd en terug
    const h = helm.current;
    if (h) {
      const t = g.helm;
      h.position.set(-0.3 * (1 - t), 0.78 + (1.66 - 0.78) * t, -0.02 * (1 - t));
      h.rotation.set(0, 0, (1 - t) * 1.2);
    }
  });

  return (
    <group ref={root}>
      <group ref={body}>
        {/* Benen (heup op 0.82 m) */}
        {[
          [legL, 0.1],
          [legR, -0.1],
        ].map(([ref, x]) => (
          <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.82, 0]}>
            <Part geo={<capsuleGeometry args={[0.085, 0.58, 4, 8]} />} color={STAD.jeans} position-y={-0.37} />
            <Part geo={<boxGeometry args={[0.13, 0.09, 0.27]} />} color={STAD.sneakers} position={[0, -0.78, 0.05]} />
          </group>
        ))}
        {/* Romp: te grote windbreaker */}
        <Part geo={<capsuleGeometry args={[0.22, 0.32, 6, 12]} />} color={STAD.windbreaker} position-y={1.1} outline />
        {/* De koude opening (15.2): bloed op de rug van de windbreaker, iets onder de jas */}
        <group ref={bloed} visible={false}>
          <Part geo={<sphereGeometry args={[0.14, 10, 8]} />} color={BLOED} position={[0.05, 1.16, -0.12]} scale={[1, 1.3, 0.75]} />
          <Part geo={<sphereGeometry args={[0.08, 8, 6]} />} color={BLOED} position={[-0.1, 1.0, -0.15]} scale={[1, 1.2, 0.7]} />
          <Part geo={<boxGeometry args={[0.24, 0.2, 0.1]} />} color={STAD.windbreaker} position={[0, 1.08, 0.2]} />
        </group>
        {/* Armen (schouder op 1.38 m) */}
        {[
          [armL, 0.29],
          [armR, -0.29],
        ].map(([ref, x]) => (
          <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 1.38, 0]}>
            <Part geo={<capsuleGeometry args={[0.075, 0.42, 4, 8]} />} color={STAD.windbreaker} position-y={-0.27} />
            <Part geo={<sphereGeometry args={[0.06, 8, 6]} />} color={STAD.huid} position-y={-0.55} />
          </group>
        ))}
        {/* Hoofd en haar */}
        <Part geo={<sphereGeometry args={[0.13, 16, 12]} />} color={STAD.huid} position-y={1.6} outline />
        <Part geo={<sphereGeometry args={[0.135, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />} color={STAD.haar} position={[0, 1.62, -0.01]} />
        {/* Canvas tas met riem */}
        <Part geo={<boxGeometry args={[0.1, 0.3, 0.32]} />} color={STAD.tas} position={[-0.3, 0.92, -0.02]} />
        <Part geo={<boxGeometry args={[0.04, 0.75, 0.05]} />} color={STAD.riem} position={[0, 1.18, 0.2]} rotation-z={0.75} />
        {/* Helm met stickers */}
        <group ref={helm}>
          <Part geo={<sphereGeometry args={[0.165, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />} color={STAD.helm} outline />
          <Part geo={<boxGeometry args={[0.07, 0.05, 0.02]} />} color={STAD.stickers[0]} position={[0.06, 0.08, 0.14]} />
          <Part geo={<boxGeometry args={[0.05, 0.05, 0.02]} />} color={STAD.stickers[1]} position={[-0.08, 0.06, 0.13]} />
          <Part geo={<boxGeometry args={[0.02, 0.05, 0.06]} />} color={STAD.stickers[2]} position={[0.155, 0.05, -0.02]} />
        </group>
      </group>
    </group>
  );
}
