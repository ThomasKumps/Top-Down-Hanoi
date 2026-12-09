import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import { game } from '../game/state';
import type { Layout } from './generate';
import type { Item } from './sidewalk';

type Kruk = Extract<Item, { type: 'spoorkrukjes' }>;
type Was = Extract<Item, { type: 'waslijn' }>;

const GEO = {
  kruk: new THREE.CylinderGeometry(0.5, 0.42, 1, 10),
  box: new THREE.BoxGeometry(1, 1, 1),
  draad: new THREE.CylinderGeometry(0.5, 0.5, 1, 4),
};
type Kind = keyof typeof GEO;

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const p = new THREE.Vector3();
const a = new THREE.Vector3();
const b = new THREE.Vector3();
const sc = new THREE.Vector3();
const c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Krukjes op de rails en waslijnen erboven (3.1). Voor de trein komt, gaan krukjes in een stapel
 * tegen de gevel en wordt het wasgoed binnengehaald; daarna komt alles terug (5.1).
 */
export function AlleyProps({ layout }: { layout: Layout }) {
  const st = layout.street;
  const { kruk, was } = useMemo(() => {
    const items = layout.sidewalk.items;
    return {
      kruk: items.filter((i): i is Kruk => i.type === 'spoorkrukjes'),
      was: items.filter((i): i is Was => i.type === 'waslijn'),
    };
  }, [layout]);
  const refs = useRef<Partial<Record<Kind, THREE.InstancedMesh | null>>>({});
  const mats = useMemo(() => ({ kruk: new THREE.MeshStandardMaterial({ roughness: 0.6 }), box: new THREE.MeshStandardMaterial({ roughness: 0.8 }), draad: new THREE.MeshStandardMaterial() }), []);
  useLayoutEffect(() => () => Object.values(mats).forEach((mm) => mm.dispose()), [mats]);
  const cap = useMemo(() => ({ kruk: kruk.length * 7, box: kruk.length + was.length * 7, draad: was.length * 8 }), [kruk, was]);
  const laatst = useRef(-1);
  useLayoutEffect(() => {
    laatst.current = -1;
  }, [layout]);

  useFrame(() => {
    const r = refs.current;
    if (!r.kruk || !r.box || !r.draad) return;
    const k = ease(Math.max(0, Math.min(1, game.trein.opgeruimd)));
    if (k === laatst.current) return;
    laatst.current = k;
    const n: Record<Kind, number> = { kruk: 0, box: 0, draad: 0 };
    const put = (kind: Kind, pos: THREE.Vector3, rot: THREE.Quaternion, s: [number, number, number], color?: string) => {
      const i = n[kind]++;
      m.compose(pos, rot, sc.set(...s));
      r[kind]!.setMatrixAt(i, m);
      if (color) r[kind]!.setColorAt(i, c.set(color));
    };
    for (const it of kruk) {
      const f = st.frameAt(it.s);
      const yaw = Math.atan2(-f.nx, -f.nz);
      q.setFromAxisAngle(UP, yaw);
      // Op de rails (rond het tafeltje) → gestapeld tegen de gevel aan kant `naar`
      const d1 = it.naar * (st.frontage - 0.45);
      for (let i = 0; i < it.n; i++) {
        const ang = (i / it.n) * Math.PI * 2;
        const [x0, z0] = st.pointAt(it.s + Math.cos(ang) * 0.62, it.off + Math.sin(ang) * 0.48);
        const [x1, z1] = st.pointAt(it.s - 0.3, d1);
        p.set(x0 + (x1 - x0) * k, 0.15 + i * 0.09 * k, z0 + (z1 - z0) * k);
        put('kruk', p, q, [0.3, 0.3, 0.3], it.colors[i]);
      }
      if (it.tafel) {
        const [x0, z0] = st.pointAt(it.s, it.off);
        const [x1, z1] = st.pointAt(it.s + 0.5, d1);
        p.set(x0 + (x1 - x0) * k, 0.25 + 0.2 * k, z0 + (z1 - z0) * k);
        put('box', p, q, [0.7, 0.06, 0.45], STAD.tafeltje);
      }
    }
    for (const it of was) {
      // Lijn van gevel tot gevel, wat schuin; wasgoed schuift naar de dichtste kant en verdwijnt
      const [ax, az] = st.pointAt(it.s - it.scheef / 2, st.frontage);
      const [bx, bz] = st.pointAt(it.s + it.scheef / 2, -st.frontage);
      a.set(ax, it.hoogte, az);
      b.set(bx, it.hoogte - 0.1, bz);
      const zakt = 0.25 * (1 - k);
      const SEG = 4;
      for (let i = 0; i < SEG; i++) {
        const t0 = i / SEG, t1 = (i + 1) / SEG;
        const p0 = a.clone().lerp(b, t0).setY(a.y + (b.y - a.y) * t0 - zakt * 4 * t0 * (1 - t0));
        const p1 = a.clone().lerp(b, t1).setY(a.y + (b.y - a.y) * t1 - zakt * 4 * t1 * (1 - t1));
        const dir = p1.clone().sub(p0);
        const len = dir.length();
        q.setFromUnitVectors(UP, dir.normalize());
        put('draad', p0.add(p1).multiplyScalar(0.5), q, [k > 0.6 ? 0 : 0.025, len, k > 0.6 ? 0 : 0.025], STAD.draad);
      }
      const yaw = Math.atan2(b.x - a.x, b.z - a.z);
      q.setFromAxisAngle(UP, yaw + Math.PI / 2);
      it.kleren.forEach((kl, i) => {
        const t = (i + 1) / (it.kleren.length + 1);
        const doel = t < 0.5 ? 0.02 : 0.98;
        const tt = t + (doel - t) * k;
        p.copy(a).lerp(b, tt);
        p.y = a.y + (b.y - a.y) * tt - zakt * 4 * tt * (1 - tt) - 0.3;
        const s = 1 - k * 0.9;
        put('box', p, q, [0.45 * s, 0.55 * s, 0.03], kl);
      });
    }
    for (const kind of Object.keys(GEO) as Kind[]) {
      const mesh = r[kind]!;
      mesh.count = n[kind];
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
          args={[GEO[kind], mats[kind], Math.max(1, cap[kind])]}
          castShadow={kind !== 'draad'}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
