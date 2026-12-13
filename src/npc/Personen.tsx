import { Html } from '@react-three/drei';
import type { CSSProperties } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { PALETTE as P, STAD } from '../core/palette';
import { personage } from '../dialog/personages';
import { game } from '../game/state';
import { tafelNu } from '../tafel/tafel';
import { NAAM_AFSTAND, type Persoon } from './personen';
import { npc } from './store';
import { useGameValue } from '../ui/useGameValue';
import type { Layout } from '../world/generate';

/** Kleding van Bà Hạnh (1.6): donkerbruine áo bà ba, haar in een knot, zilveren armband. */
type Kleding = { bloes: string; broek: string; haar: string; armband: string | null; knot: boolean; poetst: boolean; pet?: string };
const HANH: Kleding = {
  // Donkerbruin (1.6), maar licht genoeg om tegen de straat op te vallen
  bloes: mix(P.oudeGarde.basis, P.familie.basis, 0.75),
  broek: P.stad.basis,
  haar: mix(P.oudeGarde.hoofd, STAD.haar, 0.45),
  armband: P.oudeGarde.hoofd,
  knot: true,
  poetst: true,
};
/** De tempelwachter (12.1): oude man in een lichtgrijze bloes, kort grijs haar, handen langs het lichaam. */
const WACHTER: Kleding = {
  bloes: mix(P.oudeGarde.hoofd, P.ziekenhuis.accent, 0.4),
  broek: mix(P.oudeGarde.basis, P.stad.basis, 0.4),
  haar: mix(P.oudeGarde.hoofd, P.westerlingen.hoofd, 0.4),
  armband: null,
  knot: false,
  poetst: false,
};
/** De opening (15.1): Thanh (verschoten hemd), Tí (geel shirt, jeans), Tùng (nette polo), de agent (olijfgroen, pet). */
const THANH: Kleding = { bloes: mix(P.familie.accent, P.westerlingen.hoofd, 0.35), broek: mix(P.stad.basis, P.familie.accent, 0.3), haar: mix(STAD.haar, P.oudeGarde.hoofd, 0.35), armband: null, knot: false, poetst: false };
const TI: Kleding = { bloes: P.familie.hoofd, broek: STAD.jeans, haar: STAD.haar, armband: null, knot: false, poetst: false };
const TUNG: Kleding = { bloes: mix(P.westerlingen.hoofd, P.stad.accent, 0.25), broek: P.stad.basis, haar: STAD.haar, armband: null, knot: false, poetst: false };
const AGENT: Kleding = { bloes: P.nieuwGeld.basis, broek: mix(P.nieuwGeld.basis, P.stad.basis, 0.35), haar: STAD.haar, armband: null, knot: false, poetst: false, pet: mix(P.nieuwGeld.basis, P.stad.basis, 0.2) };
/** De toeristen van de opening (15.1): Mark en Jodie (Australisch koppel), Danny (bezweet, rood shirt, korte broek). */
const MARK: Kleding = { bloes: P.westerlingen.basis, broek: mix(P.stad.hoofd, P.stad.basis, 0.3), haar: mix(P.stad.hoofd, STAD.haar, 0.3), armband: null, knot: false, poetst: false };
const JODIE: Kleding = { bloes: P.stad.accent, broek: mix(P.westerlingen.hoofd, P.stad.hoofd, 0.5), haar: P.stad.hoofd, armband: null, knot: true, poetst: false };
const DANNY: Kleding = { bloes: mix(P.jubileum.hoofd, P.stad.basis, 0.15), broek: mix(P.stad.hoofd, P.westerlingen.basis, 0.4), haar: mix(P.stad.hoofd, P.familie.basis, 0.4), armband: null, knot: false, poetst: false };
/** Kapitein Bảo bij de bia hơi (16.1): olijfgroen als zijn mannen, maar donkerder en met een pet met goud. */
const BAO: Kleding = { bloes: mix(P.nieuwGeld.basis, P.stad.basis, 0.2), broek: mix(P.nieuwGeld.basis, P.stad.basis, 0.5), haar: STAD.haar, armband: P.macht.accent, knot: false, poetst: false, pet: mix(P.nieuwGeld.basis, P.stad.basis, 0.1) };
const KLEDING: Record<string, Kleding> = { bao: BAO, hanh: HANH, wachter: WACHTER, thanh: THANH, ti: TI, tung: TUNG, agent: AGENT, mark: MARK, jodie: JODIE, danny: DANNY };
const CONTOUR = P.westerlingen.hoofd;
/** Naam boven het hoofd (1.7), in het lettertype van de interface. */
const NAAM_STIJL: CSSProperties = {
  opacity: 0,
  transition: 'opacity 0.3s',
  whiteSpace: 'nowrap',
  fontSize: 13,
  padding: '1px 7px',
  borderRadius: 4,
  color: P.westerlingen.hoofd,
  background: 'rgba(28,31,38,0.7)',
};

function Deel({ geo, kleur, ...props }: { geo: React.ReactNode; kleur: string } & React.ComponentProps<'mesh'>) {
  return (
    <mesh castShadow {...props}>
      {geo}
      <meshStandardMaterial color={kleur} roughness={0.8} />
    </mesh>
  );
}

/**
 * Een personage met een naam: iets kleiner en ronder dan Đức. Bà Hạnh poetst zilver zolang niemand
 * met haar praat; de tempelwachter staat stil.
 */
function Figuur({ p, k: HANH }: { p: Persoon; k: Kleding }) {
  const root = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const rand = useRef<THREE.MeshBasicMaterial>(null);
  const naam = useRef<HTMLDivElement>(null);
  useFrame(() => {
    const r = root.current;
    if (!r) return;
    r.position.set(p.x, 0, p.z);
    r.rotation.y = p.yaw;
    const praatbaar = game.praatbaar === p.id;
    const inGesprek = game.gesprekMet !== null && Math.hypot(game.gesprekMet.x - p.x, game.gesprekMet.z - p.z) < 0.01;
    // Poetsen: kleine cirkeltjes met de rechterhand
    if (arm.current) arm.current.rotation.x = !HANH.poetst ? 0 : inGesprek ? -0.2 : -0.9 + Math.sin(game.time * 5) * 0.12;
    // Zacht pulserende contour als je haar kunt aanspreken (1.7)
    if (rand.current) rand.current.opacity = praatbaar && !inGesprek ? 0.35 + 0.25 * Math.sin(game.time * 4) : 0;
    // Naam als je dichtbij komt (1.7)
    // Niet in het tafel- of tempelbeeld: dan staat de stad niet in beeld (de HTML-laag wel)
    const zichtbaar = !p.stil && !inGesprek && !tafelNu().toon && Math.hypot(game.duc.x - p.x, game.duc.z - p.z) < NAAM_AFSTAND;
    if (naam.current && naam.current.style.opacity !== (zichtbaar ? '1' : '0')) naam.current.style.opacity = zichtbaar ? '1' : '0';
  });
  return (
    <group ref={root}>
      {/* Benen in een zwarte broek */}
      {[0.08, -0.08].map((x) => (
        <Deel key={x} geo={<capsuleGeometry args={[0.08, 0.5, 4, 8]} />} kleur={HANH.broek} position={[x, 0.35, 0]} />
      ))}
      {/* Romp: lange bloes */}
      <Deel geo={<capsuleGeometry args={[0.22, 0.38, 6, 12]} />} kleur={HANH.bloes} position-y={0.98} />
      <mesh position-y={0.98} scale={1.12}>
        <capsuleGeometry args={[0.22, 0.38, 6, 12]} />
        <meshBasicMaterial ref={rand} color={CONTOUR} transparent opacity={0} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {/* Linkerarm langs het lichaam */}
      <group position={[0.27, 1.24, 0]}>
        <Deel geo={<capsuleGeometry args={[0.07, 0.38, 4, 8]} />} kleur={HANH.bloes} position-y={-0.24} />
        <Deel geo={<sphereGeometry args={[0.055, 8, 6]} />} kleur={STAD.huid} position-y={-0.5} />
      </group>
      {/* Rechterarm: poetst, met de zilveren armband */}
      <group ref={arm} position={[-0.27, 1.24, 0]}>
        <Deel geo={<capsuleGeometry args={[0.07, 0.38, 4, 8]} />} kleur={HANH.bloes} position-y={-0.24} />
        {HANH.armband && (
          <Deel geo={<torusGeometry args={[0.065, 0.018, 6, 12]} />} kleur={HANH.armband} position-y={-0.42} rotation-x={Math.PI / 2} />
        )}
        <Deel geo={<sphereGeometry args={[0.055, 8, 6]} />} kleur={STAD.huid} position-y={-0.5} />
      </group>
      {/* Hoofd, grijzend haar en de knot */}
      <Deel geo={<sphereGeometry args={[0.125, 16, 12]} />} kleur={STAD.huid} position-y={1.44} />
      <Deel geo={<sphereGeometry args={[0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />} kleur={HANH.haar} position={[0, 1.46, -0.01]} />
      {HANH.pet && <Deel geo={<cylinderGeometry args={[0.15, 0.14, 0.09, 14]} />} kleur={HANH.pet} position={[0, 1.57, 0.01]} />}
      {HANH.knot && <Deel geo={<sphereGeometry args={[0.07, 10, 8]} />} kleur={HANH.haar} position={[0, 1.5, -0.13]} />}
      <group position-y={2.0}>
        <Html center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <div ref={naam} style={NAAM_STIJL}>
            {personage(p.id)?.naam ?? p.id}
          </div>
        </Html>
      </group>
    </group>
  );
}

/** Personages met een naam (7.1). Elk is uniek, dus geen instancing. `layout` alleen om te hertekenen. */
export function Personen(_: { layout: Layout }) {
  // Opnieuw tekenen als er iemand bijkomt of weggaat (Bảo bij de bia hơi, 16.1)
  useGameValue(() => npc.personen.map((p) => p.id).join(','));
  return (
    <>
      {npc.personen.map((p) => (KLEDING[p.id] ? <Figuur key={p.id} p={p} k={KLEDING[p.id]} /> : null))}
    </>
  );
}
