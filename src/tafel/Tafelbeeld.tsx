import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { PALETTE as P, STAD } from '../core/palette';
import { personage } from '../dialog/personages';
import { BED_CAMERA, bedCamera, bedStijl, isBedPlek, KANTOOR, KANTOOR_CAMERA, KANTOOR_PLEK, kantoorStijl, SCHIKKING, stijlVanPlek, TAFEL, TAFEL_CAMERA, TEMPEL_CAMERA, tempelStijl, type KantoorStijl, type TafelStijl, type Voorwerp } from './sets';
import { BedInhoud } from './Bedbeeld';
import { TempelInhoud } from './Tempelbeeld';
import { bedTekensNu, stapHandelingen, tafelKeuze, tafelNu, tafelSpel, tekensNu, useTafel } from './tafel';
import { GROOT_KOPJE, handenGast, lekkernij, schaalPlek, theetekens, verhoudingVan, type Theetekens } from './theetekens';
import { useGameValue } from '../ui/useGameValue';
import { useKwaliteit } from '../core/quality';
import { ARM_R, armIn, greepDelen, HAND_MAAT, klankenTussen, pose } from './handelingen';
import { speelKlank, startKantoorGeluid } from './klanken';

/**
 * Het tafelbeeld (8.1, 8.2): een eigen scène met een perspectiefcamera. Zolang het in beeld is,
 * tekent de renderer deze scène in plaats van de stad (prioriteit 1 neemt het tekenen over).
 */
const Y = TAFEL.hoogte; // bovenkant van het tafelblad
type Vec3 = [number, number, number];
/** Kleur van de pulserende contour (1.7), zoals bij personages. */
const CONTOUR = P.westerlingen.hoofd;
/** Hoe snel en hoe sterk een voorwerp pulseert als je erop kunt tikken (voorstel). */
const PULS = { snelheid: 4, min: 0.3, max: 0.8 };

type Randen = Record<Voorwerp, React.RefObject<THREE.MeshBasicMaterial | null>>;

/** Een iets grotere schil met alleen de achterkant: een contour die pulseert als het voorwerp een keuze is. */
function Rand({ refje, children, ...props }: { refje: Randen[Voorwerp]; children: React.ReactNode } & React.ComponentProps<'mesh'>) {
  return (
    <mesh {...props} renderOrder={-1}>
      {children}
      <meshBasicMaterial ref={refje} color={CONTOUR} transparent opacity={0} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

function Doos({ maat, kleur, ...props }: { maat: [number, number, number]; kleur: string } & React.ComponentProps<'mesh'>) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={maat} />
      <meshStandardMaterial color={kleur} roughness={0.85} />
    </mesh>
  );
}

function Tafel({ s }: { s: TafelStijl }) {
  const { breedte: b, diepte: d, hoogte: h, blad } = TAFEL;
  return (
    <group>
      <Doos maat={[b, blad, d]} kleur={s.hout} position={[0, h - blad / 2, 0]} />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Doos key={`${sx}${sz}`} maat={[0.04, h - blad, 0.04]} kleur={s.houtDonker} position={[sx * (b / 2 - 0.05), (h - blad) / 2, sz * (d / 2 - 0.05)]} />
        )),
      )}
      {/* Vloer en achterwand: alleen om de tafel te dragen, de nevel neemt ze bijna weg */}
      <Doos maat={[6, 0.02, 6]} kleur={mix(s.achtergrond, s.houtDonker, 0.35)} position={[0, -0.01, -1]} />
      <Doos maat={[6, 3, 0.05]} kleur={mix(s.achtergrond, s.hout, 0.25)} position={[0, 1.5, -1.3]} />
    </group>
  );
}

/** De thermos in het kantoor (15.2): glanzend, met een dop en een korte tuit naar Đức toe. */
function Thermos({ s, refje, rand }: { s: KantoorStijl; refje: React.RefObject<THREE.Group | null>; rand: Randen['theepot'] }) {
  const { r, h } = KANTOOR.thermos;
  // Het midden van de groep ligt waar de theepot zou staan (handelingen.ts); de thermos staat op tafel
  const onder = -SCHIKKING.theepot.r * 0.85;
  return (
    <group ref={refje}>
      <Rand refje={rand} position={[0, onder + h / 2, 0]} scale={[1.2, 1.08, 1.2]}>
        <cylinderGeometry args={[r, r, h, 18]} />
      </Rand>
      <mesh castShadow position={[0, onder + h / 2, 0]}>
        <cylinderGeometry args={[r, r * 0.95, h, 18]} />
        <meshStandardMaterial color={s.thermos} roughness={0.18} metalness={0.3} />
      </mesh>
      <mesh castShadow position={[0, onder + h + 0.012, 0]}>
        <cylinderGeometry args={[r * 0.7, r * 0.8, 0.024, 14]} />
        <meshStandardMaterial color={s.metaal} roughness={0.25} metalness={0.6} />
      </mesh>
      <mesh castShadow position={[r * 0.95, onder + h - 0.01, 0]} rotation-z={-0.9}>
        <cylinderGeometry args={[0.008, 0.012, 0.04, 8]} />
        <meshStandardMaterial color={s.metaal} roughness={0.25} metalness={0.6} />
      </mesh>
      <mesh castShadow position={[-r - 0.012, onder + h * 0.6, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.03, 0.007, 6, 14, Math.PI]} />
        <meshStandardMaterial color={s.metaal} roughness={0.25} metalness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Het kantoor rond de tafel (15.2): de muur met de donkere portretlijst (geen beeld), de romp van Bảo in
 * uniform met epauletten, een bureauventilator die draait en heen en weer kijkt.
 */
function Kantoor({ s }: { s: KantoorStijl }) {
  const kop = useRef<THREE.Group>(null);
  const blad = useRef<THREE.Group>(null);
  useEffect(() => startKantoorGeluid(), []);
  useFrame(({ clock }, dt) => {
    if (kop.current) kop.current.rotation.y = 0.55 + Math.sin(clock.elapsedTime * 0.45) * 0.6;
    if (blad.current) blad.current.rotation.z += dt * 22;
  });
  const { wand, portret: pt, romp, ventilator: v, tl } = KANTOOR;
  const rompY = (romp.onder + romp.boven) / 2;
  return (
    <group>
      {/* De tl-buis aan het plafond (buiten beeld): groenig, vlak licht */}
      <pointLight position={[0, tl.y, tl.z]} color={s.licht} intensity={tl.sterkte} decay={1.2} distance={4} />
      {/* De muur en de lijst */}
      <Doos maat={[4, 2.4, 0.04]} kleur={s.muur} position={[0, 1.2, wand.z - 0.02]} />
      <Doos maat={[pt.breedte, pt.hoogte, 0.025]} kleur={s.lijst} position={[pt.x, pt.y, wand.z + 0.013]} />
      <Doos maat={[pt.breedte - 2 * pt.rand, pt.hoogte - 2 * pt.rand, 0.01]} kleur={mix(s.lijst, s.muur, 0.25)} position={[pt.x, pt.y, wand.z + 0.027]} />
      {/* Bảo: een romp in olijfgroen, de kraag, epauletten; het hoofd blijft buiten beeld */}
      <Doos maat={[romp.breedte, romp.boven - romp.onder, romp.diepte]} kleur={s.uniform} position={[0, rompY, romp.z]} />
      <Doos maat={[0.16, 0.04, 0.08]} kleur={mix(s.uniform, s.achtergrond, 0.3)} position={[0, romp.boven + 0.01, romp.z + 0.06]} />
      {[-1, 1].map((k) => (
        <Doos key={k} maat={[0.12, 0.02, 0.1]} kleur={s.epaulet} position={[k * (romp.breedte / 2 - 0.07), romp.boven + 0.01, romp.z]} />
      ))}
      <Doos maat={[0.018, 0.018, 0.006]} kleur={s.epaulet} position={[0.12, romp.boven - 0.08, romp.z + romp.diepte / 2 + 0.003]} />
      {/* De bureauventilator */}
      <group position={[v.x, Y, v.z]}>
        <mesh castShadow position={[0, 0.01, 0]}>
          <cylinderGeometry args={[v.voet, v.voet * 1.1, 0.02, 16]} />
          <meshStandardMaterial color={s.metaal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh castShadow position={[0, v.hoogte / 2, 0]}>
          <cylinderGeometry args={[0.008, 0.008, v.hoogte, 8]} />
          <meshStandardMaterial color={s.metaal} roughness={0.4} metalness={0.5} />
        </mesh>
        <group ref={kop} position={[0, v.hoogte, 0]}>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.025]}>
            <cylinderGeometry args={[0.025, 0.03, 0.05, 12]} />
            <meshStandardMaterial color={s.metaal} roughness={0.4} metalness={0.5} />
          </mesh>
          {/* De kooi: een ring; de bladen draaien erin */}
          <mesh position={[0, 0, 0.02]}>
            <torusGeometry args={[v.r, 0.004, 6, 28]} />
            <meshStandardMaterial color={s.metaal} roughness={0.3} metalness={0.6} />
          </mesh>
          <group ref={blad} position={[0, 0, 0.015]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation-z={(i * Math.PI * 2) / 3} position={[0, 0, 0]}>
                <boxGeometry args={[0.03, v.r * 1.7, 0.003]} />
                <meshStandardMaterial color={mix(s.uniform, s.porselein, 0.5)} roughness={0.5} transparent opacity={0.75} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

function Theepot({ s, refje, rand }: { s: TafelStijl; refje: React.RefObject<THREE.Group | null>; rand: Randen['theepot'] }) {
  const { r } = SCHIKKING.theepot;
  return (
    <group ref={refje}>
      <Rand refje={rand} scale={[1.22, 1.22 * 0.85, 1.22]}>
        <sphereGeometry args={[r, 20, 14]} />
      </Rand>
      <mesh castShadow scale={[1, 0.85, 1]}>
        <sphereGeometry args={[r, 20, 14]} />
        <meshStandardMaterial color={s.porselein} roughness={0.35} />
      </mesh>
      {/* Tuit naar Đức toe gedraaid, hengsel aan de andere kant */}
      <mesh castShadow position={[r * 0.95, 0.01, 0]} rotation-z={-0.9}>
        <cylinderGeometry args={[0.009, 0.015, 0.075, 8]} />
        <meshStandardMaterial color={s.porselein} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[-r * 0.95, 0.005, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.032, 0.008, 6, 14, Math.PI]} />
        <meshStandardMaterial color={s.porselein} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, r * 0.85, 0]}>
        <sphereGeometry args={[0.014, 10, 8]} />
        <meshStandardMaterial color={s.houtDonker} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Kleur van de thee: 0 = bleek, 0,5 = gewoon, 1 = donker (theetekens). */
function theeKleur(s: TafelStijl, k: number): string {
  const bleek = mix(s.thee, s.porselein, 0.55);
  const donker = mix(s.thee, P.oudeGarde.basis, 0.45);
  return k < 0.5 ? mix(bleek, s.thee, k / 0.5) : mix(s.thee, donker, (k - 0.5) / 0.5);
}

/** Een ring rond het kopje op hoogte `y` (het kopje loopt van r·0,75 onderaan naar r bovenaan). */
function Ring({ y, dik, kleur }: { y: number; dik: number; kleur: string }) {
  const { r, h } = SCHIKKING.kopje;
  const straal = r * 0.75 + r * 0.25 * (y / h) + dik * 0.5;
  return (
    <mesh position-y={y} rotation-x={Math.PI / 2}>
      <torusGeometry args={[straal, dik, 5, 20]} />
      <meshStandardMaterial color={kleur} roughness={0.4} />
    </mesh>
  );
}

function Kopje({
  s,
  refje,
  thee,
  rand,
  soort = 'effen',
  kleur,
}: {
  s: TafelStijl;
  refje: React.RefObject<THREE.Group | null>;
  thee: React.RefObject<THREE.Mesh | null>;
  rand?: Randen['kopje'];
  soort?: Theetekens['kopje'];
  kleur: string;
}) {
  const { r, h } = SCHIKKING.kopje;
  // Het kopje voor Đức (theetekens): gebarsten en grauw, iets te groot, effen, goed porselein, of dat van de familie
  const porselein = soort === 'gebarsten' ? mix(s.porselein, P.ziekenhuis.basis, 0.5) : soort === 'goed' ? P.westerlingen.hoofd : s.porselein;
  return (
    <group ref={refje}>
      <group scale={soort === 'groot' ? GROOT_KOPJE : 1}>
      {rand && (
        <Rand refje={rand} position-y={h / 2}>
          <cylinderGeometry args={[r + 0.012, r * 0.75 + 0.012, h + 0.016, 16]} />
        </Rand>
      )}
      <mesh castShadow position-y={h / 2}>
        <cylinderGeometry args={[r, r * 0.75, h, 16, 1, true]} />
        <meshStandardMaterial color={porselein} roughness={soort === 'gebarsten' ? 0.6 : 0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.003}>
        <cylinderGeometry args={[r * 0.75, r * 0.75, 0.006, 16]} />
        <meshStandardMaterial color={porselein} roughness={0.35} />
      </mesh>
      {soort === 'gebarsten' && (
        // Een barst aan de kant van Đức: twee dunne donkere streepjes
        <group position={[0.004, h * 0.55, r * 0.9]}>
          <Doos maat={[0.0045, h * 0.9, 0.004]} kleur={P.stad.basis} rotation-z={0.35} />
          <Doos maat={[0.004, h * 0.45, 0.004]} kleur={P.stad.basis} position={[0.007, -0.006, 0]} rotation-z={-0.55} />
          {/* en een schilfer uit de rand */}
          <Doos maat={[0.012, 0.006, 0.006]} kleur={P.stad.basis} position={[-0.006, h * 0.44, -0.001]} />
        </group>
      )}
      {soort === 'goed' && <Ring y={h * 0.78} dik={0.0032} kleur={P.familie.accent} />}
      {soort === 'familie' && (
        <>
          <Ring y={h * 0.5} dik={0.0035} kleur={P.oudeGarde.accent} />
          <Ring y={h * 0.98} dik={0.0022} kleur={P.macht.accent} />
        </>
      )}
      {/* Thee: een plat schijfje in barnsteen; hoogte en straal volgen het niveau */}
      <mesh ref={thee}>
        <cylinderGeometry args={[r, r, 0.002, 16]} />
        <meshStandardMaterial color={kleur} roughness={0.15} />
      </mesh>
      </group>
    </group>
  );
}

/** Lekkernijen in het schaaltje (theetekens): vorm en kleur per soort, één InstancedMesh (regel 4). */
const LEKKER = {
  pitten: { n: 14, kleur: mix(P.stad.basis, P.westerlingen.hoofd, 0.35) },
  gember: { n: 10, kleur: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.45) },
  lotus: { n: 11, kleur: mix(P.westerlingen.hoofd, P.ziekenhuis.accent, 0.5) },
} as const;

function Schaaltje({ s, plek, soort }: { s: TafelStijl; plek: { x: number; z: number; r: number }; soort: ReturnType<typeof lekkernij> }) {
  const { x, z, r } = plek;
  const pitten = useRef<THREE.InstancedMesh>(null);
  const N = soort ? LEKKER[soort].n : 0;
  useLayoutEffect(() => {
    const m = pitten.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      // Vaste schikking (geen toeval): een spiraal van pitjes
      const a = i * 2.4;
      const rr = Math.sqrt(i / N) * r * 0.7;
      o.position.set(Math.cos(a) * rr, 0.018 + (i % 3) * 0.004, Math.sin(a) * rr);
      o.rotation.set(soort === 'gember' ? a * 0.7 : 0, a, soort === 'pitten' ? 0.3 : a * 0.3);
      if (soort === 'pitten') o.scale.set(1, 0.5, 0.6);
      else o.scale.set(1, 1, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [r, N, soort]);
  return (
    <group position={[x, Y, z]}>
      <mesh castShadow receiveShadow position-y={0.008}>
        <cylinderGeometry args={[r, r * 0.7, 0.016, 20]} />
        <meshStandardMaterial color={s.porselein} roughness={0.4} />
      </mesh>
      {soort && (
        <instancedMesh key={soort} ref={pitten} args={[undefined, undefined, N]} castShadow>
          {soort === 'gember' ? <boxGeometry args={[0.016, 0.012, 0.014]} /> : <sphereGeometry args={[soort === 'lotus' ? 0.012 : 0.011, 8, 6]} />}
          <meshStandardMaterial color={LEKKER[soort].kleur} roughness={soort === 'gember' ? 0.5 : 0.8} />
        </instancedMesh>
      )}
    </group>
  );
}

/** Theebladeren naast de pot: vers en groen (+2) of die van gisteren, bruin (−2). */
function Bladeren({ vers }: { vers: boolean }) {
  const pot = SCHIKKING.theepot;
  const plekken: [number, number, number][] = [
    [pot.x - 0.03, pot.z + 0.12, 0.3],
    [pot.x + 0.01, pot.z + 0.14, 1.9],
    [pot.x - 0.06, pot.z + 0.15, 1.1],
    [pot.x + 0.035, pot.z + 0.115, 2.6],
  ];
  return (
    <>
      {plekken.map(([x, z, a]) => (
        <mesh key={a} position={[x, Y + 0.016, z]} rotation-y={a} scale={[1, 0.18, 0.5]} castShadow>
          <sphereGeometry args={[0.018, 8, 5]} />
          <meshStandardMaterial color={vers ? P.westerlingen.basis : mix(P.oudeGarde.basis, P.stad.basis, 0.3)} roughness={0.7} />
        </mesh>
      ))}
    </>
  );
}

/** Damp (8.2): een handvol kleine, halfdoorzichtige bolletjes die opstijgen en vervagen. */
const DAMP_PER_BRON = 6;
const DAMP_BRONNEN = 3; // tuit, kopje van Đức, kopje van de gastheer

function Kaars({ s }: { s: TafelStijl }) {
  const { x, z } = SCHIKKING.kaars;
  const vlam = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (vlam.current) vlam.current.intensity = 0.25 + Math.sin(clock.elapsedTime * 11) * 0.03 + Math.sin(clock.elapsedTime * 7.3) * 0.03;
  });
  return (
    <group position={[x, Y, z]}>
      <mesh castShadow position-y={0.04}>
        <cylinderGeometry args={[0.018, 0.018, 0.08, 10]} />
        <meshStandardMaterial color={P.oudeGarde.accent} roughness={0.7} />
      </mesh>
      <mesh position-y={0.095} scale={[1, 1.8, 1]}>
        <sphereGeometry args={[0.008, 8, 6]} />
        <meshBasicMaterial color={s.licht} />
      </mesh>
      <pointLight ref={vlam} position-y={0.11} color={s.licht} distance={1.2} decay={2} />
    </group>
  );
}

/** Aantal dozen in een hand die een kopje omvat (greepDelen): handpalm, 3×3 kootjes, duim, duimmuis. */
const GREEP_DELEN = 12;

/** De hand om een kopje (drinken): één InstancedMesh, elke frame uit `greepDelen`. */
function GreepHand({ refje }: { refje: React.RefObject<THREE.InstancedMesh | null> }) {
  return (
    <instancedMesh ref={refje} args={[undefined, undefined, GREEP_DELEN]} castShadow visible={false} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={STAD.huid} roughness={0.7} />
    </instancedMesh>
  );
}

/**
 * Een hand (8.2): platte doos met een duim, aan een onderarm in de kleur van de mouw. De onderarm
 * is een cilinder van de schouder (buiten beeld) naar de pols, met een bolletje als pols; elke
 * frame gericht en uitgerekt (`arm` in handelingen.ts).
 */
function Hand({ mouw, spiegel, refje, armRef, armBuis }: {
  mouw: string;
  spiegel: 1 | -1;
  refje: React.RefObject<THREE.Group | null>;
  armRef: React.RefObject<THREE.Group | null>;
  armBuis: React.RefObject<THREE.Mesh | null>;
}) {
  return (
    <>
      <group ref={armRef}>
        <mesh castShadow>
          <sphereGeometry args={[ARM_R, 12, 8]} />
          <meshStandardMaterial color={mouw} roughness={0.85} />
        </mesh>
        {/* Lengte 1, langs +y; de frame zet positie en schaal */}
        <mesh ref={armBuis} castShadow>
          <cylinderGeometry args={[ARM_R * 1.15, ARM_R, 1, 12, 1, true]} />
          <meshStandardMaterial color={mouw} roughness={0.85} />
        </mesh>
      </group>
    <group ref={refje}>
      <Doos maat={[HAND_MAAT.breed, HAND_MAAT.dik, HAND_MAAT.lang]} kleur={STAD.huid} position={[0, 0, 0.0]} />
      <Doos maat={[0.022, 0.02, 0.05]} kleur={STAD.huid} position={[spiegel * 0.045, 0, -0.012]} rotation-y={spiegel * 0.5} />
    </group>
    </>
  );
}

function Inhoud({ plek, gastheer }: { plek: string; gastheer: string }) {
  const kantoor = plek === KANTOOR_PLEK;
  const s = useMemo(() => stijlVanPlek(plek), [plek]);
  // De theetekens volgen de meter van de gastheer (9.1; testpaneel: ook terwijl de tafel open is)
  const verhouding = useGameValue((g) => verhoudingVan(gastheer, g));
  const tekens = useMemo(() => theetekens(verhouding), [verhouding]);
  const thee_kleur = theeKleur(s, tekens.thee.kleur);
  const damp = useRef<THREE.InstancedMesh>(null);
  // Kwaliteit laag (6.1): geen schaduw aan tafel, de duurste stap van het tafelbeeld
  const schaduw = useKwaliteit() === 'hoog';
  const mouwGast = kantoor ? kantoorStijl().uniform : (personage(gastheer)?.silhouet[0] ?? P.stad.accent);
  const sx = SCHIKKING;
  const pot = useRef<THREE.Group>(null);
  const kopjes = { duc: useRef<THREE.Group>(null), gast: useRef<THREE.Group>(null) };
  const thee = { duc: useRef<THREE.Mesh>(null), gast: useRef<THREE.Mesh>(null) };
  const handen = {
    gast: [useRef<THREE.Group>(null), useRef<THREE.Group>(null)],
    duc: [useRef<THREE.Group>(null), useRef<THREE.Group>(null)],
  };
  const armen = {
    gast: [useRef<THREE.Group>(null), useRef<THREE.Group>(null)],
    duc: [useRef<THREE.Group>(null), useRef<THREE.Group>(null)],
  };
  const buizen = {
    gast: [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)],
    duc: [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)],
  };
  const greepMesh = { duc: useRef<THREE.InstancedMesh>(null), gast: useRef<THREE.InstancedMesh>(null) };
  const omhoog = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const richting = useMemo(() => new THREE.Vector3(), []);
  const straal = useRef<THREE.Mesh>(null);
  const envelop = useRef<THREE.Mesh>(null);
  const randen: Randen = { theepot: useRef(null), kopje: useRef(null), envelop: useRef(null) };
  const camera = useThree((st) => st.camera);
  const gl = useThree((st) => st.gl);

  // Waar een voorwerp op het scherm staat (voor het tikken in ui/Dialoog.tsx)
  useLayoutEffect(() => {
    const v3 = new THREE.Vector3();
    tafelKeuze.scherm = (v) => {
      const obj = v === 'theepot' ? pot.current : v === 'kopje' ? kopjes.duc.current : envelop.current;
      if (!obj || !obj.visible) return null;
      obj.getWorldPosition(v3);
      if (v === 'kopje') v3.y += SCHIKKING.kopje.h / 2;
      v3.project(camera);
      const r = gl.domElement.getBoundingClientRect();
      return { x: r.left + ((v3.x + 1) / 2) * r.width, y: r.top + ((1 - v3.y) / 2) * r.height };
    };
    return () => {
      tafelKeuze.scherm = null;
    };
  });

  const dampObj = useMemo(() => new THREE.Object3D(), []);
  const greepObj = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }, dtRaw) => {
    const puls = PULS.min + (PULS.max - PULS.min) * (0.5 + 0.5 * Math.sin(clock.elapsedTime * PULS.snelheid));
    for (const v of ['theepot', 'kopje', 'envelop'] as const) {
      const m = randen[v].current;
      if (m) m.opacity = tafelKeuze.voorwerpen.includes(v) ? puls : 0;
    }
    const stap = stapHandelingen(Math.min(dtRaw, 0.1));
    if (stap) for (const k of klankenTussen(stap.h, stap.t0, stap.t1)) speelKlank(k);
    const tk = tekensNu();
    const r = SCHIKKING.kopje.r;
    const p = pose(tafelSpel.spel, tafelSpel.nu, tafelSpel.t, handenGast(tk), { duc: tk.kopje === 'groot' ? r * GROOT_KOPJE : r, gast: r });
    if (pot.current) {
      pot.current.position.set(...p.pot.p);
      pot.current.rotation.z = -p.pot.kantel;
    }
    const { h } = SCHIKKING.kopje;
    for (const k of ['duc', 'gast'] as const) {
      const g = kopjes[k].current;
      if (g) g.position.set(...p.kopjes[k].p);
      const m = thee[k].current;
      if (m) {
        const n = p.kopjes[k].niveau;
        m.visible = n > 0.03;
        m.position.y = h * (0.15 + 0.55 * n);
        const rr = (0.78 + 0.15 * n) * 0.97;
        m.scale.set(rr, 1, rr);
      }
      const gm = greepMesh[k].current;
      const gr = p.greep[k];
      if (gm) {
        gm.visible = !!gr;
        if (gr)
          greepDelen(gr).forEach((d, n) => {
            greepObj.position.set(...d.c);
            greepObj.rotation.set(0, d.yaw, 0);
            greepObj.scale.set(...d.maat);
            greepObj.updateMatrix();
            gm.setMatrixAt(n, greepObj.matrix);
          });
        gm.instanceMatrix.needsUpdate = true;
      }
      for (const i of [0, 1] as const) {
        const hand = p.handen[k][i];
        const a = armIn(p, k, i);
        const houdt = !!p.greep[k] && i === (k === 'duc' ? 1 : 0);
        const hg = handen[k][i].current;
        if (hg) {
          hg.position.set(...hand);
          hg.rotation.y = Math.atan2(hand[0] - a.schouder[0], hand[2] - a.schouder[2]);
          // Houdt deze hand een kopje vast, dan tekent GreepHand haar
          hg.visible = !houdt;
        }
        // De onderarm: van de pols naar de schouder, uitgerekt tot de juiste lengte
        const ag = armen[k][i].current;
        const buis = buizen[k][i].current;
        if (ag && buis) {
          ag.position.set(...a.pols);
          richting.set(a.schouder[0] - a.pols[0], a.schouder[1] - a.pols[1], a.schouder[2] - a.pols[2]).normalize();
          ag.quaternion.setFromUnitVectors(omhoog, richting);
          buis.position.y = a.lengte / 2;
          buis.scale.y = a.lengte;
        }
      }
    }
    const st = straal.current;
    if (st) {
      st.visible = !!p.straal;
      if (p.straal) {
        const lengte = Math.max(0.001, p.straal.van[1] - p.straal.naar[1]);
        st.position.set(p.straal.van[0], (p.straal.van[1] + p.straal.naar[1]) / 2, p.straal.van[2]);
        st.scale.set(1, lengte, 1);
      }
    }
    const e = envelop.current;
    if (e) {
      e.visible = !!p.envelop;
      if (p.envelop) e.position.set(...p.envelop);
    }
    // Damp uit de tuit en uit volle kopjes; hoeveel volgt de theetekens
    const dm = damp.current;
    if (dm) {
      const hoeveel = Math.round(tk.thee.damp * DAMP_PER_BRON);
      dm.visible = hoeveel > 0;
      if (hoeveel > 0) {
        const tijd = clock.elapsedTime;
        const pr = SCHIKKING.theepot.r;
        const bronnen: [Vec3, number][] = [
          [[p.pot.p[0] + pr + 0.03, p.pot.p[1] + 0.035, p.pot.p[2]], 1],
          [[p.kopjes.duc.p[0], p.kopjes.duc.p[1] + h * 0.8, p.kopjes.duc.p[2]], p.kopjes.duc.niveau],
          [[p.kopjes.gast.p[0], p.kopjes.gast.p[1] + h * 0.8, p.kopjes.gast.p[2]], p.kopjes.gast.niveau],
        ];
        let n = 0;
        for (const [b, sterk] of bronnen)
          for (let i = 0; i < DAMP_PER_BRON; i++, n++) {
            const fase = (tijd * 0.3 + i / DAMP_PER_BRON + n * 0.137) % 1;
            const zichtbaar = i < hoeveel && sterk > 0.3;
            const grootte = zichtbaar ? (0.006 + 0.014 * fase) * Math.sin(Math.PI * fase) : 0;
            dampObj.position.set(b[0] + Math.sin(tijd * 1.3 + n) * 0.012 * fase, b[1] + fase * 0.17, b[2] + Math.cos(tijd + n * 1.7) * 0.008 * fase);
            dampObj.scale.setScalar(Math.max(grootte, 1e-4));
            dampObj.updateMatrix();
            dm.setMatrixAt(n, dampObj.matrix);
          }
        dm.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <>
      <hemisphereLight args={[mix(P.familie.accent, s.achtergrond, 0.3), s.achtergrond, 0.55]} />
      {/* Eén warme lichtbron boven de tafel (8.2) */}
      <spotLight
        position={[0.05, 1.4, -0.05]}
        color={s.licht}
        intensity={2.4}
        angle={0.75}
        penumbra={0.7}
        decay={1.5}
        distance={4}
        castShadow={schaduw}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />
      <Tafel s={s} />
      <mesh receiveShadow castShadow position={[sx.dienblad.x, Y + 0.006, sx.dienblad.z]}>
        <boxGeometry args={[sx.dienblad.b, 0.012, sx.dienblad.d]} />
        <meshStandardMaterial color={s.houtDonker} roughness={0.6} />
      </mesh>
      {kantoor ? <Thermos s={s as KantoorStijl} refje={pot} rand={randen.theepot} /> : <Theepot s={s} refje={pot} rand={randen.theepot} />}
      {kantoor && <Kantoor s={s as KantoorStijl} />}
      <Kopje s={s} refje={kopjes.duc} thee={thee.duc} rand={randen.kopje} soort={tekens.kopje} kleur={thee_kleur} />
      <Kopje s={s} refje={kopjes.gast} thee={thee.gast} kleur={thee_kleur} />
      {Math.abs(tekens.verhouding) === 2 && <Bladeren vers={tekens.verhouding === 2} />}
      <instancedMesh ref={damp} args={[undefined, undefined, DAMP_PER_BRON * DAMP_BRONNEN]} frustumCulled={false} visible={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color={P.westerlingen.hoofd} transparent opacity={0.22} depthWrite={false} />
      </instancedMesh>
      {/* Het straaltje thee: een dunne cilinder, alleen tijdens het schenken */}
      <mesh ref={straal} visible={false}>
        <cylinderGeometry args={[0.0035, 0.0035, 1, 6]} />
        <meshStandardMaterial color={thee_kleur} roughness={0.1} transparent opacity={0.85} />
      </mesh>
      <mesh ref={envelop} castShadow receiveShadow visible={false}>
        <boxGeometry args={[sx.envelop.b, 0.006, sx.envelop.d]} />
        <meshStandardMaterial color={mix(P.westerlingen.hoofd, P.stad.hoofd, 0.3)} roughness={0.9} />
        <Rand refje={randen.envelop}>
          <boxGeometry args={[sx.envelop.b + 0.024, 0.014, sx.envelop.d + 0.024]} />
        </Rand>
      </mesh>
      <Schaaltje s={s} plek={schaalPlek(tekens)} soort={lekkernij(tekens)} />
      {s.kaars && <Kaars s={s} />}
      {/* De handen van de gastheer aan de overkant, die van Đức vooraan */}
      <Hand mouw={mouwGast} spiegel={1} refje={handen.gast[0]} armRef={armen.gast[0]} armBuis={buizen.gast[0]} />
      <Hand mouw={mouwGast} spiegel={-1} refje={handen.gast[1]} armRef={armen.gast[1]} armBuis={buizen.gast[1]} />
      <Hand mouw={STAD.windbreaker} spiegel={-1} refje={handen.duc[0]} armRef={armen.duc[0]} armBuis={buizen.duc[0]} />
      <Hand mouw={STAD.windbreaker} spiegel={1} refje={handen.duc[1]} armRef={armen.duc[1]} armBuis={buizen.duc[1]} />
      <GreepHand refje={greepMesh.duc} />
      <GreepHand refje={greepMesh.gast} />
    </>
  );
}

export function Tafelbeeld() {
  const t = useTafel();
  const scene = useMemo(() => new THREE.Scene(), []);
  const size = useThree((s) => s.size);
  const cam = useMemo(() => new THREE.PerspectiveCamera(TAFEL_CAMERA.fov, 1, 0.05, 20), []);
  const tempel = t.set === 'tempel';
  const bed = t.set === 'bed';
  const stijl = useMemo(() => stijlVanPlek(t.plek), [t.plek]);
  const kantoor = t.set === 'tafel' && t.plek === KANTOOR_PLEK;
  const achtergrond = tempel ? tempelStijl().achtergrond : bed ? bedStijl().achtergrond : stijl.achtergrond;

  useLayoutEffect(() => {
    scene.background = new THREE.Color(achtergrond);
    // Wazige randen zonder nabewerking (8.2): nevel achter de tafel, het vignet is een laag in de UI.
    // De tempel is dieper (het altaar staat verder weg): de nevel begint later.
    // Het bed: de gang loopt links en rechts weg in de nevel.
    // Het kantoor: de muur met het portret moet zichtbaar blijven
    scene.fog = tempel
      ? new THREE.Fog(achtergrond, 2.3, 4.6)
      : bed
        ? new THREE.Fog(achtergrond, 2.2, 4.4)
        : kantoor
          ? new THREE.Fog(achtergrond, KANTOOR.nevel[0], KANTOOR.nevel[1])
          : new THREE.Fog(achtergrond, 1.7, 3.4);
  }, [scene, achtergrond, tempel, bed, kantoor]);

  useLayoutEffect(() => {
    cam.aspect = size.width / size.height;
    cam.fov = tempel ? TEMPEL_CAMERA.fov : bed ? BED_CAMERA.fov : kantoor ? KANTOOR_CAMERA.fov : TAFEL_CAMERA.fov;
    cam.updateProjectionMatrix();
  }, [cam, size, tempel, bed, kantoor]);

  // Prioriteit 1: wij tekenen. De stad als het tafelbeeld niet in beeld is, anders de tafel.
  useFrame(({ gl, scene: stad, camera }) => {
    if (tafelNu().toon) {
      const k = tafelSpel.kijk;
      const set = tafelNu().set;
      const c = set === 'tempel' ? TEMPEL_CAMERA : set === 'bed' ? bedCamera(bedTekensNu().ligplek) : tafelNu().plek === KANTOOR_PLEK ? KANTOOR_CAMERA : TAFEL_CAMERA;
      const [px, py, pz] = k ? k.positie : c.positie;
      const [dx, dy, dz] = k ? k.doel : c.doel;
      cam.position.set(px, py, pz);
      cam.lookAt(dx, dy, dz);
      gl.render(scene, cam);
    } else gl.render(stad, camera);
  }, 1);

  // De portal krijgt de tafelcamera, zodat useThree daarbinnen die camera geeft
  return <>{t.toon && createPortal(tempel ? <TempelInhoud /> : bed ? <BedInhoud plek={isBedPlek(t.plek) ? t.plek : 'gang'} /> : <Inhoud plek={t.plek} gastheer={t.gastheer} />, scene, { camera: cam })}</>;
}
