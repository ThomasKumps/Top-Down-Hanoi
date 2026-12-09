import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { npc } from './store';
import { game } from '../game/state';
import { AANTAL_VOETGANGERS, type Ped } from './pedestrians';

const N = AANTAL_VOETGANGERS;
const GEO = {
  lijf: new THREE.CapsuleGeometry(0.2, 0.3, 4, 10),
  hoofd: new THREE.SphereGeometry(0.12, 12, 8),
  been: new THREE.CapsuleGeometry(0.075, 0.5, 3, 6),
  helm: new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  rugzak: new THREE.BoxGeometry(0.3, 0.38, 0.18),
  // Regenkleding (6.1): poncho als kegel over het lijf, paraplu als platte koepel
  poncho: new THREE.ConeGeometry(0.4, 1.05, 10),
  scherm: new THREE.SphereGeometry(0.62, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2.6),
};
type Kind = keyof typeof GEO;

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const qLeg = new THREE.Quaternion();
const e = new THREE.Euler();
const p = new THREE.Vector3();
const off = new THREE.Vector3();
const sc = new THREE.Vector3();
const c = new THREE.Color();
const ZERO = new THREE.Vector3(0, 0, 0);
const qSwing = new THREE.Quaternion();
const hip = new THREE.Vector3();
const qFall = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);

/** Voetgangers: één InstancedMesh per lichaamsdeel, elk frame bijgewerkt. */
export function Pedestrians() {
  const refs = useRef<Partial<Record<Kind, THREE.InstancedMesh | null>>>({});
  const mats = useMemo(() => Object.fromEntries(Object.keys(GEO).map((k) => [k, new THREE.MeshStandardMaterial({ roughness: 0.8 })])), []) as Record<Kind, THREE.MeshStandardMaterial>;
  const counts: Record<Kind, number> = { lijf: N, hoofd: N, been: N * 2, helm: N, rugzak: N, poncho: N, scherm: N };
  const kleurGezet = useRef<Ped[] | null>(null);

  useLayoutEffect(() => () => Object.values(mats).forEach((mm) => mm.dispose()), [mats]);

  useFrame(() => {
    const peds = npc.peds;
    const r = refs.current;
    if (!r.lijf) return;
    const nieuw = kleurGezet.current !== peds;
    const regen = game.weer.regen > 0.03;
    peds.forEach((pd, i) => {
      const k = pd.actief ? pd.lengte / 1.7 : 0; // niet actief: onzichtbaar (schaal 0)
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, pd.yaw);
      // Omvergereden: plat op de grond, voorover in de rijrichting
      if (pd.state === 'gevallen') q.multiply(qFall);
      const bob = pd.state === 'lopen' ? Math.abs(Math.sin(pd.phase)) * 0.03 : pd.state === 'gevallen' ? 0.2 : 0;
      const set = (kind: Kind, idx: number, lx: number, ly: number, lz: number, s: number, rot = q, color?: string) => {
        off.set(lx, ly, lz).applyQuaternion(q);
        p.set(pd.x + off.x, off.y + bob, pd.z + off.z);
        m.compose(p, rot, sc.set(s, s, s));
        r[kind]!.setMatrixAt(idx, m);
        if (nieuw && color) r[kind]!.setColorAt(idx, c.set(color));
      };
      set('lijf', i, 0, 1.08 * k, 0, k, q, pd.shirt);
      set('hoofd', i, 0, 1.55 * k, 0, k, q, pd.huid);
      const swing = pd.state === 'lopen' || pd.state === 'opzij' || pd.state === 'schuilen' ? Math.sin(pd.phase) * 0.6 : 0;
      for (const [j, side] of [[0, 1], [1, -1]] as const) {
        qLeg.copy(q).multiply(qSwing.setFromEuler(e.set(swing * side, 0, 0)));
        // Been draait om de heup
        off.set(0, -0.32 * k, 0).applyQuaternion(qLeg);
        const hx = side * 0.09 * k;
        hip.set(hx, 0.8 * k, 0).applyQuaternion(q);
        p.set(pd.x + hip.x + off.x, hip.y + off.y + bob, pd.z + hip.z + off.z);
        m.compose(p, qLeg, sc.set(k, k, k));
        r.been!.setMatrixAt(i * 2 + j, m);
        if (nieuw) r.been!.setColorAt(i * 2 + j, c.set(pd.broek));
      }
      if (pd.helm && k > 0) set('helm', i, 0, 1.57 * k, 0, k, q, pd.helm);
      else {
        m.compose(ZERO, q, sc.set(0, 0, 0));
        r.helm!.setMatrixAt(i, m);
      }
      const gear = regen && k > 0 && pd.state !== 'gevallen' ? pd.regenkleding : null;
      if (gear === 'poncho') set('poncho', i, 0, 1.12 * k, 0, k, q, pd.regenkleur);
      else {
        m.compose(ZERO, q, sc.set(0, 0, 0));
        r.poncho!.setMatrixAt(i, m);
        if (nieuw) r.poncho!.setColorAt(i, c.set(pd.regenkleur));
      }
      if (gear === 'paraplu') set('scherm', i, 0.1 * k, 1.98 * k, 0.05 * k, k, q, pd.regenkleur);
      else {
        m.compose(ZERO, q, sc.set(0, 0, 0));
        r.scherm!.setMatrixAt(i, m);
        if (nieuw) r.scherm!.setColorAt(i, c.set(pd.regenkleur));
      }
      if (pd.rugzak && k > 0 && gear !== 'poncho') set('rugzak', i, 0, 1.12 * k, -0.24 * k, k, q, pd.rugzak);
      else {
        m.compose(ZERO, q, sc.set(0, 0, 0));
        r.rugzak!.setMatrixAt(i, m);
      }
    });
    for (const kind of Object.keys(GEO) as Kind[]) {
      const mesh = r[kind]!;
      mesh.count = kind === 'been' ? peds.length * 2 : peds.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (nieuw && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    kleurGezet.current = peds;
  });

  return (
    <>
      {(Object.keys(GEO) as Kind[]).map((kind) => (
        <instancedMesh
          key={kind}
          ref={(el) => {
            refs.current[kind] = el;
            if (el && !el.instanceColor) {
              // Kleurbuffer vooraf aanmaken, zodat setColorAt werkt
              el.setColorAt(0, c.setRGB(1, 1, 1));
            }
          }}
          args={[GEO[kind], mats[kind], counts[kind]]}
          castShadow={kind === 'lijf'}
          frustumCulled={false}
        />
      ))}
    </>
  );
}

