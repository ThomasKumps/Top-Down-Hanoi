import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { PALETTE as P, STAD } from '../core/palette';
import type { Layout } from '../world/generate';
import { agentPlek, omkoopPlek } from './omkoop';
import { regie } from './regie';

const SCOOTER = mix(P.stad.accent, P.stad.basis, 0.35);
const JAS = mix(P.westerlingen.basis, P.stad.basis, 0.4);

function D({ geo, kleur, ...props }: { geo: React.ReactNode; kleur: string } & React.ComponentProps<'mesh'>) {
  return (
    <mesh castShadow {...props}>
      {geo}
      <meshStandardMaterial color={kleur} roughness={0.75} />
    </mesh>
  );
}

/**
 * De omkoping op het kruispunt (15.1, beat 2): de scooter met bestuurder die aan de kant gaat, en de
 * envelop die van zijn hand naar die van de agent gaat. De agent zelf is een stil personage (Personen).
 */
export function Omkoop({ layout }: { layout: Layout }) {
  const sc = useRef<THREE.Group>(null);
  const env = useRef<THREE.Mesh>(null);
  const agent = agentPlek(layout.street);
  useFrame(() => {
    const o = regie.omkoop;
    const g = sc.current;
    if (!g || !env.current) return;
    g.visible = !!o && o.fase !== 'wacht' && o.fase !== 'klaar';
    if (!o || !g.visible) {
      env.current.visible = false;
      return;
    }
    const p = omkoopPlek(layout.street, o);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = p.yaw;
    // De envelop: van de rechterhand van de bestuurder naar de hand van de agent, dan in zijn zak
    env.current.visible = o.envelop > 0 && o.envelop < 2;
    const hand = new THREE.Vector3(-0.32, 1.0, 0.25).applyAxisAngle(THREE.Object3D.DEFAULT_UP, p.yaw).add(new THREE.Vector3(p.x, 0, p.z));
    const ag = new THREE.Vector3(agent.x, 1.0, agent.z).lerp(hand, 0.35);
    env.current.position.copy(hand).lerp(ag, Math.min(1, o.envelop));
    env.current.position.y += Math.sin(Math.min(1, o.envelop) * Math.PI) * 0.12;
  });
  return (
    <>
      <group ref={sc} visible={false}>
        {/* Scooter */}
        <D geo={<boxGeometry args={[0.36, 0.1, 0.8]} />} kleur={STAD.wiel} position={[0, 0.3, 0.05]} />
        <D geo={<boxGeometry args={[0.4, 0.42, 0.75]} />} kleur={SCOOTER} position={[0, 0.5, -0.45]} />
        <D geo={<boxGeometry args={[0.42, 0.78, 0.14]} />} kleur={SCOOTER} position={[0, 0.65, 0.55]} rotation-x={-0.25} />
        {[-0.62, 0.66].map((z) => (
          <D key={z} geo={<cylinderGeometry args={[0.22, 0.22, 0.11, 12]} />} kleur={STAD.wiel} position={[0, 0.22, z]} rotation-z={Math.PI / 2} />
        ))}
        {/* Bestuurder: zit, helm op, de rechterarm naar de stoep */}
        <D geo={<capsuleGeometry args={[0.2, 0.32, 4, 8]} />} kleur={JAS} position={[0, 1.15, -0.2]} />
        <D geo={<capsuleGeometry args={[0.08, 0.5, 4, 8]} />} kleur={STAD.jeans} position={[0.1, 0.85, 0.05]} rotation-x={-1.3} />
        <D geo={<capsuleGeometry args={[0.08, 0.5, 4, 8]} />} kleur={STAD.jeans} position={[-0.1, 0.85, 0.05]} rotation-x={-1.3} />
        <D geo={<sphereGeometry args={[0.13, 10, 8]} />} kleur={STAD.huid} position={[0, 1.62, -0.18]} />
        <D geo={<sphereGeometry args={[0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />} kleur={P.familie.accent} position={[0, 1.64, -0.18]} />
        <D geo={<capsuleGeometry args={[0.07, 0.4, 4, 8]} />} kleur={JAS} position={[-0.3, 1.15, 0.05]} rotation={[-0.9, 0, -0.5]} />
      </group>
      <mesh ref={env} visible={false}>
        <boxGeometry args={[0.2, 0.02, 0.11]} />
        <meshStandardMaterial color={P.westerlingen.hoofd} roughness={0.9} />
      </mesh>
    </>
  );
}
