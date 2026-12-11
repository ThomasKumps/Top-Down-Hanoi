import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import { useKwaliteit } from '../core/quality';
import { createRng } from '../core/rng';
import { VAL_S, voortgang } from '../lot/schudden';
import { speelTempelKlank } from './klanken';
import { TEMPEL, tempelStijl, type TempelStijl } from './sets';
import { stapTempel, tempelSpel } from './tafel';

/**
 * Het tempelbeeld (12.1, 12.2): een set in de stijl van het tafelbeeld. Het rood gelakte altaar met
 * wierook en kaarsen, een laag offertafeltje, en de koker met bamboestokjes in Đứcs handen. Alleen
 * dozen, cilinders en bollen in effen paletkleuren. Tafelbeeld.tsx tekent deze inhoud in zijn
 * eigen scène met TEMPEL_CAMERA.
 */
type Vec3 = [number, number, number];

/** Rook: zoveel bollen per wierookstokje (voorstel). */
const ROOK_PER_STOKJE = 6;
/** Hoe snel de koker heen en weer gaat bij het schudden (rad/s) en hoe ver (rad, voorstel). */
const SCHUD = { snelheid: 24, min: 0.05, max: 0.13 };
/** Hoe ver het stokje dat zal vallen al uit de koker schuift vlak voor het valt (m, voorstel). */
const UITSCHUIVEN = 0.07;

function Doos({ maat, kleur, ruw = 0.6, ...props }: { maat: Vec3; kleur: string; ruw?: number } & React.ComponentProps<'mesh'>) {
  return (
    <mesh receiveShadow {...props}>
      <boxGeometry args={maat} />
      <meshStandardMaterial color={kleur} roughness={ruw} />
    </mesh>
  );
}

/** Een cilinder van punt a naar punt b (voor mouwen). */
function Buis({ a, b, r, kleur }: { a: Vec3; b: Vec3; r: number; kleur: string }) {
  const { pos, quat, lengte } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    return {
      pos: va.clone().add(vb).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      lengte: d.length(),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r * 1.2, lengte, 10]} />
      <meshStandardMaterial color={kleur} roughness={0.85} />
    </mesh>
  );
}

function Altaar({ s }: { s: TempelStijl }) {
  const { altaar: a, laag: l, wand, bord } = TEMPEL;
  const rand = 0.025;
  return (
    <group>
      {/* Vloer en achterwand, donker: de nevel neemt ze bijna weg */}
      <Doos maat={[6, 0.02, 6]} kleur={s.vloer} position={[0, -0.01, -1]} ruw={0.9} />
      <Doos maat={[6, 3, 0.05]} kleur={s.wand} position={[0, 1.5, wand.z]} ruw={0.9} />
      {/* Het altaar: rood gelakt, met gouden randen boven en onder */}
      <Doos maat={[a.breedte, a.hoogte - a.blad, a.diepte]} kleur={s.lak} position={[0, (a.hoogte - a.blad) / 2, a.z]} ruw={0.35} />
      <Doos maat={[a.breedte + 0.08, a.blad, a.diepte + 0.06]} kleur={s.lak} position={[0, a.hoogte - a.blad / 2, a.z]} ruw={0.3} />
      <Doos maat={[a.breedte + 0.085, 0.018, 0.012]} kleur={s.goud} position={[0, a.hoogte - a.blad / 2, a.z + a.diepte / 2 + 0.031]} ruw={0.35} />
      <Doos maat={[a.breedte - 0.1, 0.03, 0.01]} kleur={s.goud} position={[0, a.hoogte - 0.12, a.z + a.diepte / 2 + 0.005]} ruw={0.35} />
      <Doos maat={[a.breedte, 0.06, 0.01]} kleur={s.goud} position={[0, 0.06, a.z + a.diepte / 2 + 0.005]} ruw={0.35} />
      {/* Drie gouden panelen in het front, zonder tekst */}
      {[-0.45, 0, 0.45].map((x) => (
        <Doos key={x} maat={[0.32, 0.36, 0.008]} kleur={s.lakDonker} position={[x, 0.42, a.z + a.diepte / 2 + 0.004]} ruw={0.4} />
      ))}
      {/* Het bord boven het altaar: rood vlak in een gouden lijst */}
      <group position={[0, bord.y, wand.z + 0.04]}>
        <Doos maat={[bord.breedte, bord.hoogte, 0.03]} kleur={s.lak} ruw={0.35} />
        <Doos maat={[bord.breedte + rand * 2, rand, 0.04]} kleur={s.goud} position={[0, bord.hoogte / 2, 0]} ruw={0.35} />
        <Doos maat={[bord.breedte + rand * 2, rand, 0.04]} kleur={s.goud} position={[0, -bord.hoogte / 2, 0]} ruw={0.35} />
        <Doos maat={[rand, bord.hoogte, 0.04]} kleur={s.goud} position={[bord.breedte / 2, 0, 0]} ruw={0.35} />
        <Doos maat={[rand, bord.hoogte, 0.04]} kleur={s.goud} position={[-bord.breedte / 2, 0, 0]} ruw={0.35} />
      </group>
      {/* Twee rode zuilen met gouden voet en kop naast het altaar */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 1.05, 0, wand.z + 0.12]}>
          <mesh position-y={1.2}>
            <cylinderGeometry args={[0.07, 0.07, 2.4, 14]} />
            <meshStandardMaterial color={s.lak} roughness={0.4} />
          </mesh>
          <Doos maat={[0.18, 0.08, 0.18]} kleur={s.goud} position={[0, 0.04, 0]} ruw={0.4} />
        </group>
      ))}
      {/* Het lage offertafeltje vlak voor Đức: hier valt het stokje */}
      <Doos maat={[l.breedte, l.blad, l.diepte]} kleur={s.lakDonker} position={[0, l.hoogte - l.blad / 2, l.z]} ruw={0.35} />
      <Doos maat={[l.breedte + 0.005, 0.012, 0.006]} kleur={s.goud} position={[0, l.hoogte - l.blad / 2, l.z + l.diepte / 2]} ruw={0.4} />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Doos key={`${sx}${sz}`} maat={[0.04, l.hoogte - l.blad, 0.04]} kleur={s.lakDonker} position={[sx * (l.breedte / 2 - 0.04), (l.hoogte - l.blad) / 2, l.z + sz * (l.diepte / 2 - 0.04)]} />
        )),
      )}
    </group>
  );
}

/** Wierookpot, kaarsen en fruit op het altaar. */
function Offers({ s, vlammen }: { s: TempelStijl; vlammen: React.RefObject<THREE.PointLight | null>[] }) {
  const { altaar: a, wierookPot: p, kaarsen: k, fruit: f } = TEMPEL;
  const y = a.hoogte;
  const brons = s.goud;
  return (
    <group>
      <mesh position={[p.x, y + p.h / 2, p.z]}>
        <cylinderGeometry args={[p.r, p.r * 0.8, p.h, 18]} />
        <meshStandardMaterial color={brons} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[p.x, y + p.h - 0.004, p.z]}>
        <cylinderGeometry args={[p.r * 0.92, p.r * 0.92, 0.006, 18]} />
        <meshStandardMaterial color={s.rook} roughness={1} />
      </mesh>
      {[-1, 1].map((kant, i) => (
        <group key={kant} position={[kant * k.x, y, k.z]}>
          <mesh position-y={0.01}>
            <cylinderGeometry args={[0.05, 0.06, 0.02, 14]} />
            <meshStandardMaterial color={brons} roughness={0.45} />
          </mesh>
          <mesh position-y={0.02 + k.h / 2}>
            <cylinderGeometry args={[k.r, k.r, k.h, 12]} />
            <meshStandardMaterial color={s.kaars} roughness={0.5} />
          </mesh>
          <mesh position-y={0.02 + k.h + 0.015} scale={[1, 1.8, 1]}>
            <sphereGeometry args={[0.01, 8, 6]} />
            <meshBasicMaterial color={s.vlam} />
          </mesh>
          <pointLight ref={vlammen[i]} position-y={0.02 + k.h + 0.04} color={s.licht} intensity={0.6} distance={2} decay={2} />
        </group>
      ))}
      {/* Fruitschaal met een piramide van bollen */}
      <group position={[f.x, y, f.z]}>
        <mesh position-y={0.012}>
          <cylinderGeometry args={[0.1, 0.06, 0.024, 16]} />
          <meshStandardMaterial color={brons} roughness={0.45} />
        </mesh>
        {(
          [
            [-0.04, 0, -0.02],
            [0.04, 0, -0.02],
            [0, 0, 0.04],
            [0, 0.055, 0],
          ] as const
        ).map(([x, dy, z], i) => (
          <mesh key={i} position={[x, 0.024 + f.r + dy, z]}>
            <sphereGeometry args={[f.r, 12, 10]} />
            <meshStandardMaterial color={s.fruit[i % s.fruit.length]} roughness={0.6} />
          </mesh>
        ))}
      </group>
      <group position={[-f.x, y, f.z]}>
        <mesh position-y={0.012}>
          <cylinderGeometry args={[0.1, 0.06, 0.024, 16]} />
          <meshStandardMaterial color={brons} roughness={0.45} />
        </mesh>
        {[-0.035, 0.035].map((x, i) => (
          <mesh key={x} position={[x, 0.024 + f.r, 0]}>
            <sphereGeometry args={[f.r, 12, 10]} />
            <meshStandardMaterial color={s.fruit[(i + 1) % s.fruit.length]} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** De wierookstokjes in de pot, als waaier: voet (in de pot) en punt. */
function wierookStokjes(): { voet: Vec3; punt: Vec3 }[] {
  const { altaar: a, wierookPot: p, wierook: w } = TEMPEL;
  return Array.from({ length: w.aantal }, (_, i) => {
    const hoek = (i / (w.aantal - 1) - 0.5) * 2 * w.waaier;
    const voet: Vec3 = [p.x + Math.sin(hoek) * 0.02, a.hoogte + p.h - 0.005, p.z];
    const l = w.lengte * (0.9 + 0.1 * Math.cos(i * 2.1));
    return { voet, punt: [voet[0] + Math.sin(hoek) * l, voet[1] + Math.cos(hoek) * l, voet[2] + 0.01 * (i % 2)] };
  });
}

/** Stokjes in de koker: plek binnen de koker (x, z) en hoe ver ze uitsteken; deterministisch. */
function kokerStokjes(): { x: number; z: number; uit: number; draai: number }[] {
  const { koker: k, stokje: st } = TEMPEL;
  const rng = createRng(12).fork('koker');
  return Array.from({ length: st.aantal }, (_, i) => {
    // Het eerste stokje (dat zal vallen) staat vooraan in het midden
    const r = i === 0 ? 0.2 * k.r : rng.range(0.15, 0.75) * k.r;
    const hoek = i === 0 ? Math.PI / 2 : rng.range(0, Math.PI * 2);
    return { x: Math.cos(hoek) * r, z: Math.sin(hoek) * r, uit: rng.range(0.05, 0.1), draai: rng.range(0, Math.PI) };
  });
}

/** De koker met stokjes en Đứcs handen eromheen; schudt als de speler de knop vasthoudt. */
export function TempelInhoud() {
  const s = useMemo(() => tempelStijl(), []);
  const schaduw = useKwaliteit() === 'hoog';
  const { koker: k, stokje: st, laag, landing } = TEMPEL;
  const stokjes = useMemo(() => kokerStokjes(), []);
  const wierook = useMemo(() => wierookStokjes(), []);
  const kokerRef = useRef<THREE.Group>(null);
  const stokjesRef = useRef<THREE.InstancedMesh>(null);
  const vallend = useRef<THREE.Mesh>(null);
  const rook = useRef<THREE.InstancedMesh>(null);
  const gloed = useRef<THREE.InstancedMesh>(null);
  const vlammen = [useRef<THREE.PointLight>(null), useRef<THREE.PointLight>(null)];
  const obj = useMemo(() => new THREE.Object3D(), []);
  const begin = useMemo(() => new THREE.Vector3(), []);
  const beginQ = useMemo(() => new THREE.Quaternion(), []);
  const eindQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0.5, 0, 'YXZ')), []);

  // Een gong bij het binnengaan (12.2, 1.5)
  useEffect(() => {
    speelTempelKlank('gong');
  }, []);

  // De wierookstokjes zelf staan stil; alleen hun gloed en de rook bewegen
  const wierookMeshes = useMemo(
    () =>
      wierook.map(({ voet, punt }) => {
        const a = new THREE.Vector3(...voet);
        const b = new THREE.Vector3(...punt);
        const d = b.clone().sub(a);
        return {
          pos: a.clone().add(b).multiplyScalar(0.5),
          quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
          lengte: d.length(),
        };
      }),
    [wierook],
  );

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    for (const kl of stapTempel(dt)) speelTempelKlank(kl);
    const tijd = clock.elapsedTime;
    const sch = tempelSpel.schud;
    const schudt = sch?.fase === 'schud';
    const v = sch ? voortgang(sch) : 0;
    // De koker: schuin naar voren, en heen en weer zolang er geschud wordt
    const g = kokerRef.current;
    if (g) {
      const amp = schudt ? SCHUD.min + (SCHUD.max - SCHUD.min) * v : 0;
      const golf = Math.sin(tijd * SCHUD.snelheid * (1 + 0.4 * v));
      g.position.set(k.x, k.y + (schudt ? Math.abs(golf) * 0.01 : 0), k.z);
      g.rotation.set(-k.kantel - amp * golf, 0, schudt ? 0.03 * Math.sin(tijd * 17) : 0);
    }
    // Stokjes in de koker: ze rammelen; het eerste schuift naar buiten en valt dan
    const sm = stokjesRef.current;
    const gevallen = !!sch && (sch.fase === 'valt' || sch.fase === 'nummer' || sch.fase === 'klaar');
    if (sm) {
      stokjes.forEach((p, i) => {
        const rammel = schudt ? Math.sin(tijd * 31 + i * 1.7) * 0.008 : 0;
        const uit = i === 0 ? p.uit + (schudt ? UITSCHUIVEN * v * v : 0) : p.uit;
        obj.position.set(p.x, k.h / 2 + uit - st.lengte / 2 + rammel, p.z);
        obj.rotation.set(0, p.draai, 0);
        obj.scale.setScalar(i === 0 && gevallen ? 1e-4 : 1);
        obj.updateMatrix();
        sm.setMatrixAt(i, obj.matrix);
      });
      sm.instanceMatrix.needsUpdate = true;
    }
    // Het vallende stokje: van de mond van de koker in een boog naar het lage tafeltje
    const vm = vallend.current;
    if (vm && g) {
      vm.visible = gevallen;
      if (gevallen && sch) {
        const p = stokjes[0];
        g.updateMatrixWorld();
        begin.set(p.x, k.h / 2 + p.uit + UITSCHUIVEN - st.lengte / 2, p.z).applyMatrix4(g.matrixWorld);
        g.getWorldQuaternion(beginQ);
        const f = sch.fase === 'valt' ? Math.min(1, sch.t / VAL_S) : 1;
        const eind = new THREE.Vector3(landing.x, laag.hoogte + st.dik / 2, landing.z);
        // Eerst glijdt het verder uit de koker, dan valt het
        const boog = Math.sin(Math.PI * Math.min(1, f * 1.4)) * 0.06;
        vm.position.lerpVectors(begin, eind, f * f).setY(begin.y + (eind.y - begin.y) * f * f + boog);
        vm.quaternion.slerpQuaternions(beginQ, eindQ, Math.min(1, f * 1.2));
      }
    }
    // Gloeiende puntjes en rook: grijze bollen die opstijgen en kleiner worden
    const gm = gloed.current;
    if (gm) {
      wierook.forEach((w, i) => {
        obj.position.set(...w.punt);
        obj.rotation.set(0, 0, 0);
        obj.scale.setScalar(1 + 0.25 * Math.sin(tijd * 3 + i * 2));
        obj.updateMatrix();
        gm.setMatrixAt(i, obj.matrix);
      });
      gm.instanceMatrix.needsUpdate = true;
    }
    const rm = rook.current;
    if (rm) {
      let n = 0;
      wierook.forEach((w, i) => {
        for (let j = 0; j < ROOK_PER_STOKJE; j++, n++) {
          const fase = (tijd * 0.22 + j / ROOK_PER_STOKJE + i * 0.37) % 1;
          const grootte = (0.006 + 0.03 * fase) * Math.sin(Math.PI * fase);
          obj.position.set(
            w.punt[0] + Math.sin(tijd * 0.9 + n) * 0.03 * fase,
            w.punt[1] + fase * 0.55,
            w.punt[2] + Math.cos(tijd * 0.7 + n * 1.3) * 0.02 * fase,
          );
          obj.scale.setScalar(Math.max(grootte, 1e-4));
          obj.updateMatrix();
          rm.setMatrixAt(n, obj.matrix);
        }
      });
      rm.instanceMatrix.needsUpdate = true;
    }
    // Kaarslicht flakkert een beetje
    vlammen.forEach((r, i) => {
      if (r.current) r.current.intensity = 0.55 + 0.1 * Math.sin(tijd * (7 + i * 3)) + 0.05 * Math.sin(tijd * 23 + i);
    });
  });

  const handR = 0.03;
  return (
    <>
      <hemisphereLight args={[s.licht, s.achtergrond, 0.35]} />
      {/* Licht van boven op de koker en het altaar */}
      <spotLight
        position={[0.2, 1.9, 0.4]}
        color={s.licht}
        intensity={2.2}
        angle={0.8}
        penumbra={0.8}
        decay={1.4}
        distance={5}
        castShadow={schaduw}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />
      <Altaar s={s} />
      <Offers s={s} vlammen={vlammen} />
      {wierookMeshes.map((w, i) => (
        <mesh key={i} position={w.pos} quaternion={w.quat}>
          <cylinderGeometry args={[TEMPEL.wierook.r, TEMPEL.wierook.r, w.lengte, 5]} />
          <meshStandardMaterial color={s.wierook} roughness={0.8} />
        </mesh>
      ))}
      <instancedMesh ref={gloed} args={[undefined, undefined, wierook.length]} frustumCulled={false}>
        <sphereGeometry args={[0.005, 8, 6]} />
        <meshBasicMaterial color={s.gloed} />
      </instancedMesh>
      <instancedMesh ref={rook} args={[undefined, undefined, wierook.length * ROOK_PER_STOKJE]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color={s.rook} transparent opacity={0.22} depthWrite={false} />
      </instancedMesh>
      {/* De koker en Đứcs handen; de groep kantelt en schudt */}
      <group ref={kokerRef} position={[k.x, k.y, k.z]} rotation-x={-k.kantel}>
        <mesh castShadow>
          <cylinderGeometry args={[k.r, k.r * 0.95, k.h, 18, 1, true]} />
          <meshStandardMaterial color={s.hout} roughness={0.55} side={THREE.DoubleSide} />
        </mesh>
        <mesh position-y={-k.h / 2 + 0.004}>
          <cylinderGeometry args={[k.r * 0.95, k.r * 0.95, 0.008, 18]} />
          <meshStandardMaterial color={s.hout} roughness={0.55} />
        </mesh>
        {/* Rode band met een gouden randje rond de koker */}
        <mesh position-y={k.h * 0.18}>
          <cylinderGeometry args={[k.r + 0.002, k.r + 0.002, 0.03, 18, 1, true]} />
          <meshStandardMaterial color={s.lak} roughness={0.4} />
        </mesh>
        <mesh position-y={k.h * 0.18 + 0.016}>
          <cylinderGeometry args={[k.r + 0.003, k.r + 0.003, 0.004, 18, 1, true]} />
          <meshStandardMaterial color={s.goud} roughness={0.4} />
        </mesh>
        <instancedMesh ref={stokjesRef} args={[undefined, undefined, stokjes.length]} castShadow frustumCulled={false}>
          <boxGeometry args={[st.breedte, st.lengte, st.dik]} />
          <meshStandardMaterial color={s.bamboe} roughness={0.7} />
        </instancedMesh>
        {/* Handen aan weerszijden van de koker, mouwen naar beneden en naar Đức toe */}
        {[-1, 1].map((kant) => (
          <group key={kant}>
            <mesh position={[kant * (k.r + handR * 0.55), -0.02, 0.005]} scale={[0.6, 1.4, 1]}>
              <sphereGeometry args={[handR, 12, 10]} />
              <meshStandardMaterial color={STAD.huid} roughness={0.7} />
            </mesh>
            <mesh position={[kant * (k.r - 0.002), 0.0, k.r * 0.85]} rotation-z={kant * 0.3}>
              <boxGeometry args={[0.02, 0.035, 0.018]} />
              <meshStandardMaterial color={STAD.huid} roughness={0.7} />
            </mesh>
            <Buis a={[kant * (k.r + 0.03), -0.06, 0.02]} b={[kant * 0.24, -0.45, 0.55]} r={0.032} kleur={STAD.windbreaker} />
          </group>
        ))}
      </group>
      {/* Het gevallen stokje (wereldcoördinaten, buiten de koker) */}
      <mesh ref={vallend} castShadow visible={false}>
        <boxGeometry args={[st.breedte, st.lengte, st.dik]} />
        <meshStandardMaterial color={s.bamboe} roughness={0.7} />
      </mesh>
    </>
  );
}
