import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../core/palette';
import { game } from '../game/state';
import { npc } from './store';
import { bereikVan, MAX_KIJKERS } from './kijkers';
import { stand } from './merken';
import { bereikNu, straal, type Vrij } from './zicht';
import { alsKijker, kegelStand, KEGEL_TOT, MAX_AGENTEN, STRAAT_KEGEL } from './agenten';
import { focus } from '../game/state';
import type { Layout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { lichtplekken, lichtVan } from '../world/glow';

/** Stralen per kegel en ringen per straal (de vlek volgt rijweg en stoep). */
const STRALEN = 24;
const RINGEN = 6;
/** Net boven rijweg (0) en stoep (0,12): zoals de lichtvlekken uit hoofdstuk 6. */
const BOVEN_RIJWEG = 0.04;
const BOVEN_STOEP = 0.16;
/** Doorzichtigheid per stand (10.2, voorstel): rustig zacht maar leesbaar op een beschaduwde rijweg, argwanend duidelijker. */
export const KEGEL_ALFA = { rustig: 0.5, argwanend: 0.55, gezien: 0.65 } as const;
const KLEUR = {
  rustig: new THREE.Color(PALETTE.stad.hoofd),
  argwanend: new THREE.Color(PALETTE.familie.hoofd),
  gezien: new THREE.Color(PALETTE.oudeGarde.accent),
};
/** Kleur van de kijkers zelf (tot ze echte personages zijn). */
const LIJF = {
  klant: PALETTE.westerlingen.basis,
  doelwit: PALETTE.stad.hoofd,
  slachtoffer: PALETTE.westerlingen.accent,
  bewaker: PALETTE.oudeGarde.basis,
  agent: PALETTE.nieuwGeld.basis,
  contact: PALETTE.macht.basis, // Lâm: glanzend zwart hemd
} as const;

const PER = (STRALEN + 1) * RINGEN + 1;
/** Plaatsen in de mesh: de kijkers van een missie en de straatagenten (16.2). */
const PLAATSEN = MAX_KIJKERS + MAX_AGENTEN;
/** Over de laatste meters voor `KEGEL_TOT` vervaagt de kegel van een agent (voorstel). */
const AGENT_VERVAAG_M = 4;

/** Eén vlek: waar, welke kant op, hoe ver hij in het licht en hier kijkt, kleur en sterkte. */
type Vlek = { x: number; z: number; yaw: number; hoek: number; bereik: (licht?: number) => number; c: THREE.Color; alfa: number };

/**
 * De zichtkegels als lichtvlek op de grond (10.2): één mesh voor alle kijkers, afgesneden door de
 * gevels, met een kleur per stand die naar rand en einde vervaagt. Plus eenvoudige figuren.
 */
export function Kegels({ layout }: { layout: Layout }) {
  const street = layout.street;
  const vrij = useMemo<Vrij>(() => {
    const col = buildColliders(layout);
    return (x, z) => !col.clampToWalkable(x, z, 0).moved;
  }, [layout]);
  const lichten = useMemo(() => lichtplekken(street, layout.sidewalk.poles, layout.keys), [layout, street]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PER * PLAATSEN * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PER * PLAATSEN * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const idx: number[] = [];
    for (let k = 0; k < PLAATSEN; k++) {
      const b = k * PER;
      const v = (s: number, r: number) => b + 1 + s * RINGEN + r;
      for (let s = 0; s < STRALEN; s++) {
        idx.push(b, v(s, 0), v(s + 1, 0));
        for (let r = 0; r < RINGEN - 1; r++) idx.push(v(s, r), v(s, r + 1), v(s + 1, r + 1), v(s, r), v(s + 1, r + 1), v(s + 1, r));
      }
    }
    g.setIndex(idx);
    return g;
  }, []);
  const lijf = useRef<THREE.InstancedMesh>(null);
  const kop = useRef<THREE.InstancedMesh>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const kleur = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const lijst = npc.kijkers.slice(0, MAX_KIJKERS);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;
    const o = { regen: game.weer.regen, donker: game.donker };
    const hoogte = (x: number, z: number) => (Math.abs(street.project(x, z, true).d) > street.halfRoad ? BOVEN_STOEP : BOVEN_RIJWEG);
    const vlekken: Vlek[] = [];
    if (game.kegels)
      for (const w of lijst) {
        const st = stand(w.m);
        // Helderder naarmate hij meer merkt (geen balkje, 10.2)
        const alfa = KEGEL_ALFA[st] * (st === 'rustig' ? 0.8 + 0.4 * w.m.waarde : 1);
        vlekken.push({ x: w.k.x, z: w.k.z, yaw: w.k.yaw, hoek: w.k.hoek, bereik: (licht) => bereikVan(w, { ...o, licht }), c: KLEUR[st], alfa });
      }
    // De straatagenten: altijd, als Đức binnen 25 m is (16.2)
    const f = focus(game);
    for (const a of npc.agenten) {
      const ver = Math.hypot(a.x - f.x, a.z - f.z);
      if (ver >= KEGEL_TOT) continue;
      const st = kegelStand(a);
      const dicht = Math.min(1, (KEGEL_TOT - ver) / AGENT_VERVAAG_M);
      const k = alsKijker(a);
      const argwanend = a.stand !== 'rustig' && a.stand !== 'opgegeven';
      const alfa = KEGEL_ALFA[st] * (st === 'rustig' ? 0.8 + 0.4 * a.merken : 1) * dicht;
      vlekken.push({ x: k.x, z: k.z, yaw: k.yaw, hoek: STRAAT_KEGEL.hoek, bereik: (licht) => bereikNu(STRAAT_KEGEL.bereik, { ...o, licht, argwanend }), c: KLEUR[st], alfa });
    }
    vlekken.forEach((w, k) => {
      const b = k * PER;
      const { c, alfa } = w;
      // Stralen gaan zo ver als de blik in het licht komt; in het donker vervaagt de vlek eerder
      const bereik = w.bereik(1);
      const donker = w.bereik();
      const dichtbij = bereik > donker ? lichten.filter((p) => Math.hypot(p.x - w.x, p.z - w.z) < bereik + p.r) : [];
      const half = (w.hoek * Math.PI) / 360;
      pos.setXYZ(b, w.x, hoogte(w.x, w.z), w.z);
      col.setXYZW(b, c.r, c.g, c.b, alfa);
      for (let s = 0; s <= STRALEN; s++) {
        const a = w.yaw - half + (2 * half * s) / STRALEN;
        const l = straal(w.x, w.z, a, bereik, vrij);
        const zij = Math.abs(s / STRALEN - 0.5) * 2;
        for (let r = 0; r < RINGEN; r++) {
          const t = ((r + 1) / RINGEN) * l;
          const x = w.x + Math.sin(a) * t, z = w.z + Math.cos(a) * t;
          const eigen = dichtbij.length ? w.bereik(lichtVan(dichtbij, o.donker, x, z)) : donker;
          const ver = eigen > 0 ? Math.min(1, t / eigen) : 1; // geen blik (doelwit dat niet omkijkt)
          const f = (1 - ver * ver) * (1 - zij * zij * zij);
          pos.setXYZ(b + 1 + s * RINGEN + r, x, hoogte(x, z), z);
          col.setXYZW(b + 1 + s * RINGEN + r, c.r, c.g, c.b, alfa * Math.max(0, f));
        }
      }
    });
    geo.setDrawRange(0, vlekken.length * STRALEN * (1 + (RINGEN - 1) * 2) * 3);
    pos.needsUpdate = true;
    col.needsUpdate = true;
    if (mesh.current) mesh.current.visible = vlekken.length > 0;
    // Figuren: lijf en hoofd; het hoofd staat iets naar voren, zodat je ziet waar hij kijkt
    if (lijf.current && kop.current) {
      lijst.forEach((w, i) => {
        m4.makeRotationY(w.k.yaw).setPosition(w.k.x, 0.85, w.k.z);
        lijf.current!.setMatrixAt(i, m4);
        lijf.current!.setColorAt(i, kleur.set(LIJF[w.k.soort]));
        m4.makeRotationY(w.k.yaw).setPosition(w.k.x + Math.sin(w.k.yaw) * 0.08, 1.55, w.k.z + Math.cos(w.k.yaw) * 0.08);
        kop.current!.setMatrixAt(i, m4);
      });
      lijf.current.count = kop.current.count = lijst.length;
      lijf.current.instanceMatrix.needsUpdate = kop.current.instanceMatrix.needsUpdate = true;
      if (lijf.current.instanceColor) lijf.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh ref={mesh} geometry={geo} frustumCulled={false} renderOrder={2}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <instancedMesh ref={lijf} args={[undefined, undefined, MAX_KIJKERS]} frustumCulled={false} castShadow>
        <capsuleGeometry args={[0.22, 0.9, 6, 12]} />
        <meshStandardMaterial />
      </instancedMesh>
      <instancedMesh ref={kop} args={[undefined, undefined, MAX_KIJKERS]} frustumCulled={false} castShadow>
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshStandardMaterial color={PALETTE.familie.basis} />
      </instancedMesh>
    </>
  );
}
