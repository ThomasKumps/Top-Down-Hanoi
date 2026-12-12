import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAD } from '../core/palette';
import { useKwaliteit } from '../core/quality';
import { createRng } from '../core/rng';
import { speelBedKlank, speelHoest, startZiekenhuisGeluid } from './klanken';
import type { Bedtekens, Houding, Ligplek } from './bedtekens';
import { bedDuur, bedKlankenTussen, naBedHandeling, type BedSpel } from './bedhandelingen';
import { BED, bedStijl, hoestIn, LIG, RAND_Z, tlNiveau, type BedPlek, type BedStijl } from './sets';
import { bedSpel, bedTekensNu, stapBed, tempelSpel } from './tafel';
import { useGameValue } from '../ui/useGameValue';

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

/** Een ziekenhuisbed: hoger frame met hoofd- en voeteneinde, dikker matras. */
function Ziekenbed({ x, z, s }: { x: number; z: number; s: BedStijl }) {
  const b = LIG.bed;
  const matras = 0.12;
  const frame = b.boven - matras;
  return (
    <group position={[x, 0, z]}>
      <Doos maat={[b.lengte, 0.05, b.breedte]} kleur={s.staal} ruw={0.45} position={[0, frame - 0.025, 0]} />
      {[-1, 1].flatMap((kx) =>
        [-1, 1].map((kz) => (
          <mesh key={`${kx}${kz}`} position={[kx * (b.lengte / 2 - 0.03), frame / 2, kz * (b.breedte / 2 - 0.03)]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, frame, 8]} />
            <meshStandardMaterial color={s.staal} roughness={0.4} />
          </mesh>
        )),
      )}
      {/* Hoofd- en voeteneinde: een stalen boog met spijlen */}
      {[
        [-1, 0.42],
        [1, 0.22],
      ].map(([kx, h]) => (
        <group key={kx} position={[(kx * b.lengte) / 2, frame, 0]}>
          <Doos maat={[0.03, 0.03, b.breedte]} kleur={s.staal} ruw={0.4} position={[0, h, 0]} />
          {[-0.3, -0.1, 0.1, 0.3].map((dz) => (
            <Doos key={dz} maat={[0.015, h, 0.015]} kleur={s.staal} ruw={0.4} position={[0, h / 2, dz * b.breedte * 1.1]} />
          ))}
        </group>
      ))}
      <Doos maat={[b.lengte - 0.06, matras, b.breedte - 0.02]} kleur={s.laken} ruw={0.95} position={[0, frame + matras / 2, 0]} />
    </group>
  );
}

/** Een mat op de vloer met een dun matrasje; ernaast een kartonnen doos als nachtkastje. */
function Mat({ x, z, s }: { x: number; z: number; s: BedStijl }) {
  const b = LIG.mat;
  return (
    <group position={[x, 0, z]}>
      <Doos maat={[b.lengte + 0.1, 0.012, b.breedte + 0.12]} kleur={s.mat} ruw={0.95} position={[0, 0.006, 0]} schaduw={false} />
      <Doos maat={[b.lengte - 0.1, b.boven - 0.012, b.breedte - 0.04]} kleur={s.laken} ruw={0.95} position={[0, 0.012 + (b.boven - 0.012) / 2, 0]} />
    </group>
  );
}

/**
 * Hoe Thanh erbij ligt per houding (13.1), in coördinaten t.o.v. het midden van het matras
 * (x langs het bed, hoofd links; y boven het matras; z naar Đức toe). Voorstel, met de hand gezet.
 */
type Pose = {
  kussen: { p: Vec3; maat: Vec3; rz: number };
  hoofd: Vec3;
  /** Richting van de achterkant van het hoofd (daar zit het haar). */
  haar: Vec3;
  romp: { p: Vec3; maat: Vec3; rz: number };
  /** Deken: van x0 tot het voeteneinde; `opgevouwen` = alleen een prop aan het voeteneinde. */
  deken: { x0: number; h: number; opgevouwen: boolean };
  armen: { elleboog: Vec3; pols: Vec3 }[];
  /** Benen over de rand (alleen `rand`): dij en scheen per been. */
  benen: { dij: Vec3; scheen: Vec3 }[];
  /** Het boek in zijn handen of op het bed; null = op het nachtkastje. */
  boek: { p: Vec3; rz: number; rx: number; open: boolean } | null;
};

function poseVan(h: Houding, breed: number): Pose {
  const dh = BED.deken.h;
  const rand = breed / 2;
  const plat: Pose = {
    kussen: { p: [-0.74, 0.045, 0], maat: [0.32, 0.09, 0.44], rz: 0 },
    hoofd: [-0.72, 0.09 + 0.052, 0],
    haar: [-1, -0.35, 0],
    romp: { p: [-0.55, 0.06, 0], maat: [0.14, 0.11, 0.42], rz: 0 },
    deken: { x0: -0.52, h: dh, opgevouwen: false },
    armen: [
      { elleboog: [-0.4, dh + 0.02, -0.24], pols: [0.0, dh + 0.018, -0.27] },
      { elleboog: [-0.4, dh + 0.02, 0.24], pols: [0.0, dh + 0.018, 0.27] },
    ],
    benen: [],
    boek: null,
  };
  if (h === 'plat') return plat;
  if (h === 'opzij')
    return {
      ...plat,
      hoofd: [-0.72, 0.09 + 0.05, -0.03],
      haar: [-0.55, -0.25, 0.8],
      armen: [
        { elleboog: [-0.36, dh + 0.02, -0.24], pols: [-0.08, dh + 0.025, -0.1] },
        { elleboog: [-0.36, dh + 0.02, 0.24], pols: [-0.1, dh + 0.025, 0.06] },
      ],
    };
  if (h === 'half')
    return {
      kussen: { p: [-0.8, 0.16, 0], maat: [0.34, 0.1, 0.44], rz: -0.62 },
      hoofd: [-0.69, 0.33, 0],
      haar: [-1, 0.1, 0],
      romp: { p: [-0.49, 0.17, 0], maat: [0.4, 0.13, 0.42], rz: -0.55 },
      deken: { x0: -0.36, h: dh, opgevouwen: false },
      armen: [
        { elleboog: [-0.42, dh + 0.06, -0.24], pols: [-0.12, dh + 0.025, -0.12] },
        { elleboog: [-0.4, dh + 0.06, 0.24], pols: [0.04, dh + 0.03, 0.13] },
      ],
      benen: [],
      boek: { p: [0.14, dh + 0.016, 0.12], rz: 0, rx: 0, open: false },
    };
  if (h === 'zit')
    return {
      kussen: { p: [-0.86, 0.2, 0], maat: [0.1, 0.34, 0.44], rz: 0.25 },
      hoofd: [-0.62, 0.56, 0],
      haar: [-1, 0.35, 0],
      romp: { p: [-0.62, 0.25, 0], maat: [0.2, 0.44, 0.38], rz: 0.08 },
      deken: { x0: -0.5, h: dh, opgevouwen: false },
      armen: [
        { elleboog: [-0.62, 0.22, -0.22], pols: [-0.42, dh + 0.1, -0.08] },
        { elleboog: [-0.62, 0.22, 0.22], pols: [-0.42, dh + 0.1, 0.08] },
      ],
      benen: [],
      boek: { p: [-0.36, dh + 0.12, 0], rz: 1.1, rx: 0, open: false },
    };
  // rand: zit op de rand aan de kant van Đức, de benen over de rand, het boek open op de knieën
  const zr = rand - 0.12;
  return {
    kussen: { p: [-0.74, 0.045, -0.05], maat: [0.32, 0.09, 0.44], rz: 0 },
    hoofd: [-0.35, 0.56, zr - 0.02],
    haar: [0, 0.35, -1],
    romp: { p: [-0.35, 0.25, zr], maat: [0.38, 0.44, 0.2], rz: 0 },
    deken: { x0: 0.5, h: 0.16, opgevouwen: true },
    armen: [
      { elleboog: [-0.56, 0.24, zr + 0.04], pols: [-0.45, 0.13, rand + 0.1] },
      { elleboog: [-0.14, 0.24, zr + 0.04], pols: [-0.25, 0.13, rand + 0.1] },
    ],
    benen: [
      { dij: [-0.42, 0.06, rand + 0.04], scheen: [-0.42, -0.2, rand + 0.2] },
      { dij: [-0.28, 0.06, rand + 0.04], scheen: [-0.28, -0.2, rand + 0.2] },
    ],
    boek: { p: [-0.35, 0.135, rand + 0.08], rz: 0, rx: 0.25, open: true },
  };
}

/** Het boek: dicht (een doos) of open (twee bladzijden en een rug). */
function Boek({ s, open }: { s: BedStijl; open: boolean }) {
  const b = BED.boek;
  if (!open)
    return (
      <group>
        <Doos maat={[b.b, b.h, b.d]} kleur={s.boek} ruw={0.85} />
        <Doos maat={[b.b - 0.008, b.h * 0.8, b.d - 0.01]} kleur={s.boekRand} ruw={0.95} position={[0.006, 0, 0]} schaduw={false} />
      </group>
    );
  return (
    <group>
      {[-1, 1].map((k) => (
        <group key={k} position={[(k * b.b) / 2, 0, 0]} rotation-z={-k * 0.12}>
          <Doos maat={[b.b, 0.006, b.d]} kleur={s.boek} ruw={0.85} />
          <Doos maat={[b.b - 0.01, 0.012, b.d - 0.012]} kleur={s.boekRand} ruw={0.95} position={[0, 0.008, 0]} schaduw={false} />
        </group>
      ))}
    </group>
  );
}

/** Een hand van Thanh: een platte bol aan het einde van de mouw. */
function Hand({ a }: { a: { elleboog: Vec3; pols: Vec3 } }) {
  const d = new THREE.Vector3(...a.pols).sub(new THREE.Vector3(...a.elleboog)).normalize();
  return (
    <mesh position={[a.pols[0] + d.x * 0.04, a.pols[1] + d.y * 0.04, a.pols[2] + d.z * 0.04]} rotation-y={Math.atan2(d.x, d.z)} scale={[0.95, 0.42, 1.45]} castShadow>
      <sphereGeometry args={[0.034, 12, 10]} />
      <meshStandardMaterial color={STAD.huid} roughness={0.8} />
    </mesh>
  );
}

/** Thanh in zijn houding, met kussen en deken; een buurman aan het voeteneinde als het bed gedeeld is. */
function Thanh({ s, t, lig, boekHand }: { s: BedStijl; t: Bedtekens; lig: (typeof LIG)[Ligplek]; boekHand: { p: Vec3; open: boolean } | null }) {
  const p = useMemo(() => poseVan(t.houding, lig.breedte), [t.houding, lig.breedte]);
  // Leest hij, dan houden zijn handen het boek aan weerszijden; heeft hij het net dichtgedaan, dan ligt één hand erop
  const armen = useMemo(() => {
    if (!boekHand) return p.armen;
    const [bx, by, bz] = boekHand.p;
    if (boekHand.open)
      return p.armen.map((a, i) => ({ elleboog: a.elleboog, pols: [bx - 0.06, by + 0.01, bz + (i ? 0.13 : -0.13)] as Vec3 }));
    return p.armen.map((a, i) => (i === 1 ? { elleboog: a.elleboog, pols: [bx - 0.07, by + 0.02, bz + 0.02] as Vec3 } : a));
  }, [p, boekHand]);
  const L = lig.lengte;
  const B = lig.breedte;
  const x1 = L / 2 - 0.04;
  const d = p.deken;
  return (
    <group>
      <Doos maat={p.kussen.maat} kleur={s.laken} ruw={0.95} position={p.kussen.p} rotation-z={p.kussen.rz} />
      <mesh position={p.hoofd} castShadow>
        <sphereGeometry args={[BED.hoofd.r, 18, 14]} />
        <meshStandardMaterial color={STAD.huid} roughness={0.8} />
      </mesh>
      <mesh position={[p.hoofd[0] + p.haar[0] * 0.022, p.hoofd[1] + p.haar[1] * 0.022, p.hoofd[2] + p.haar[2] * 0.022]} castShadow>
        <sphereGeometry args={[BED.hoofd.r * 1.01, 18, 14]} />
        <meshStandardMaterial color={s.haar} roughness={0.95} />
      </mesh>
      {/* Romp in de pyjama, met strepen in de lengte */}
      <group position={p.romp.p} rotation-z={p.romp.rz}>
        <Doos maat={p.romp.maat} kleur={s.pyjamaWit} ruw={0.9} />
        {[-0.3, -0.1, 0.1, 0.3].map((f) =>
          p.romp.maat[2] > p.romp.maat[0] ? (
            <Doos key={f} maat={[p.romp.maat[0] + 0.002, p.romp.maat[1] + 0.002, 0.016]} kleur={s.pyjamaBlauw} ruw={0.9} position={[0, 0, f * p.romp.maat[2]]} schaduw={false} />
          ) : (
            <Doos key={f} maat={[0.016, p.romp.maat[1] + 0.002, p.romp.maat[2] + 0.002]} kleur={s.pyjamaBlauw} ruw={0.9} position={[f * p.romp.maat[0], 0, 0]} schaduw={false} />
          ),
        )}
      </group>
      {/* Deken over het lijf, of opgevouwen aan het voeteneinde */}
      {d.opgevouwen ? (
        <Doos maat={[x1 - d.x0, d.h, B - 0.1]} kleur={s.deken} ruw={0.95} position={[(d.x0 + x1) / 2, d.h / 2, -0.04]} />
      ) : (
        <>
          <Doos maat={[x1 - d.x0, d.h, B - 0.02]} kleur={s.deken} ruw={0.95} position={[(d.x0 + x1) / 2, d.h / 2, 0]} />
          <Doos maat={[0.07, d.h + 0.012, B]} kleur={s.laken} ruw={0.95} position={[d.x0 + 0.03, (d.h + 0.012) / 2, 0]} />
        </>
      )}
      {t.buurman && (
        <>
          {/* Twee per bed (Locaties): de buurman ligt andersom, zijn hoofd aan het voeteneinde */}
          <Doos maat={[0.28, 0.08, 0.4]} kleur={s.laken} ruw={0.95} position={[x1 - 0.16, d.h + 0.03, -0.1]} />
          <mesh position={[x1 - 0.18, d.h + 0.12, -0.1]} castShadow>
            <sphereGeometry args={[0.09, 14, 10]} />
            <meshStandardMaterial color={s.haar} roughness={0.9} />
          </mesh>
          <Doos maat={[0.55, 0.06, B * 0.55]} kleur={s.deken} ruw={0.95} position={[x1 - 0.6, d.h + 0.03, -0.12]} />
        </>
      )}
      {p.benen.map((b, i) => (
        <group key={i}>
          <Mouw a={[b.dij[0], b.dij[1], b.dij[2] - 0.22]} b={b.dij} r={0.05} s={s} />
          <Mouw a={b.dij} b={b.scheen} r={0.042} s={s} />
        </group>
      ))}
      {armen.map((a, i) => (
        <group key={i}>
          <Mouw a={a.elleboog} b={a.pols} r={0.034} s={s} />
          <Hand a={a} />
        </group>
      ))}
    </group>
  );
}

/** Nachtkastje (of bij de mat een kartonnen doos) met de kom en, als Thanh het niet heeft, het boek. */
function Nachtkastje({ s, t }: { s: BedStijl; t: Bedtekens }) {
  const { nachtkastje: n0, kom } = BED;
  const doos = t.ligplek === 'mat';
  const n = doos ? { ...n0, h: 0.3, b: 0.38, d: 0.32, x: -1.22 } : n0;
  const dx = n.x - n0.x;
  const op = n.h;
  const vulling = t.kom === 'leeg' ? null : t.kom === 'laagje' ? 0.3 : 0.62;
  return (
    <group>
      <Doos maat={[n.b, n.h, n.d]} kleur={doos ? s.karton : s.kastje} ruw={doos ? 0.95 : 0.5} position={[n.x, n.h / 2, n.z]} />
      {!doos && <Doos maat={[n.b - 0.06, 0.006, 0.004]} kleur={s.staal} ruw={0.5} position={[n.x, n.h - 0.14, n.z + n.d / 2 + 0.002]} schaduw={false} />}
      <group position={[kom.x + dx, op, kom.z]}>
        <mesh position-y={kom.h / 2} castShadow>
          <cylinderGeometry args={[kom.r, kom.r * 0.6, kom.h, 18, 1, true]} />
          <meshStandardMaterial color={s.kom} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position-y={0.002}>
          <cylinderGeometry args={[kom.r * 0.6, kom.r * 0.6, 0.004, 18]} />
          <meshStandardMaterial color={s.kom} roughness={0.35} />
        </mesh>
        {vulling !== null && t.kom !== 'fruit' && (
          <mesh position-y={kom.h * vulling}>
            <cylinderGeometry args={[kom.r * (0.6 + 0.36 * vulling), kom.r * (0.6 + 0.36 * vulling), 0.004, 18]} />
            <meshStandardMaterial color={s.pap} roughness={0.9} />
          </mesh>
        )}
        {t.kom === 'ei' && (
          <group position={[0.01, kom.h * 0.66, 0]}>
            <mesh scale={[1, 0.55, 0.8]}>
              <sphereGeometry args={[0.024, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={s.eiwit} roughness={0.6} />
            </mesh>
            <mesh position-y={0.012} scale={[1, 0.5, 1]}>
              <sphereGeometry args={[0.011, 10, 8]} />
              <meshStandardMaterial color={s.dooier} roughness={0.6} />
            </mesh>
          </group>
        )}
        {t.kom === 'fruit' &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[Math.cos(i * 1.05) * 0.03, kom.h * 0.55 + (i % 2) * 0.012, Math.sin(i * 1.05) * 0.03]} rotation-y={i * 1.05} scale={[1, 0.7, 0.55]}>
              <sphereGeometry args={[0.018, 10, 8]} />
              <meshStandardMaterial color={s.fruit} roughness={0.7} />
            </mesh>
          ))}
      </group>
    </group>
  );
}

/** Het infuus: een paal met een zak die zo vol is als `vol` (0–1); het slangetje naar de hand van Thanh. */
function Infuus({ s, vol, naar }: { s: BedStijl; vol: number; naar: Vec3 }) {
  const i = BED.infuus;
  const zak: Vec3 = [i.x + 0.1, i.hoogte - 0.2, i.z];
  const h = 0.15;
  const v = Math.max(0.04, vol);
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
      {/* De zak: doorschijnend; de vloeistof erin zakt met Th */}
      <mesh position={zak}>
        <boxGeometry args={[0.09, h, vol > 0.1 ? 0.03 : 0.012]} />
        <meshStandardMaterial color={s.infuus} roughness={0.2} transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh position={[zak[0], zak[1] - h / 2 + (h * v) / 2, zak[2]]} castShadow>
        <boxGeometry args={[0.08, h * v, vol > 0.1 ? 0.026 : 0.008]} />
        <meshStandardMaterial color={s.infuus} roughness={0.2} transparent opacity={0.85} />
      </mesh>
      <Buis a={[zak[0], zak[1] - h / 2, zak[2]]} b={naar} r={0.003} kleur={s.infuus} />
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

/** Waar het boek is en hoe het ligt, in wereldcoördinaten. */
type BoekStand = { p: Vec3; rz: number; rx: number; ry: number; open: boolean; zichtbaar: boolean };

/** Waar Thanh leest: bij de houdingen zonder boek in de pose op zijn borst of schoot (voorstel). */
function leesplek(h: Houding, pose: Pose): { p: Vec3; rz: number; rx: number } {
  const dh = BED.deken.h;
  if (pose.boek && (h === 'zit' || h === 'rand')) return { p: pose.boek.p, rz: pose.boek.rz, rx: pose.boek.rx };
  return { p: h === 'half' ? [-0.12, dh + 0.04, 0] : [-0.3, dh + 0.05, 0], rz: 0, rx: 0 };
}

/** Waar Đức het boek (of de envelop) aanreikt, en waar hij voorleest (vanaf juni). */
function ducPlekken(boven: number) {
  return {
    aanreik: { p: [0.25, boven + 0.28, RAND_Z + 0.32] as Vec3, rz: 0, rx: 0.5, ry: 0, open: false, zichtbaar: true },
    leest: { p: [0.12, boven + 0.3, RAND_Z + 0.28] as Vec3, rz: 0, rx: 0.9, ry: 0, open: true, zichtbaar: true },
  };
}

function boekStand(spel: BedSpel, h: Houding, pose: Pose, lig: Ligplek, boven: number, zc: number): BoekStand {
  const w = (l: Vec3): Vec3 => [l[0], l[1] + boven, l[2] + zc];
  const mat = lig === 'mat';
  const kastje: BoekStand = { p: [BED.boek.x + (mat ? 0.05 : 0), (mat ? 0.3 : BED.nachtkastje.h) + BED.boek.h / 2, BED.boek.z], rz: 0, rx: 0, ry: 0.25, open: false, zichtbaar: true };
  const duc = ducPlekken(boven);
  const lees = leesplek(h, pose);
  switch (spel.boek) {
    case 'tas':
      return { ...duc.aanreik, zichtbaar: false };
    case 'kastje':
      return kastje;
    case 'bij':
      return pose.boek ? { p: w(pose.boek.p), rz: pose.boek.rz, rx: pose.boek.rx, ry: 0, open: pose.boek.open, zichtbaar: true } : kastje;
    case 'open':
      return spel.lezer === 'duc' ? duc.leest : { p: w(lees.p), rz: lees.rz, rx: lees.rx, ry: 0, open: true, zichtbaar: true };
    case 'dicht':
      return spel.lezer === 'duc'
        ? { p: w([0.02, BED.deken.h + 0.016, 0.13]), rz: 0, rx: 0, ry: 0.2, open: false, zichtbaar: true }
        : { p: w(lees.p), rz: lees.rz, rx: lees.rx, ry: 0, open: false, zichtbaar: true };
  }
}

/** Waar Thanhs handen het boek vasthouden (lokaal t.o.v. het bed), of null. */
function boekHandVan(spel: BedSpel, h: Houding, pose: Pose): { p: Vec3; open: boolean } | null {
  if (spel.lezer !== 'thanh' || (spel.boek !== 'open' && spel.boek !== 'dicht')) return null;
  return { p: leesplek(h, pose).p, open: spel.boek === 'open' };
}

/** Hoe ver de arts buiten beeld staat (m naar rechts) als hij er niet is. */
const ARTS_WEG = 1.4;

/**
 * De arts (13.2): alleen witte mouwen en handen, een klembord; hij kijkt Đức niet aan. De tussenpersoon
 * (15.1) staat op dezelfde plek: een gekreukt hemd, geen klembord.
 */
function Arts({ s, boven, refje, middleman }: { s: BedStijl; boven: number; refje: React.RefObject<THREE.Group | null>; middleman: boolean }) {
  const a = artsHanden(boven);
  const mouw = middleman ? s.hemd : s.jas;
  return (
    <group ref={refje} visible={false}>
      <Buis a={[1.3, boven + 0.72, -0.9]} b={a.bord} r={0.045} r2={0.05} kleur={mouw} />
      <Buis a={[1.5, boven + 0.66, -0.45]} b={a.vrij} r={0.045} r2={0.05} kleur={mouw} />
      {[a.bord, a.vrij].map((p, i) => (
        <mesh key={i} position={[p[0] - 0.04, p[1], p[2]]} scale={[1.4, 0.5, 0.95]} castShadow>
          <sphereGeometry args={[0.035, 12, 10]} />
          <meshStandardMaterial color={STAD.huid} roughness={0.75} />
        </mesh>
      ))}
      <group visible={!middleman} position={[a.bord[0] - 0.12, a.bord[1] + 0.01, a.bord[2] + 0.02]} rotation-y={0.35} rotation-z={0.25}>
        <Doos maat={[0.22, 0.012, 0.3]} kleur={s.kastje} ruw={0.5} />
        <Doos maat={[0.19, 0.004, 0.26]} kleur={s.laken} ruw={0.95} position={[0, 0.008, 0.01]} schaduw={false} />
      </group>
    </group>
  );
}

function artsHanden(boven: number): { bord: Vec3; vrij: Vec3 } {
  return { bord: [0.62, boven + 0.27, -0.52], vrij: [0.74, boven + 0.24, -0.2] };
}

const glad = (f: number) => f * f * (3 - 2 * f);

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

  // De tekens volgen Th, ook terwijl het bed in beeld is (testpaneel): opnieuw tekenen als ze veranderen
  const sleutel = useGameValue(() => {
    const b = bedTekensNu();
    return `${b.stand}|${b.ligplek}|${b.achter}|${b.buurman}`;
  });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(() => bedTekensNu(), [sleutel, plek]);
  // Wat er aan het bed is na de lopende handeling (voor de handen van Thanh)
  const doelSleutel = useGameValue(() => {
    const d = bedSpel.nu ? naBedHandeling(bedSpel.spel, bedSpel.nu) : bedSpel.spel;
    return `${d.boek}|${d.lezer}`;
  });
  const lig = LIG[t.ligplek];
  const boven = lig.boven;
  const zc = RAND_Z - lig.breedte / 2;
  const pose = useMemo(() => poseVan(t.houding, lig.breedte), [t.houding, lig.breedte]);
  const t_ = t;
  const boekHand = useMemo(() => {
    const [boek, lezer] = doelSleutel.split('|') as [BedSpel['boek'], BedSpel['lezer']];
    return boekHandVan({ boek, lezer, arts: false, envelop: 'geen' }, t.houding, pose);
  }, [doelSleutel, t.houding, pose]);
  const boekRef = useRef<THREE.Group>(null);
  const boekDicht = useRef<THREE.Group>(null);
  const boekOpen = useRef<THREE.Group>(null);
  const artsRef = useRef<THREE.Group>(null);
  // Wie er aan het bed komt: de arts of de tussenpersoon (15.1)
  const middleman = useGameValue(() => (bedSpel.nu?.soort === 'arts' && !bedSpel.nu.weg ? bedSpel.nu.wie : bedSpel.spel.wie) === 'middleman');
  const envelopRef = useRef<THREE.Mesh>(null);

  useEffect(() => startZiekenhuisGeluid(t.achter), [t.achter]);

  useFrame(({ clock }, dt) => {
    t0.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - t0.current;
    const zaad = tempelSpel.zaad;
    // Handelingen aan het bed: het boek, de arts, de envelop
    const stap = stapBed(Math.min(dt, 0.1));
    if (stap) for (const k of bedKlankenTussen(stap.h, stap.t0, stap.t1)) speelBedKlank(k);
    const nu = bedSpel.nu;
    const f = nu ? glad(Math.min(1, bedSpel.t / Math.max(1e-6, bedDuur(nu)))) : 1;
    const spel = bedSpel.spel;
    const bg = boekRef.current;
    if (bg) {
      let van = boekStand(spel, t_.houding, pose, t_.ligplek, boven, zc);
      let naar = van;
      let g = 1;
      if (nu?.soort === 'boek') {
        naar = boekStand(naBedHandeling(spel, nu), t_.houding, pose, t_.ligplek, boven, zc);
        if (!van.zichtbaar && naar.zichtbaar) van = ducPlekken(boven).aanreik;
        g = f;
      }
      const boog = Math.hypot(naar.p[0] - van.p[0], naar.p[2] - van.p[2]) > 0.05 ? Math.sin(Math.PI * g) * 0.12 : 0;
      bg.position.set(van.p[0] + (naar.p[0] - van.p[0]) * g, van.p[1] + (naar.p[1] - van.p[1]) * g + boog, van.p[2] + (naar.p[2] - van.p[2]) * g);
      bg.rotation.set(van.rx + (naar.rx - van.rx) * g, van.ry + (naar.ry - van.ry) * g, van.rz + (naar.rz - van.rz) * g);
      bg.visible = naar.zichtbaar || (g < 1 && van.zichtbaar);
      const open = g < 0.5 ? van.open : naar.open;
      if (boekOpen.current) boekOpen.current.visible = open;
      if (boekDicht.current) boekDicht.current.visible = !open;
    }
    // De arts schuift van rechts in beeld, en weer weg
    let off = spel.arts ? 0 : ARTS_WEG;
    if (nu?.soort === 'arts') off = nu.weg ? ARTS_WEG * f : ARTS_WEG * (1 - f);
    const ag = artsRef.current;
    if (ag) {
      ag.position.x = off;
      ag.visible = off < ARTS_WEG - 0.01;
    }
    const em = envelopRef.current;
    if (em) {
      const a = artsHanden(boven).vrij;
      const hand: Vec3 = [a[0] - 0.05 + off, a[1] + 0.02, a[2]];
      if (nu?.soort === 'bed-envelop') {
        const v: Vec3 = [0.3, boven + BED.deken.h + 0.03, RAND_Z - 0.03];
        em.position.set(v[0] + (hand[0] - v[0]) * f, v[1] + (hand[1] - v[1]) * f + Math.sin(Math.PI * f) * 0.05, v[2] + (hand[2] - v[2]) * f);
        em.visible = true;
      } else {
        em.visible = spel.envelop === 'arts' && off < ARTS_WEG - 0.01;
        em.position.set(...hand);
      }
    }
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

  const pols = pose.armen[0].pols;
  const randig = t.houding === 'rand';
  // Leest Đức voor (vanaf juni), dan houden zijn handen het boek
  const ducLeest = doelSleutel === 'open|duc';
  const ducBoek = ducPlekken(boven).leest.p;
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
      {t.achter === 'raam' ? <Raam s={s} regenRef={regen} /> : <GangVol s={s} dampRef={damp} />}
      {t.ligplek === 'mat' ? <Mat x={0} z={zc} s={s} /> : t.ligplek === 'bed' ? <Ziekenbed x={0} z={zc} s={s} /> : <Brancard x={0} z={zc} s={s} />}
      <group position={[0, boven, zc]}>
        <Thanh s={s} t={t} lig={lig} boekHand={boekHand} />
      </group>
      <Nachtkastje s={s} t={t} />
      {/* Zijn Truyện Kiều: één boek dat van plek wisselt (bedhandelingen.ts) */}
      <group ref={boekRef}>
        <group ref={boekDicht}>
          <Boek s={s} open={false} />
        </group>
        <group ref={boekOpen} visible={false}>
          <Boek s={s} open />
        </group>
      </group>
      <Arts s={s} boven={boven} refje={artsRef} middleman={middleman} />
      <mesh ref={envelopRef} visible={false} castShadow>
        <boxGeometry args={[0.17, 0.006, 0.1]} />
        <meshStandardMaterial color={s.envelop} roughness={0.9} />
      </mesh>
      {t.infuus !== null && <Infuus s={s} vol={t.infuus} naar={[pols[0], pols[1] + boven, pols[2] + zc]} />}
      {/* Đức zit naast het bed (bij de mat op de vloer): zijn handen op de rand van het matras */}
      {(ducLeest
        ? ([
            [[ducBoek[0] - 0.14, ducBoek[1] - 0.02, ducBoek[2] + 0.02], [-0.2, boven - 0.1, 0.75]],
            [[ducBoek[0] + 0.14, ducBoek[1] - 0.02, ducBoek[2] + 0.02], [0.5, boven - 0.1, 0.75]],
          ] as [Vec3, Vec3][])
        : ([
            [[0.02, boven + (randig ? 0.015 : BED.deken.h + 0.012), RAND_Z - 0.04], [-0.2, boven + (t.ligplek === 'mat' ? 0.25 : -0.2), 0.75]],
            [[0.3, boven + (randig ? 0.015 : BED.deken.h + 0.012), RAND_Z - 0.03], [0.5, boven + (t.ligplek === 'mat' ? 0.25 : -0.2), 0.75]],
          ] as [Vec3, Vec3][])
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
