import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import type { Street } from '../world/street';
import { cutUniforms } from '../world/cutaway';
import { attachKeyboard, moveVector } from './input';

/** Voorstel: stevig doorstappen, zodat je de straat in ruim anderhalve minuut afloopt. */
export const LOOPSNELHEID = 3.5; // m/s
export const START_S = 106; // meter langs de straat, net voor de zilverwinkel

type Props = { street: Street; target: React.RefObject<THREE.Vector3> };

/** Đức als eenvoudig figuurtje: capsule en bol, donkerblauw, met een dikkere contour (1.7). */
export function Player({ street, target }: Props) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const walk = useRef(0);

  useEffect(() => attachKeyboard(), []);

  useEffect(() => {
    // Startpositie op de rijweg, dicht bij de noordelijke stoep.
    const [x, z] = street.pointAt(START_S, 1.5);
    target.current.set(x, 0, z);
  }, [street, target]);

  useFrame((_, dtRaw) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(dtRaw, 0.05);
    const [mx, mz] = moveVector();
    const pos = target.current;
    const speed = Math.hypot(mx, mz);
    if (speed > 0.01) {
      let nx = pos.x + mx * LOOPSNELHEID * dt;
      let nz = pos.z + mz * LOOPSNELHEID * dt;
      // Binnen de straat blijven: tussen de gevels en tot net voorbij de uiteinden.
      const { s, d } = street.project(nx, nz);
      const maxD = street.frontage - 0.35;
      const cs = Math.max(-4, Math.min(street.length + 4, s));
      const cd = Math.max(-maxD, Math.min(maxD, d));
      if (cs !== s || cd !== d || s <= 0 || s >= street.length) {
        const f = street.frameAt(Math.max(0, Math.min(street.length, cs)));
        const extra = cs < 0 ? cs : cs > street.length ? cs - street.length : 0;
        nx = f.x + f.tx * extra + f.nx * cd;
        nz = f.z + f.tz * extra + f.nz * cd;
      }
      pos.set(nx, 0, nz);
      g.rotation.y = Math.atan2(mx, mz);
      walk.current += dt * speed * 11;
    } else {
      walk.current *= 0.85;
    }
    g.position.copy(pos);
    if (body.current) body.current.position.y = Math.abs(Math.sin(walk.current)) * 0.06;
    cutUniforms.uCutCenter.value.set(pos.x, 1, pos.z);
  });

  return (
    <group ref={group}>
      {/* Zachte schaduwvlek onder de voeten, voor leesbaarheid op het donkere asfalt */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <circleGeometry args={[0.45, 20]} />
        <meshBasicMaterial color={STAD.contour} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <group ref={body}>
        <mesh position-y={0.73} castShadow>
          <capsuleGeometry args={[0.24, 0.85, 6, 12]} />
          <meshStandardMaterial color={STAD.speler} roughness={0.7} />
          <Outlines thickness={0.045} color={STAD.contour} />
        </mesh>
        <mesh position-y={1.52} castShadow>
          <sphereGeometry args={[0.18, 16, 12]} />
          <meshStandardMaterial color={STAD.speler} roughness={0.7} />
          <Outlines thickness={0.045} color={STAD.contour} />
        </mesh>
      </group>
    </group>
  );
}
