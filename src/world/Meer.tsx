import { useMemo } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import type { Meer as MeerDef, Ring } from './street';
import { buitenTeken, OEVER } from './meer';

/**
 * Strook langs een gesloten ring, van afstand d0 tot d1 naar de kant `teken` (+1 = langs de
 * normaal (dz, −dx)). Op de hoeken gemiddelde normalen, zodat de stukken aansluiten.
 */
function ringStrook(ring: Ring, d0: number, d1: number, y: number, teken: 1 | -1): THREE.BufferGeometry {
  const n = ring.length;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const [px, pz] = ring[(i - 1 + n) % n];
    const [cx, cz] = ring[i];
    const [nx2, nz2] = ring[(i + 1) % n];
    const la = Math.hypot(cx - px, cz - pz) || 1, lb = Math.hypot(nx2 - cx, nz2 - cz) || 1;
    const ax = (cz - pz) / la, az = -(cx - px) / la;
    const bx = (nz2 - cz) / lb, bz = -(nx2 - cx) / lb;
    let mx = ax + bx, mz = az + bz;
    const ml = Math.hypot(mx, mz) || 1;
    mx /= ml; mz /= ml;
    const schaal = Math.min(3, 1 / Math.max(0.33, mx * bx + mz * bz)) * teken;
    pos.push(cx + mx * d0 * schaal, y, cz + mz * d0 * schaal, cx + mx * d1 * schaal, y, cz + mz * d1 * schaal);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2, b = ((i + 1) % n) * 2;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const nrm = new Float32Array(n * 2 * 3);
  for (let i = 0; i < n * 2; i++) nrm[i * 3 + 1] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  return g;
}

/** Het water (met eilanden als gaten), de stenen rand en het wandelpad langs de oever. */
export function Meer({ meer }: { meer: MeerDef }) {
  const geos = useMemo(() => {
    // Vorm in het xy-vlak; gedraaid naar de grond wordt y = −z
    const vorm = new THREE.Shape(meer.water.map(([x, z]) => new THREE.Vector2(x, -z)));
    for (const e of meer.eilanden) vorm.holes.push(new THREE.Path(e.map(([x, z]) => new THREE.Vector2(x, -z))));
    const water = new THREE.ShapeGeometry(vorm);
    const t = buitenTeken(meer.water);
    return {
      water,
      rand: ringStrook(meer.water, 0, OEVER.rand, 0.1, t),
      pad: ringStrook(meer.water, OEVER.rand, OEVER.pad, 0.02, t),
      // Eilanden: de rand ligt aan de binnenkant van hun ring (de droge kant)
      eilandRanden: meer.eilanden.map((e) => ringStrook(e, 0, OEVER.rand, 0.1, (-buitenTeken(e)) as 1 | -1)),
    };
  }, [meer]);
  return (
    <group>
      <mesh geometry={geos.water} rotation-x={-Math.PI / 2} position-y={0.01} receiveShadow>
        <meshStandardMaterial color={STAD.meer} roughness={0.25} />
      </mesh>
      <mesh geometry={geos.pad} receiveShadow>
        <meshStandardMaterial color={STAD.pad} roughness={0.9} />
      </mesh>
      <mesh geometry={geos.rand} receiveShadow>
        <meshStandardMaterial color={STAD.meerRand} />
      </mesh>
      {geos.eilandRanden.map((g, i) => (
        <mesh key={i} geometry={g} receiveShadow>
          <meshStandardMaterial color={STAD.meerRand} />
        </mesh>
      ))}
    </group>
  );
}
