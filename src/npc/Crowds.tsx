import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PALETTE, STAD } from '../core/palette';
import { mix } from '../core/color';
import { focus, game } from '../game/state';
import { npc } from './store';
import type { Zitter } from './crowds';

const TEKEN_AFSTAND = 45;
const GEO = {
  lijf: new THREE.CapsuleGeometry(0.2, 0.3, 4, 10),
  hoofd: new THREE.SphereGeometry(0.12, 12, 8),
  been: new THREE.CapsuleGeometry(0.075, 0.3, 3, 6),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
};
type Kind = keyof typeof GEO;
const BORD = mix(PALETTE.stad.hoofd, PALETTE.oudeGarde.basis, 0.2);
const STUK = [PALETTE.jubileum.hoofd, PALETTE.stad.basis];
const KOM = PALETTE.westerlingen.hoofd;

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const qT = new THREE.Quaternion();
const qThigh = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
const p = new THREE.Vector3();
const off = new THREE.Vector3();
const sc = new THREE.Vector3();
const c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);
const X = new THREE.Vector3(1, 0, 0);
const qBuig = new THREE.Quaternion();

/** Zittende en staande groepjes (5.4 punt 8): één InstancedMesh per vorm. */
export function Crowds() {
  const refs = useRef<Partial<Record<Kind, THREE.InstancedMesh | null>>>({});
  const mats = useMemo(() => Object.fromEntries(Object.keys(GEO).map((k) => [k, new THREE.MeshStandardMaterial({ roughness: 0.8 })])) as Record<Kind, THREE.MeshStandardMaterial>, []);
  useLayoutEffect(() => () => Object.values(mats).forEach((mm) => mm.dispose()), [mats]);
  const CAP: Record<Kind, number> = { lijf: 400, hoofd: 400, been: 1600, box: 200, cyl: 600 };

  useFrame(() => {
    const r = refs.current;
    const g = npc.groepjes;
    if (!r.lijf || !g) return;
    const n: Record<Kind, number> = { lijf: 0, hoofd: 0, been: 0, box: 0, cyl: 0 };
    const f = focus(game);
    const druk = game.drukte.eters;
    let z: Zitter;
    const put = (kind: Kind, lx: number, ly: number, lz: number, s: [number, number, number], color: string, rot: THREE.Quaternion = q) => {
      const i = n[kind]++;
      if (i >= CAP[kind]) return;
      p.copy(off.set(lx, ly, lz).applyQuaternion(q)).add(sc.set(z.x, 0, z.z));
      m.compose(p, rot, sc.set(...s));
      r[kind]!.setMatrixAt(i, m);
      r[kind]!.setColorAt(i, c.set(color));
    };
    for (z of g.mensen) {
      if (z.rol >= druk) continue;
      if (Math.abs(z.x - f.x) > TEKEN_AFSTAND || Math.abs(z.z - f.z) > TEKEN_AFSTAND) continue;
      const k = z.lengte / 1.7;
      q.setFromAxisAngle(UP, z.yaw);
      const ks: [number, number, number] = [k, k, k];
      if (z.houding === 'zit') {
        // Op een laag krukje: knieën hoog, voorovergebogen boven de kom
        const buig = z.soort === 'eter' ? 0.12 + Math.max(0, Math.sin(game.time * 1.7 + z.fase)) * 0.12 : 0.18;
        qT.copy(q).multiply(qBuig.setFromAxisAngle(X, buig));
        put('lijf', 0, 0.38 + 0.35 * k, 0.04, ks, z.shirt, qT);
        put('hoofd', 0, 0.38 + 0.82 * k, 0.1 + buig * 0.5, ks, z.huid);
        for (const side of [1, -1]) {
          qT.copy(q).multiply(qThigh);
          put('been', side * 0.1, 0.42, 0.2, ks, z.broek, qT);
          put('been', side * 0.1, 0.22, 0.42, ks, z.broek);
        }
        if (z.soort === 'eter') put('cyl', 0, 0.3, 0.32, [0.16, 0.07, 0.16], KOM);
      } else {
        put('lijf', 0, 1.08 * k, 0, ks, z.shirt);
        put('hoofd', 0, 1.55 * k, 0, ks, z.huid);
        for (const side of [1, -1]) {
          put('been', side * 0.09, 0.62 * k, 0, ks, z.broek);
          put('been', side * 0.09, 0.25 * k, 0, ks, z.broek);
        }
      }
    }
    // Schaakborden op een krukje (alleen als de schakers er zijn)
    for (const b of g.borden) {
      if (Math.abs(b.x - f.x) > TEKEN_AFSTAND || Math.abs(b.z - f.z) > TEKEN_AFSTAND) continue;
      z = { x: b.x, z: b.z } as Zitter;
      q.setFromAxisAngle(UP, b.yaw);
      put('cyl', 0, 0.15, 0, [0.3, 0.3, 0.3], STAD.kruk[0]);
      put('box', 0, 0.32, 0, [0.42, 0.04, 0.42], BORD);
      for (let i = 0; i < 6; i++) put('cyl', -0.15 + (i % 3) * 0.15, 0.37, i < 3 ? -0.12 : 0.12, [0.06, 0.05, 0.06], STUK[i < 3 ? 0 : 1]);
    }
    for (const kind of Object.keys(GEO) as Kind[]) {
      const mesh = r[kind]!;
      mesh.count = Math.min(n[kind], CAP[kind]);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      {(Object.keys(GEO) as Kind[]).map((kind) => (
        <instancedMesh
          key={kind}
          ref={(el) => {
            refs.current[kind] = el;
            if (el && !el.instanceColor) el.setColorAt(0, c.setRGB(1, 1, 1));
          }}
          args={[GEO[kind], mats[kind], CAP[kind]]}
          castShadow={kind === 'lijf'}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
