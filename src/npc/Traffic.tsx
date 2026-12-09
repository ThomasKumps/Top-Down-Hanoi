import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PALETTE, STAD } from '../core/palette';
import { mix } from '../core/color';
import { focus, game } from '../game/state';
import { npc } from './store';
import { MAX_SCOOTERS, type Bike } from './traffic';

/** Tekenen tot deze afstand van de speler (verder valt buiten beeld). */
const TEKEN_AFSTAND = 45;
const N = MAX_SCOOTERS;

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  bol: new THREE.SphereGeometry(0.5, 12, 8),
  lijf: new THREE.CapsuleGeometry(0.2, 0.3, 4, 10),
  licht: new THREE.SphereGeometry(0.5, 8, 6),
  // Regenponcho over rijder en scooter (6.1): het beeld van een bui in Hà Nội
  poncho: new THREE.ConeGeometry(0.5, 1.1, 10),
};
type Kind = keyof typeof GEO;
const CAP: Record<Kind, number> = { box: N * 10, cyl: N * 4, bol: N * 12, lijf: N * 3, licht: N, poncho: N * 3 };

const P = PALETTE;
const DONKER = mix(P.stad.basis, P.oudeGarde.hoofd, 0.25);
const KOOI = mix(P.stad.hoofd, P.oudeGarde.basis, 0.35);
const DOOS = mix(P.stad.hoofd, P.familie.basis, 0.3);
const GAS = [P.stad.accent, P.familie.accent, P.jubileum.hoofd];
const BLOEM = [P.jubileum.hoofd, P.familie.hoofd, P.macht.hoofd, P.westerlingen.hoofd, P.nieuwGeld.hoofd];
const BLAD = P.westerlingen.basis;
/** Poncho's in felle effen kleuren; zoveel rijders trekken er een aan bij regen (voorstel). */
const PONCHO = [P.familie.accent, P.ziekenhuis.hoofd, P.macht.hoofd, P.familie.hoofd, P.nieuwGeld.accent, P.stad.accent, P.jubileum.hoofd];
const PONCHO_DEEL = 0.8;

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const qLean = new THREE.Quaternion();
const qX = new THREE.Quaternion();
const qW = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
const ql = new THREE.Quaternion();
const p = new THREE.Vector3();
const sc = new THREE.Vector3();
const c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);
const FWD = new THREE.Vector3(0, 0, 1);


/**
 * De scooterstroom (5.1): elk soort onderdeel is één InstancedMesh voor alle scooters samen.
 * Rijders, passagiers en lading worden uit dezelfde dozen, cilinders en bollen opgebouwd.
 */
export function Traffic({ nacht }: { nacht: boolean }) {
  const refs = useRef<Partial<Record<Kind, THREE.InstancedMesh | null>>>({});
  const mats = useMemo(
    () => ({
      box: new THREE.MeshStandardMaterial({ roughness: 0.7 }),
      cyl: new THREE.MeshStandardMaterial({ roughness: 0.7 }),
      bol: new THREE.MeshStandardMaterial({ roughness: 0.8 }),
      lijf: new THREE.MeshStandardMaterial({ roughness: 0.8 }),
      licht: new THREE.MeshBasicMaterial(),
      poncho: new THREE.MeshStandardMaterial({ roughness: 0.35 }),
    }),
    [],
  );
  useLayoutEffect(() => () => Object.values(mats).forEach((mm) => mm.dispose()), [mats]);
  const nachtRef = useRef(nacht);
  nachtRef.current = nacht;

  useFrame(() => {
    const r = refs.current;
    const t = npc.verkeer;
    if (!r.box || !t) return;
    const n: Record<Kind, number> = { box: 0, cyl: 0, bol: 0, lijf: 0, licht: 0, poncho: 0 };
    const regen = game.weer.regen > 0.03;
    const f = focus(game);
    let b: Bike;
    const put = (kind: Kind, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number, color: string, extra?: THREE.Quaternion) => {
      const i = n[kind]++;
      if (i >= CAP[kind]) return;
      p.set(lx, ly, lz).applyQuaternion(ql).add(sc.set(b.x, 0, b.z));
      const rot = extra ? qX.copy(ql).multiply(extra) : ql;
      m.compose(p, rot, sc.set(sx, sy, sz));
      r[kind]!.setMatrixAt(i, m);
      r[kind]!.setColorAt(i, c.set(color));
    };
    for (b of t.bikes) {
      if (b.fase === 'weg') continue;
      if (Math.abs(b.x - f.x) > TEKEN_AFSTAND || Math.abs(b.z - f.z) > TEKEN_AFSTAND) continue;
      const gevallen = b.fase === 'gevallen' || b.fase === 'ruzie';
      q.setFromAxisAngle(UP, b.yaw);
      qLean.setFromAxisAngle(FWD, b.fase === 'gevallen' ? 1.35 * (Math.sign(b.lean) || 1) : gevallen ? 0 : b.lean);
      ql.copy(q).multiply(qLean);
      // Scooter
      put('box', 0, 0.3, 0.05, 0.36, 0.1, 0.8, DONKER);
      put('box', 0, 0.5, -0.45, 0.4, 0.42, 0.75, b.kleur);
      put('box', 0, 0.65, 0.55, 0.42, 0.78, 0.14, b.kleur);
      put('box', 0, 0.82, -0.32, 0.32, 0.1, 0.68, STAD.zadel);
      put('box', 0, 1.05, 0.52, 0.62, 0.05, 0.05, STAD.antenne);
      for (const z of [-0.62, 0.66]) put('cyl', 0, 0.22, z, 0.44, 0.11, 0.44, STAD.wiel, qW);
      if (nachtRef.current) put('licht', 0, 1.0, 0.64, 0.12, 0.12, 0.12, STAD.lamp);
      // Rijder en passagiers (gevallen: ze staan naast de scooter)
      // Achtergelaten of gestolen: geen eigen rijder (Đức wordt apart getekend)
      const mensen = b.fase === 'achtergelaten' || b.fase === 'gestolen' ? 0 : 1 + b.passagiers;
      for (let k = 0; k < mensen; k++) {
        const zz = -0.15 - k * 0.32;
        if (gevallen) {
          // naast de scooter, rechtop: zet tijdelijk de helling uit
          ql.copy(q);
          const xx = -0.9 - k * 0.55;
          put('lijf', xx, 1.1, zz, 1, 1, 1, b.shirts[k]);
          put('bol', xx, 1.56, zz, 0.3, 0.3, 0.3, b.helmen[k]);
          put('box', xx, 0.4, zz, 0.28, 0.8, 0.2, STAD.jeans);
          ql.copy(q).multiply(qLean);
        } else {
          // Bij regen een poncho (vaste keuze per rijder): de lange achterkant hangt over het zadel
          const rol = ((b.id * 7 + k * 3) % 10) / 10;
          if (regen && rol < PONCHO_DEEL) put('poncho', 0, 1.08, zz - 0.08, 1, 1, 1.25, PONCHO[(b.id + k) % PONCHO.length]);
          else put('lijf', 0, 1.2, zz, 1, 1, 1, b.shirts[k]);
          put('bol', 0, 1.67, zz, 0.3, 0.3, 0.3, b.helmen[k]);
        }
      }
      // Lading (5.1)
      if (b.lading === 'dozen') {
        put('box', 0, 1.05, -0.8, 0.55, 0.4, 0.45, DOOS);
        put('box', 0.03, 1.45, -0.8, 0.5, 0.38, 0.42, mix(DOOS, P.westerlingen.hoofd, 0.25));
      } else if (b.lading === 'kooien') {
        put('box', 0, 1.15, -0.85, 0.75, 0.55, 0.5, KOOI);
        put('box', 0, 1.55, -0.85, 0.65, 0.25, 0.45, mix(KOOI, P.stad.basis, 0.2));
      } else if (b.lading === 'gasflessen') {
        for (const x of [-0.32, 0.32]) put('cyl', x, 0.75, -0.55, 0.26, 0.55, 0.26, GAS[b.id % GAS.length]);
      } else if (b.lading === 'bloemen') {
        put('bol', 0, 1.05, -0.85, 0.7, 0.45, 0.6, BLAD);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + b.id;
          put('bol', Math.cos(a) * 0.28, 1.25 + (k % 2) * 0.08, -0.85 + Math.sin(a) * 0.22, 0.22, 0.22, 0.22, BLOEM[(k + b.id) % BLOEM.length]);
        }
      }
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
          castShadow={kind !== 'licht'}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
