import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { PALETTE as P, STAD } from '../core/palette';
import { buildColliders } from '../world/collision';
import type { Layout } from '../world/generate';
import { menigte } from './koud';

/** Kleren van de menigte: donker, met veel rood (de vlag) op het jubileum. Alleen paletkleuren. */
const KLEREN = [P.stad.basis, mix(P.stad.basis, P.westerlingen.basis, 0.5), mix(P.jubileum.hoofd, P.stad.basis, 0.3), mix(P.jubileum.hoofd, P.stad.basis, 0.6), P.familie.basis, mix(P.oudeGarde.basis, P.stad.basis, 0.4)];
const GEO = {
  lijf: new THREE.CapsuleGeometry(0.19, 1.04, 4, 8),
  hoofd: new THREE.SphereGeometry(0.12, 10, 7),
  stok: new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4),
  vlag: new THREE.BoxGeometry(0.34, 0.22, 0.01),
};
type Deel = keyof typeof GEO;

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const qk = new THREE.Quaternion();
const e = new THREE.Euler();
const p = new THREE.Vector3();
const off = new THREE.Vector3();
const sc = new THREE.Vector3(1, 1, 1);
const c = new THREE.Color();

/**
 * De menigte van de koude opening (15.1, 15.2): honderden staande figuren langs het meer, gezicht
 * naar het water, hoofd omhoog naar het vuurwerk; ze wiegen een beetje. Eén InstancedMesh per deel.
 */
export function Menigte({ layout }: { layout: Layout }) {
  const mensen = useMemo(() => {
    const col = buildColliders(layout);
    return menigte(layout.street, layout.seed, (x, z) => !col.clampToWalkable(x, z, 0.25).moved);
  }, [layout]);
  const refs = useRef<Partial<Record<Deel, THREE.InstancedMesh | null>>>({});
  const mats = useMemo(() => Object.fromEntries(Object.keys(GEO).map((k) => [k, new THREE.MeshStandardMaterial({ roughness: 0.85 })])), []) as Record<Deel, THREE.MeshStandardMaterial>;
  useLayoutEffect(() => () => Object.values(mats).forEach((mm) => mm.dispose()), [mats]);
  const vlaggen = mensen.filter((k) => k.vlag);

  useLayoutEffect(() => {
    const r = refs.current;
    mensen.forEach((k, i) => {
      r.lijf?.setColorAt(i, c.set(KLEREN[k.kleur]));
      r.hoofd?.setColorAt(i, c.set(STAD.huid));
    });
    vlaggen.forEach((_, i) => {
      r.vlag?.setColorAt(i, c.set(P.jubileum.hoofd));
      r.stok?.setColorAt(i, c.set(P.stad.accent));
    });
    for (const d of Object.values(r)) if (d?.instanceColor) d.instanceColor.needsUpdate = true;
  }, [mensen, vlaggen]);

  useFrame(({ clock }) => {
    const r = refs.current;
    if (!r.lijf || !r.hoofd) return;
    const t = clock.elapsedTime;
    let v = 0;
    mensen.forEach((k, i) => {
      const wieg = Math.sin(t * 1.3 + k.fase) * 0.05;
      q.setFromEuler(e.set(0, k.yaw + wieg, wieg * 0.6));
      const set = (mesh: THREE.InstancedMesh, idx: number, lx: number, ly: number, lz: number, rot = q) => {
        off.set(lx, ly * k.lengte, lz).applyQuaternion(q);
        p.set(k.x + off.x, off.y, k.z + off.z);
        m.compose(p, rot, sc.setScalar(k.lengte));
        mesh.setMatrixAt(idx, m);
      };
      set(r.lijf!, i, 0, 0.72, 0);
      // Hoofd een beetje achterover: ze kijken omhoog
      qk.setFromEuler(e.set(-0.45, k.yaw + wieg, 0));
      set(r.hoofd!, i, 0, 1.56, -0.02, qk);
      if (k.vlag && r.stok && r.vlag) {
        const zwaai = Math.sin(t * 2.2 + k.fase) * 0.35;
        qk.setFromEuler(e.set(0, k.yaw + zwaai, 0));
        set(r.stok, v, 0.22, 1.75, 0.1);
        set(r.vlag, v, 0.39, 2.08, 0.1, qk);
        v++;
      }
    });
    for (const d of Object.values(r)) if (d) d.instanceMatrix.needsUpdate = true;
  });

  const aantal: Record<Deel, number> = { lijf: mensen.length, hoofd: mensen.length, stok: vlaggen.length, vlag: vlaggen.length };
  return (
    <>
      {(Object.keys(GEO) as Deel[]).map((d) => (
        <instancedMesh key={d} ref={(x) => void (refs.current[d] = x)} args={[GEO[d], mats[d], Math.max(1, aantal[d])]} frustumCulled={false} />
      ))}
    </>
  );
}
