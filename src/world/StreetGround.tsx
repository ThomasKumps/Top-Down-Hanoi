import { useFrame } from '@react-three/fiber';
import { useCallback, useMemo, useRef } from 'react';
import { game } from '../game/state';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import type { Street } from './street';
import type { Opening } from './collision';
import { KLEUR as NGO_KLEUR, steegRanden } from './ngo';

/** Strook langs de straatlijn tussen zijdelingse afstanden d0 en d1, op hoogte y. */
export function ribbon(street: Street, d0: number, d1: number, y: number, s0 = -6, s1 = street.length + 6): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const pts = street.def.points;
  // Monsters op de knikpunten en begin/einde (verlengd voorbij de uiteinden).
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const samples = [s0, ...cum.filter((c) => c > s0 && c < s1), s1];
  for (const s of samples) {
    // Gemiddelde normaal op een knik, zodat de strook aansluit.
    const fa = street.frameAt(Math.max(0, s - 0.01));
    const fb = street.frameAt(Math.min(street.length, s + 0.01));
    let nx = fa.nx + fb.nx, nz = fa.nz + fb.nz;
    const l = Math.hypot(nx, nz);
    nx /= l; nz /= l;
    const scale = 1 / Math.max(0.5, nx * fb.nx + nz * fb.nz);
    const t = s < 0 ? s : s > street.length ? s - street.length : 0;
    const f = s < 0 ? street.frameAt(0) : s > street.length ? street.frameAt(street.length) : street.frameAt(s);
    const bx = f.x + f.tx * t, bz = f.z + f.tz * t;
    pos.push(bx + nx * d0 * scale, y, bz + nz * d0 * scale, bx + nx * d1 * scale, y, bz + nz * d1 * scale);
  }
  for (let i = 0; i < samples.length - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Zorg dat de normalen omhoog wijzen, ongeacht de windingsrichting.
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  return g;
}

// Voorstel: hoe een volledig nat wegdek eruitziet
const NAT = { donkerder: 0.4, ruwheid: 0.22 };
const NAT_DONKER = new THREE.Color(STAD.asfalt);

/** Rijweg, stoepen, stoepranden en de aanzetten van de zijstraten. */
export function StreetGround({ street, openingen }: { street: Street; openingen: Opening[] }) {
  // Nat wegdek (6.1): donkerder en glanzend; de echte lichten en de zon geven dan glimlichten
  const mats = useRef(new Set<THREE.MeshStandardMaterial>());
  const nat = useCallback((m: THREE.MeshStandardMaterial | null) => {
    if (m) mats.current.add(m);
  }, []);
  const vorig = useRef(-1);
  useFrame(() => {
    const n = Math.round(game.weer.nat * 50) / 50;
    if (n === vorig.current) return;
    vorig.current = n;
    for (const m of mats.current) {
      const u = m.userData as { kleur?: THREE.Color; ruw?: number };
      if (!u.kleur) {
        u.kleur = m.color.clone();
        u.ruw = m.roughness;
      }
      m.color.copy(u.kleur).lerp(NAT_DONKER, NAT.donkerder * n);
      m.roughness = u.ruw! + (NAT.ruwheid - u.ruw!) * n;
    }
  });

  const geos = useMemo(() => {
    const hr = street.halfRoad;
    const fr = street.frontage;
    return {
      road: ribbon(street, -hr, hr, 0.0),
      stoepL: ribbon(street, hr, fr + 0.5, 0.12, 0, street.length),
      stoepR: ribbon(street, -fr - 0.5, -hr, 0.12, 0, street.length),
      randL: ribbon(street, hr - 0.02, hr + 0.18, 0.14, 0, street.length),
      randR: ribbon(street, -hr - 0.18, -hr + 0.02, 0.14, 0, street.length),
    };
  }, [street]);

  // Zijstraten: korte aanzet van rijweg in de richting van de opening.
  const sideStreets = useMemo(
    () =>
      street.def.gaps.filter((g) => !g.diepte).map((g) => {
        const f = street.frameAt(g.s);
        const len = g.diepte ?? 30;
        const d = g.side * (street.halfRoad + len / 2);
        return {
          key: `${g.side}:${g.s}`,
          x: f.x + f.nx * d,
          z: f.z + f.nz * d,
          rot: Math.atan2(-f.tz, f.tx),
          w: g.width,
          len,
        };
      }),
    [street],
  );

  // Stoep over de volle opening tussen de panden: wat begaanbaar is, ziet er ook zo uit
  const zijStoepen = useMemo(
    () =>
      openingen.map((o) => {
        const sm = (o.s0 + o.s1) / 2;
        const f = street.frameAt(Math.max(0, Math.min(street.length, sm)));
        const len = o.diepte ? o.diepte + street.frontage - street.halfRoad : 30;
        const d = o.side * (street.halfRoad + len / 2);
        return { key: `${o.side}:${sm}`, x: f.x + f.nx * d, z: f.z + f.nz * d, rot: Math.atan2(-f.tz, f.tx), w: o.s1 - o.s0, len, ngo: !!o.diepte };
      }),
    [street, openingen],
  );

  // Achtersteegjes (17.1): betonvloer tussen de achtergevels en de lage muur
  const stegen = useMemo(
    () =>
      (street.def.stegen ?? []).map((n) => {
        const { binnen, buiten } = steegRanden(n);
        const a = n.side * (street.frontage + binnen - 0.3), b = n.side * (street.frontage + buiten + 0.2);
        return ribbon(street, Math.min(a, b), Math.max(a, b), 0.02, n.s0 - n.breedte / 2, n.s1);
      }),
    [street],
  );

  const spoor = street.def.soort === 'spoor';
  // Grondvlak onder alles: rond het midden van de straat, ruim voorbij haar uiteinden
  const grond = useMemo(() => {
    const xs = street.def.points.map((p) => p[0]), zs = street.def.points.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0 + 200, h: z1 - z0 + 200 };
  }, [street]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[grond.x, -0.05, grond.z]} receiveShadow>
        <planeGeometry args={[grond.w, grond.h]} />
        {/* Aan het meer is wat geen straat of water is park */}
        <meshStandardMaterial ref={nat} color={street.def.meer ? STAD.park : STAD.grond} />
      </mesh>
      <mesh geometry={geos.road} receiveShadow>
        <meshStandardMaterial ref={nat} color={spoor ? STAD.ballast : STAD.asfalt} roughness={0.95} />
      </mesh>
      <mesh geometry={geos.stoepL} receiveShadow>
        <meshStandardMaterial ref={nat} color={spoor ? STAD.steegVloer : STAD.stoep} />
      </mesh>
      <mesh geometry={geos.stoepR} receiveShadow>
        <meshStandardMaterial ref={nat} color={spoor ? STAD.steegVloer : STAD.stoep} />
      </mesh>
      <mesh geometry={geos.randL}>
        <meshStandardMaterial ref={nat} color={STAD.stoeprand} />
      </mesh>
      <mesh geometry={geos.randR}>
        <meshStandardMaterial ref={nat} color={STAD.stoeprand} />
      </mesh>
      {zijStoepen.map((s) => (
        <mesh key={s.key} position={[s.x, 0.005, s.z]} rotation={[-Math.PI / 2, 0, s.rot]} receiveShadow>
          <planeGeometry args={[s.w, s.len]} />
          <meshStandardMaterial ref={nat} color={s.ngo ? NGO_KLEUR.vloer : spoor ? STAD.steegVloer : STAD.stoep} />
        </mesh>
      ))}
      {stegen.map((g, i) => (
        <mesh key={`ngo${i}`} geometry={g} receiveShadow>
          <meshStandardMaterial ref={nat} color={NGO_KLEUR.vloer} roughness={0.9} />
        </mesh>
      ))}
      {sideStreets.map((s) => (
        <mesh key={s.key} position={[s.x, 0.01, s.z]} rotation={[-Math.PI / 2, 0, s.rot]} receiveShadow>
          <planeGeometry args={[s.w, s.len]} />
          <meshStandardMaterial ref={nat} color={STAD.asfalt} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}
