import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { PALETTE as P, STAD } from '../core/palette';
import { personage } from '../dialog/personages';
import { SCHIKKING, TAFEL, TAFEL_CAMERA, tafelStijl, wereldVanPlek, type TafelStijl } from './sets';
import { tafelNu, useTafel } from './tafel';

/**
 * Het tafelbeeld (8.1, 8.2): een eigen scène met een perspectiefcamera. Zolang het in beeld is,
 * tekent de renderer deze scène in plaats van de stad (prioriteit 1 neemt het tekenen over).
 */
const Y = TAFEL.hoogte; // bovenkant van het tafelblad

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

function Theepot({ s }: { s: TafelStijl }) {
  const { x, z, r } = SCHIKKING.theepot;
  return (
    <group position={[x, Y + r * 0.85, z]}>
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

function Kopje({ s, x, z }: { s: TafelStijl; x: number; z: number }) {
  const { r, h } = SCHIKKING.kopje;
  return (
    <group position={[x, Y, z]}>
      <mesh castShadow position-y={h / 2}>
        <cylinderGeometry args={[r, r * 0.75, h, 16, 1, true]} />
        <meshStandardMaterial color={s.porselein} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.003}>
        <cylinderGeometry args={[r * 0.75, r * 0.75, 0.006, 16]} />
        <meshStandardMaterial color={s.porselein} roughness={0.35} />
      </mesh>
      {/* Thee: een plat schijfje in barnsteen */}
      <mesh position-y={h * 0.7}>
        <cylinderGeometry args={[r * 0.93, r * 0.93, 0.002, 16]} />
        <meshStandardMaterial color={s.thee} roughness={0.15} />
      </mesh>
    </group>
  );
}

/** Zonnebloempitten in het schaaltje: één InstancedMesh (regel 4). */
function Schaaltje({ s }: { s: TafelStijl }) {
  const { x, z, r } = SCHIKKING.schaaltje;
  const pitten = useRef<THREE.InstancedMesh>(null);
  const N = 14;
  useLayoutEffect(() => {
    const m = pitten.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      // Vaste schikking (geen toeval): een spiraal van pitjes
      const a = i * 2.4;
      const rr = Math.sqrt(i / N) * r * 0.7;
      o.position.set(Math.cos(a) * rr, 0.018 + (i % 3) * 0.004, Math.sin(a) * rr);
      o.rotation.set(0, a, 0.3);
      o.scale.set(1, 0.5, 0.6);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [r]);
  return (
    <group position={[x, Y, z]}>
      <mesh castShadow receiveShadow position-y={0.008}>
        <cylinderGeometry args={[r, r * 0.7, 0.016, 20]} />
        <meshStandardMaterial color={s.porselein} roughness={0.4} />
      </mesh>
      <instancedMesh ref={pitten} args={[undefined, undefined, N]} castShadow>
        <sphereGeometry args={[0.011, 6, 4]} />
        <meshStandardMaterial color={mix(P.stad.basis, P.westerlingen.hoofd, 0.35)} roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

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

/** Een hand (8.2): platte doos met een duim, aan een capsule als onderarm in de kleur van de mouw. */
function Hand({ mouw, x, z, naarVoren, spiegel }: { mouw: string; x: number; z: number; naarVoren: 1 | -1; spiegel: 1 | -1 }) {
  // naarVoren: richting waarin de vingers wijzen (−1 = naar de gastheer, +1 = naar Đức)
  return (
    <group position={[x, Y + 0.025, z]} rotation-y={naarVoren === 1 ? 0 : Math.PI}>
      <mesh castShadow position={[0, 0.012, -0.15]} rotation-x={Math.PI / 2}>
        <capsuleGeometry args={[0.034, 0.2, 4, 10]} />
        <meshStandardMaterial color={mouw} roughness={0.85} />
      </mesh>
      <Doos maat={[0.068, 0.02, 0.08]} kleur={STAD.huid} position={[0, 0, 0.0]} />
      <Doos maat={[0.022, 0.02, 0.05]} kleur={STAD.huid} position={[spiegel * 0.045, 0, -0.012]} rotation-y={spiegel * 0.5} />
    </group>
  );
}

function Inhoud({ plek, gastheer }: { plek: string; gastheer: string }) {
  const s = useMemo(() => tafelStijl(wereldVanPlek(plek)), [plek]);
  const mouwGast = personage(gastheer)?.silhouet[0] ?? P.stad.accent;
  const sx = SCHIKKING;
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
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />
      <Tafel s={s} />
      <mesh receiveShadow castShadow position={[sx.dienblad.x, Y + 0.006, sx.dienblad.z]}>
        <boxGeometry args={[sx.dienblad.b, 0.012, sx.dienblad.d]} />
        <meshStandardMaterial color={s.houtDonker} roughness={0.6} />
      </mesh>
      <Theepot s={s} />
      {sx.kopjes.map((k, i) => (
        <Kopje key={i} s={s} x={k.x} z={k.z} />
      ))}
      <Schaaltje s={s} />
      {s.kaars && <Kaars s={s} />}
      {/* De handen van de gastheer aan de overkant, die van Đức vooraan */}
      <Hand mouw={mouwGast} x={-0.15} z={-0.25} naarVoren={1} spiegel={1} />
      <Hand mouw={mouwGast} x={0.16} z={-0.26} naarVoren={1} spiegel={-1} />
      <Hand mouw={STAD.windbreaker} x={-0.17} z={0.26} naarVoren={-1} spiegel={-1} />
      <Hand mouw={STAD.windbreaker} x={0.13} z={0.27} naarVoren={-1} spiegel={1} />
    </>
  );
}

export function Tafelbeeld() {
  const t = useTafel();
  const scene = useMemo(() => new THREE.Scene(), []);
  const size = useThree((s) => s.size);
  const cam = useMemo(() => new THREE.PerspectiveCamera(TAFEL_CAMERA.fov, 1, 0.05, 20), []);
  const stijl = useMemo(() => tafelStijl(wereldVanPlek(t.plek)), [t.plek]);

  useLayoutEffect(() => {
    scene.background = new THREE.Color(stijl.achtergrond);
    // Wazige randen zonder nabewerking (8.2): nevel achter de tafel, het vignet is een laag in de UI
    scene.fog = new THREE.Fog(stijl.achtergrond, 1.7, 3.4);
  }, [scene, stijl]);

  useLayoutEffect(() => {
    cam.aspect = size.width / size.height;
    cam.position.set(...TAFEL_CAMERA.positie);
    cam.lookAt(...TAFEL_CAMERA.doel);
    cam.updateProjectionMatrix();
  }, [cam, size]);

  // Prioriteit 1: wij tekenen. De stad als het tafelbeeld niet in beeld is, anders de tafel.
  useFrame(({ gl, scene: stad, camera }) => {
    if (tafelNu().toon) gl.render(scene, cam);
    else gl.render(stad, camera);
  }, 1);

  return <>{t.toon && createPortal(<Inhoud plek={t.plek} gastheer={t.gastheer} />, scene)}</>;
}
