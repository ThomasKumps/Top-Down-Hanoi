import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import { useKwaliteit } from '../core/quality';
import { createRng } from '../core/rng';
import { speelHoest, startZiekenhuisGeluid } from './klanken';
import { BED, bedStijl, hoestIn, tlNiveau, type BedPlek, type BedStijl } from './sets';
import { tempelSpel } from './tafel';

/**
 * Het bedbeeld (13.1, 13.2): het ziekenhuisbed van Thanh, gezien vanaf het krukje van Đức. Een
 * brancard met matras, kussen en deken; Thanh in de blauw-wit gestreepte pyjama (1.6), zonder
 * gezicht; het nachtkastje met de kom en zijn *Truyện Kiều*; het infuus; de tl-buis die af en toe
 * flikkert. Achter het bed de gang (brancards, een familie bij een gaspitje) of het raam met regen.
 * Alleen dozen, cilinders en bollen in effen paletkleuren. Tafelbeeld.tsx tekent dit met BED_CAMERA.
 */
type Vec3 = [number, number, number];

/** Regenstrepen op het raam en dampbolletjes boven het pannetje (voorstel). */
const STREPEN = 36;
const DAMP = 7;
/** Elke zoveel seconden kan er iemand hoesten (hoestIn). */
const HOEST_VAK = 9;

function Doos({ maat, kleur, ruw = 0.7, schaduw = true, ...props }: { maat: Vec3; kleur: string; ruw?: number; schaduw?: boolean } & React.ComponentProps<'mesh'>) {
  return (
    <mesh castShadow={schaduw} receiveShadow {...props}>
      <boxGeometry args={maat} />
      <meshStandardMaterial color={kleur} roughness={ruw} />
    </mesh>
  );
}

/** Een groep van punt a naar punt b: de y-as van de groep wijst van a naar b. */
function langs(a: Vec3, b: Vec3) {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  return {
    pos: va.clone().add(new THREE.Vector3(...b)).multiplyScalar(0.5),
    quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
    lengte: d.length(),
  };
}

function Buis({ a, b, r, kleur, r2 }: { a: Vec3; b: Vec3; r: number; kleur: string; r2?: number }) {
  const { pos, quat, lengte } = useMemo(() => langs(a, b), [a, b]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r2 ?? r, lengte, 10]} />
      <meshStandardMaterial color={kleur} roughness={0.85} />
    </mesh>
  );
}

/** Een gestreepte mouw (1.6): wit met drie blauwe strepen in de lengte, bovenop. */
function Mouw({ a, b, r, s }: { a: Vec3; b: Vec3; r: number; s: BedStijl }) {
  const { pos, quat, lengte } = useMemo(() => langs(a, b), [a, b]);
  return (
    <group position={pos} quaternion={quat}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r * 1.1, lengte, 12]} />
        <meshStandardMaterial color={s.pyjamaWit} roughness={0.9} />
      </mesh>
      {[-0.9, 0, 0.9].map((hoek) => (
        <mesh key={hoek} position={[Math.sin(hoek) * r * 1.02, 0, Math.cos(hoek) * r * 1.02]} rotation-y={hoek}>
          <boxGeometry args={[r * 0.45, lengte * 0.98, 0.003]} />
          <meshStandardMaterial color={s.pyjamaBlauw} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** Een brancard: stalen frame op wieltjes met een dun matras. `lading` = er ligt iemand onder een deken. */
function Brancard({ x, z, s, lading = false }: { x: number; z: number; s: BedStijl; lading?: boolean }) {
  const b = BED.brancard;
  const buis = 0.025;
  return (
    <group position={[x, 0, z]}>
      {/* Frame */}
      {[-1, 1].map((k) => (
        <Doos key={`l${k}`} maat={[b.lengte, buis, buis]} kleur={s.staal} ruw={0.4} position={[0, b.hoogte - buis / 2, (k * b.breedte) / 2]} />
      ))}
      {[-1, 1].map((k) => (
        <Doos key={`k${k}`} maat={[buis, buis, b.breedte]} kleur={s.staal} ruw={0.4} position={[(k * b.lengte) / 2, b.hoogte - buis / 2, 0]} />
      ))}
      {/* Poten en wieltjes */}
      {[-1, 1].flatMap((kx) =>
        [-1, 1].map((kz) => (
          <group key={`${kx}${kz}`} position={[kx * (b.lengte / 2 - 0.08), 0, kz * (b.breedte / 2 - 0.04)]}>
            <mesh position-y={(b.hoogte - 0.08) / 2 + 0.08} castShadow>
              <cylinderGeometry args={[0.014, 0.014, b.hoogte - 0.08, 8]} />
              <meshStandardMaterial color={s.staal} roughness={0.4} />
            </mesh>
            <mesh position-y={0.045} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.04, 0.04, 0.025, 12]} />
              <meshStandardMaterial color={s.figuur} roughness={0.8} />
            </mesh>
          </group>
        )),
      )}
      {/* Onderste plank */}
      <Doos maat={[b.lengte - 0.2, 0.012, b.breedte - 0.1]} kleur={s.staal} ruw={0.5} position={[0, 0.2, 0]} />
      {/* Matras */}
      <Doos maat={[b.lengte - 0.04, b.matras, b.breedte - 0.03]} kleur={s.laken} ruw={0.95} position={[0, b.hoogte + b.matras / 2, 0]} />
      {lading && (
        <>
          <Doos maat={[1.3, 0.14, b.breedte - 0.08]} kleur={s.deken} ruw={0.95} position={[0.15, b.hoogte + b.matras + 0.07, 0]} />
          <mesh position={[-0.68, b.hoogte + b.matras + 0.09, 0]} castShadow>
            <sphereGeometry args={[0.095, 14, 10]} />
            <meshStandardMaterial color={s.haar} roughness={0.9} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Thanh: hoofd op het kussen, de pyjama tot aan de deken, de onderarmen op de deken. */
function Thanh({ s }: { s: BedStijl }) {
  const b = BED.brancard;
  const boven = b.hoogte + b.matras;
  const { kussen: k, hoofd: h, deken: d } = BED;
  const z = b.z;
  const dekenTop = boven + d.h;
  // Onderarmen: van de elleboog (onder de deken vandaan) naar de pols op de buik
  const armen: { elleboog: Vec3; pols: Vec3 }[] = [
    { elleboog: [-0.36, dekenTop + 0.02, z - 0.24], pols: [-0.08, dekenTop + 0.025, z - 0.1] },
    { elleboog: [-0.36, dekenTop + 0.02, z + 0.24], pols: [-0.1, dekenTop + 0.025, z + 0.06] },
  ];
  return (
    <group>
      {/* Kussen */}
      <Doos maat={[k.b, k.h, k.d]} kleur={s.laken} ruw={0.95} position={[k.x, boven + k.h / 2, z]} />
      {/* Hoofd: huid met grijs haar aan de kant van het kussen; geen gezicht (portret in het tekstvak) */}
      <mesh position={[h.x, boven + k.h + h.r * 0.55, z]} castShadow>
        <sphereGeometry args={[h.r, 18, 14]} />
        <meshStandardMaterial color={STAD.huid} roughness={0.8} />
      </mesh>
      <mesh position={[h.x - 0.03, boven + k.h + h.r * 0.5, z]} scale={[0.95, 0.9, 1.03]} castShadow>
        <sphereGeometry args={[h.r * 1.03, 18, 14]} />
        <meshStandardMaterial color={s.haar} roughness={0.95} />
      </mesh>
      {/* Hals en schouders in de pyjama, tot onder de deken */}
      <Doos maat={[0.14, 0.11, 0.42]} kleur={s.pyjamaWit} ruw={0.9} position={[d.x0 - 0.02, boven + 0.06, z]} />
      {[-0.12, -0.04, 0.04, 0.12].map((dz) => (
        <Doos key={dz} maat={[0.14, 0.002, 0.016]} kleur={s.pyjamaBlauw} ruw={0.9} position={[d.x0 - 0.02, boven + 0.116, z + dz]} schaduw={false} />
      ))}
      {/* Deken: een dikke doos over het lijf, iets lager over de benen, met een omgeslagen rand */}
      <Doos maat={[0.95, d.h, b.breedte - 0.02]} kleur={s.deken} ruw={0.95} position={[d.x0 + 0.475, boven + d.h / 2, z]} />
      <Doos maat={[d.x1 - d.x0 - 0.95, d.h * 0.75, b.breedte - 0.04]} kleur={s.deken} ruw={0.95} position={[(d.x0 + 0.95 + d.x1) / 2, boven + (d.h * 0.75) / 2, z]} />
      <Doos maat={[0.07, d.h + 0.012, b.breedte]} kleur={s.laken} ruw={0.95} position={[d.x0 + 0.03, boven + (d.h + 0.012) / 2, z]} />
      {/* Onderarmen en handen */}
      {armen.map((a, i) => (
        <group key={i}>
          <Mouw a={a.elleboog} b={a.pols} r={0.034} s={s} />
          <mesh position={[a.pols[0] + 0.05, a.pols[1] - 0.004, a.pols[2] + (i ? -0.012 : 0.012)]} scale={[1.45, 0.42, 0.95]} castShadow>
            <sphereGeometry args={[0.034, 12, 10]} />
            <meshStandardMaterial color={STAD.huid} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Nachtkastje({ s }: { s: BedStijl }) {
  const { nachtkastje: n, kom, boek } = BED;
  return (
    <group>
      <Doos maat={[n.b, n.h, n.d]} kleur={s.kastje} ruw={0.5} position={[n.x, n.h / 2, n.z]} />
      {/* Lade */}
      <Doos maat={[n.b - 0.06, 0.006, 0.004]} kleur={s.staal} ruw={0.5} position={[n.x, n.h - 0.14, n.z + n.d / 2 + 0.002]} schaduw={false} />
      {/* De kom met rijstpap */}
      <mesh position={[kom.x, n.h + kom.h / 2, kom.z]} castShadow>
        <cylinderGeometry args={[kom.r, kom.r * 0.6, kom.h, 18, 1, true]} />
        <meshStandardMaterial color={s.kom} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[kom.x, n.h + kom.h * 0.62, kom.z]}>
        <cylinderGeometry args={[kom.r * 0.86, kom.r * 0.86, 0.004, 18]} />
        <meshStandardMaterial color={s.pap} roughness={0.9} />
      </mesh>
      {/* Zijn Truyện Kiều: een oud boek met een rood omslag, de bladzijden gelig */}
      <group position={[boek.x, n.h + boek.h / 2, boek.z]} rotation-y={0.25}>
        <Doos maat={[boek.b, boek.h, boek.d]} kleur={s.boek} ruw={0.85} />
        <Doos maat={[boek.b - 0.008, boek.h * 0.8, boek.d - 0.01]} kleur={s.boekRand} ruw={0.95} position={[0.006, 0, 0]} schaduw={false} />
      </group>
    </group>
  );
}

function Infuus({ s }: { s: BedStijl }) {
  const i = BED.infuus;
  const zak: Vec3 = [i.x + 0.1, i.hoogte - 0.2, i.z];
  return (
    <group>
      <mesh position={[i.x, i.hoogte / 2, i.z]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, i.hoogte, 8]} />
        <meshStandardMaterial color={s.staal} roughness={0.4} />
      </mesh>
      <Doos maat={[0.18, 0.012, 0.012]} kleur={s.staal} ruw={0.4} position={[i.x + 0.08, i.hoogte - 0.02, i.z]} />
      <mesh position={[i.x, 0.02, i.z]}>
        <cylinderGeometry args={[0.16, 0.16, 0.02, 5]} />
        <meshStandardMaterial color={s.staal} roughness={0.5} />
      </mesh>
      {/* De zak: doorschijnend, vol */}
      <mesh position={zak} castShadow>
        <boxGeometry args={[0.09, 0.15, 0.03]} />
        <meshStandardMaterial color={s.infuus} roughness={0.2} transparent opacity={0.75} />
      </mesh>
      {/* Het slangetje naar de hand van Thanh */}
      <Buis a={[zak[0], zak[1] - 0.075, zak[2]]} b={[-0.06, BED.brancard.hoogte + BED.brancard.matras + BED.deken.h + 0.03, BED.brancard.z - 0.1]} r={0.003} kleur={s.infuus} />
    </group>
  );
}

/** De muur van de gang, de vloer en de tl-buis. `tlRef` = de buis zelf (kleur volgt het flikkeren). */
function Gang({ s, tlRef }: { s: BedStijl; tlRef: React.RefObject<THREE.MeshBasicMaterial | null> }) {
  const w = BED.wand.z;
  const tl = BED.tl;
  return (
    <group>
      <Doos maat={[10, 0.02, 6]} kleur={s.vloer} ruw={0.85} position={[0, -0.01, -0.5]} schaduw={false} />
      <Doos maat={[10, 3, 0.06]} kleur={s.beton} ruw={0.95} position={[0, 1.5, w]} schaduw={false} />
      <Doos maat={[10, 1.1, 0.01]} kleur={s.plint} ruw={0.7} position={[0, 0.55, w + 0.035]} schaduw={false} />
      <Doos maat={[10, 0.02, 0.012]} kleur={s.staal} ruw={0.6} position={[0, 1.1, w + 0.04]} schaduw={false} />
      {/* Tl-armatuur met de buis */}
      <Doos maat={[tl.lengte + 0.06, 0.05, 0.06]} kleur={s.staal} ruw={0.5} position={[tl.x, tl.y, w + 0.06]} schaduw={false} />
      <mesh position={[tl.x, tl.y - 0.03, w + 0.08]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.014, 0.014, tl.lengte, 10]} />
        <meshBasicMaterial ref={tlRef} color={s.tl} />
      </mesh>
    </group>
  );
}

/** In de gang: andere brancards, een mat op de vloer, een familie bij een gaspitje met een pannetje. */
function GangVol({ s, dampRef }: { s: BedStijl; dampRef: React.RefObject<THREE.InstancedMesh | null> }) {
  const g = BED.gaspit;
  return (
    <group>
      <Brancard x={-2.45} z={-0.62} s={s} lading />
      <Brancard x={2.45} z={-0.62} s={s} lading />
      {/* Een mat met iemand die slaapt */}
      <Doos maat={[1.6, 0.015, 0.6]} kleur={s.mat} ruw={0.95} position={[1.95, 0.008, 0.55]} schaduw={false} />
      <mesh position={[1.95, 0.08, 0.55]} rotation-z={Math.PI / 2} castShadow>
        <capsuleGeometry args={[0.11, 0.9, 4, 10]} />
        <meshStandardMaterial color={s.figuur} roughness={0.9} />
      </mesh>
      {/* Familie op hun hurken bij het gaspitje */}
      {[
        [g.x - 0.32, g.z + 0.05],
        [g.x + 0.3, g.z - 0.05],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={0.32} castShadow>
            <capsuleGeometry args={[0.13, 0.22, 4, 10]} />
            <meshStandardMaterial color={s.figuur} roughness={0.9} />
          </mesh>
          <mesh position-y={0.64} castShadow>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshStandardMaterial color={s.figuur} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <Doos maat={[0.22, 0.08, 0.22]} kleur={s.pan} ruw={0.5} position={[g.x, 0.04, g.z]} />
      <mesh position={[g.x, 0.1, g.z]}>
        <coneGeometry args={[0.05, 0.04, 10, 1, true]} />
        <meshBasicMaterial color={s.vlam} />
      </mesh>
      <mesh position={[g.x, 0.17, g.z]} castShadow>
        <cylinderGeometry args={[0.11, 0.09, 0.12, 16]} />
        <meshStandardMaterial color={s.pan} roughness={0.4} />
      </mesh>
      <instancedMesh ref={dampRef} args={[undefined, undefined, DAMP]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color={s.damp} transparent opacity={0.25} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}

/** Het raam aan het einde van de gang: donker glas, regenstrepen, een straatlantaarn erachter. */
function Raam({ s, regenRef }: { s: BedStijl; regenRef: React.RefObject<THREE.InstancedMesh | null> }) {
  const r = BED.raam;
  const w = BED.wand.z;
  const lijst = 0.05;
  return (
    <group>
      <Doos maat={[r.b, r.h, 0.01]} kleur={s.glas} ruw={0.15} position={[r.x, r.y, w + 0.04]} schaduw={false} />
      {[
        [r.x, r.y + r.h / 2, r.b + lijst, lijst],
        [r.x, r.y - r.h / 2, r.b + lijst, lijst],
        [r.x, r.y, lijst * 0.6, r.h],
      ].map(([x, y, b, h], i) => (
        <Doos key={`h${i}`} maat={[b, h, 0.05]} kleur={s.staal} ruw={0.5} position={[x, y, w + 0.06]} schaduw={false} />
      ))}
      {[-1, 1].map((k) => (
        <Doos key={`v${k}`} maat={[lijst, r.h + lijst, 0.05]} kleur={s.staal} ruw={0.5} position={[r.x + (k * r.b) / 2, r.y, w + 0.06]} schaduw={false} />
      ))}
      <Doos maat={[r.b + 0.12, 0.04, 0.16]} kleur={s.beton} ruw={0.9} position={[r.x, r.y - r.h / 2 - 0.04, w + 0.08]} />
      {/* De lantaarn buiten: een gloed achter het glas */}
      <mesh position={[r.x + 0.3, r.y + 0.15, w + 0.03]}>
        <circleGeometry args={[0.045, 16]} />
        <meshBasicMaterial color={s.lantaarn} />
      </mesh>
      <mesh position={[r.x + 0.3, r.y + 0.15, w + 0.032]}>
        <circleGeometry args={[0.16, 20]} />
        <meshBasicMaterial color={s.lantaarn} transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <instancedMesh ref={regenRef} args={[undefined, undefined, STREPEN]} frustumCulled={false}>
        <boxGeometry args={[0.004, 0.09, 0.002]} />
        <meshBasicMaterial color={s.regen} transparent opacity={0.55} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}

export function BedInhoud({ plek }: { plek: BedPlek }) {
  const s = useMemo(() => bedStijl(), []);
  const schaduw = useKwaliteit() === 'hoog';
  const tlRef = useRef<THREE.MeshBasicMaterial>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const regen = useRef<THREE.InstancedMesh>(null);
  const damp = useRef<THREE.InstancedMesh>(null);
  const t0 = useRef<number | null>(null);
  const hoest = useRef({ vak: -1, op: null as number | null });
  const obj = useMemo(() => new THREE.Object3D(), []);
  const tlKleur = useMemo(() => new THREE.Color(s.tl), [s]);
  const tlUit = useMemo(() => new THREE.Color(s.beton), [s]);
  // Regenstrepen: vaste plekken en snelheden (seedbaar, geen Math.random)
  const strepen = useMemo(() => {
    const rng = createRng(tempelSpel.zaad ^ 0x5eed);
    return Array.from({ length: STREPEN }, () => ({ x: rng.range(-0.6, 0.6), fase: rng.next(), v: rng.range(0.25, 0.55) }));
  }, []);

  useEffect(() => startZiekenhuisGeluid(plek), [plek]);

  useFrame(({ clock }) => {
    t0.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - t0.current;
    const zaad = tempelSpel.zaad;
    const n = tlNiveau(t, zaad);
    if (spot.current) spot.current.intensity = 4 * (0.25 + 0.75 * n);
    if (tlRef.current) tlRef.current.color.copy(tlUit).lerp(tlKleur, n);
    // Iemand verderop hoest af en toe
    const vak = Math.floor(t / HOEST_VAK);
    const h = hoest.current;
    if (vak !== h.vak) {
      h.vak = vak;
      h.op = hoestIn(vak, zaad, HOEST_VAK);
    }
    if (h.op !== null && t - vak * HOEST_VAK >= h.op) {
      h.op = null;
      speelHoest();
    }
    const rm = regen.current;
    if (rm) {
      const r = BED.raam;
      strepen.forEach((st, i) => {
        const f = (st.fase + t * st.v) % 1;
        obj.position.set(r.x + st.x, r.y + r.h / 2 - 0.06 - f * (r.h - 0.12), BED.wand.z + 0.05);
        obj.scale.set(1, 0.6 + 0.6 * f, 1);
        obj.updateMatrix();
        rm.setMatrixAt(i, obj.matrix);
      });
      rm.instanceMatrix.needsUpdate = true;
    }
    const dm = damp.current;
    if (dm) {
      const g = BED.gaspit;
      for (let i = 0; i < DAMP; i++) {
        const f = (t * 0.18 + i / DAMP) % 1;
        obj.position.set(g.x + Math.sin(t * 0.8 + i) * 0.04 * f, 0.25 + f * 0.6, g.z + Math.cos(t * 0.6 + i * 1.7) * 0.03 * f);
        obj.scale.setScalar(Math.max(1e-4, (0.02 + 0.06 * f) * Math.sin(Math.PI * f)));
        obj.updateMatrix();
        dm.setMatrixAt(i, obj.matrix);
      }
      dm.instanceMatrix.needsUpdate = true;
    }
  });

  const b = BED.brancard;
  const boven = b.hoogte + b.matras;
  return (
    <>
      <hemisphereLight args={[s.tl, s.achtergrond, 0.9]} />
      {/* Het licht van de tl-buis, van boven op het bed */}
      <spotLight
        ref={spot}
        position={[-0.5, 2.35, -0.6]}
        color={s.tl}
        intensity={4}
        angle={0.95}
        penumbra={0.9}
        decay={1.3}
        distance={6}
        castShadow={schaduw}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />
      <Gang s={s} tlRef={tlRef} />
      {plek === 'raam' ? <Raam s={s} regenRef={regen} /> : <GangVol s={s} dampRef={damp} />}
      <Brancard x={b.x} z={b.z} s={s} />
      <Thanh s={s} />
      <Nachtkastje s={s} />
      <Infuus s={s} />
      {/* Đức zit op een krukje naast het bed: zijn handen op de rand van het matras */}
      {(
        [
          [[0.02, boven + BED.deken.h + 0.012, b.z + b.breedte / 2 - 0.04], [-0.2, boven - 0.2, 0.75]],
          [[0.3, boven + BED.deken.h * 0.75 + 0.012, b.z + b.breedte / 2 - 0.03], [0.5, boven - 0.2, 0.75]],
        ] as [Vec3, Vec3][]
      ).map(([hand, schouder], i) => (
        <group key={i}>
          <mesh position={hand} scale={[0.95, 0.45, 1.4]} castShadow>
            <sphereGeometry args={[0.035, 12, 10]} />
            <meshStandardMaterial color={STAD.huid} roughness={0.75} />
          </mesh>
          <Buis a={[hand[0], hand[1] - 0.01, hand[2] + 0.05]} b={schouder} r={0.036} r2={0.044} kleur={STAD.windbreaker} />
        </group>
      ))}
    </>
  );
}
