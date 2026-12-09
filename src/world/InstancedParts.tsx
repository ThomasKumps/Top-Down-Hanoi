import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PART_STYLE, type Inst, type PartKind, type PartSet } from './parts';
import { withCutaway } from './cutaway';

const GEOS = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  bol: new THREE.SphereGeometry(0.5, 10, 8),
};

function makeMaterial(kind: PartKind, nacht: boolean): THREE.Material {
  const style = PART_STYLE[kind] as { cut?: boolean; licht?: 'nacht' };
  const lit = style.licht === 'nacht' && nacht;
  // Verlichte onderdelen zijn 's nachts onbelicht: ze lijken zelf licht te geven.
  const mat = lit ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  return style.cut ? withCutaway(mat) : mat;
}

function PartMesh({ kind, items, nacht }: { kind: PartKind; items: Inst[]; nacht: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const style = PART_STYLE[kind] as { geo: keyof typeof GEOS; schaduw?: boolean };
  const material = useMemo(() => makeMaterial(kind, nacht), [kind, nacht]);
  useLayoutEffect(() => () => material.dispose(), [material]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      m.compose(p.set(...it.p), q.set(...it.q), s.set(...it.s));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh
      ref={ref}
      args={[GEOS[style.geo], material, items.length]}
      castShadow={!!style.schaduw && !nacht}
      receiveShadow
      frustumCulled={false}
    />
  );
}

/** Tekent een PartSet: één InstancedMesh per soort onderdeel. */
export function InstancedParts({ parts, nacht }: { parts: PartSet; nacht: boolean }) {
  return (
    <>
      {(Object.keys(parts) as PartKind[]).map((kind) =>
        parts[kind]!.length ? (
          <PartMesh key={`${kind}:${parts[kind]!.length}:${nacht}`} kind={kind} items={parts[kind]!} nacht={nacht} />
        ) : null,
      )}
    </>
  );
}
