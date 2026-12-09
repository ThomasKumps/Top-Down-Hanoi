import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import { MAX_EIGENAARS } from './owners';
import { npc } from './store';

type Delen = { root: THREE.Group | null; lijf: THREE.Mesh | null; helm: THREE.Mesh | null; benen: (THREE.Group | null)[]; armen: (THREE.Group | null)[] };

/** Eigenaars die achter hun gestolen scooter aan rennen (5.4 punt 7). Hooguit drie tegelijk. */
export function Owners() {
  const delen = useRef<Delen[]>(Array.from({ length: MAX_EIGENAARS }, () => ({ root: null, lijf: null, helm: null, benen: [], armen: [] })));
  const kleur = new THREE.Color();
  useFrame(() => {
    delen.current.forEach((d, i) => {
      const e = npc.eigenaars[i];
      if (!d.root) return;
      d.root.visible = !!e?.actief;
      if (!e?.actief) return;
      d.root.position.set(e.x, 0, e.z);
      d.root.rotation.y = e.yaw;
      // Rennen: grote pas en armen; bij ruzie zwaaien de armen
      const swing = e.fase === 'rennen' ? Math.sin(e.phase) * 0.9 : 0;
      d.benen.forEach((b, k) => b && (b.rotation.x = swing * (k ? -1 : 1)));
      d.armen.forEach((a, k) => {
        if (!a) return;
        a.rotation.x = e.fase === 'ruzie' ? -2.2 + Math.sin(e.timer * 14 + k) * 0.5 : -swing * (k ? -1 : 1);
      });
      if (d.lijf) (d.lijf.material as THREE.MeshStandardMaterial).color.copy(kleur.set(e.shirt || STAD.windbreaker));
      if (d.helm) (d.helm.material as THREE.MeshStandardMaterial).color.copy(kleur.set(e.helm || STAD.helm));
    });
  });
  return (
    <>
      {delen.current.map((d, i) => (
        <group key={i} ref={(el) => void (d.root = el)} visible={false}>
          <mesh ref={(el) => void (d.lijf = el)} position={[0, 1.08, 0]} castShadow>
            <capsuleGeometry args={[0.2, 0.3, 4, 10]} />
            <meshStandardMaterial roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <sphereGeometry args={[0.12, 12, 8]} />
            <meshStandardMaterial color={STAD.huid} />
          </mesh>
          <mesh ref={(el) => void (d.helm = el)} position={[0, 1.57, 0]}>
            <sphereGeometry args={[0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial roughness={0.6} />
          </mesh>
          {[1, -1].map((side, k) => (
            <group key={side} position={[side * 0.09, 0.8, 0]} ref={(el) => void (d.benen[k] = el)}>
              <mesh position={[0, -0.32, 0]}>
                <capsuleGeometry args={[0.075, 0.5, 3, 6]} />
                <meshStandardMaterial color={STAD.jeans} />
              </mesh>
            </group>
          ))}
          {[1, -1].map((side, k) => (
            <group key={side} position={[side * 0.26, 1.3, 0]} ref={(el) => void (d.armen[k] = el)}>
              <mesh position={[0, -0.22, 0]}>
                <capsuleGeometry args={[0.055, 0.35, 3, 6]} />
                <meshStandardMaterial color={STAD.huid} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
