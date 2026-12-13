/**
 * De agenten op straat getekend (hoofdstuk 16, stap 2): olijfgroen uniform, pet met rode band en
 * insigne, fluitje aan een koord, witte manchetten; de verkeersagent met een wit-rode stok. Het
 * lichaam volgt de stand (16.2): rustig lopen (aan het meer met de handen op de rug), argwanend
 * stilstaan en wijzen, fluiten met de hand aan de mond, rennen, de hand op bij het aanhouden, en
 * uithijgen met de handen op de knieën als hij het opgeeft. De dienstscooter staat bij zijn post
 * of rijdt mee. Het fluitje klinkt bij het fluiten en als hij Đức tijdens de achtervolging terugziet.
 * Hoogstens vier agenten, elk uniek getekend: geen instancing nodig.
 */
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { PALETTE as P, STAD } from '../core/palette';
import { focus, game } from '../game/state';
import { useGameValue } from '../ui/useGameValue';
import type { Street } from '../world/street';
import type { Layout } from '../world/generate';
import { fluitMoment, UITHIJGEN_S, type Agent, type AgentStand } from './agenten';
import { speelFluitje } from './fluitje';
import { npc } from './store';
import { SEAT, WIEL_STRAAL } from '../vehicle/scooterModel';

/** Kleuren van het uniform (16.2, voorstel): olijfgroen, rode kraagspiegels, goud, wit. */
const U = {
  bloes: P.nieuwGeld.basis,
  broek: mix(P.nieuwGeld.basis, P.stad.basis, 0.35),
  pet: mix(P.nieuwGeld.basis, P.westerlingen.hoofd, 0.12),
  band: P.jubileum.hoofd,
  goud: P.macht.accent,
  wit: P.westerlingen.hoofd,
  fluit: P.oudeGarde.hoofd,
  riem: P.stad.basis,
  schoen: P.stad.basis,
};
/** De dienstscooter (voorstel): wit met een olijfgroene baan en een lamp op de achterkant. */
const DIENST = { romp: P.westerlingen.hoofd, baan: P.nieuwGeld.basis, lamp: P.jubileum.hoofd, lamp2: P.familie.accent };

/** Heuphoogte (lopend) en hoe snel de houding een nieuwe stand volgt. */
const HEUP = 0.62;
const VOLG = 10;

function D({ geo, kleur, ...props }: { geo: React.ReactNode; kleur: string } & React.ComponentProps<'mesh'>) {
  return (
    <mesh castShadow {...props}>
      {geo}
      <meshStandardMaterial color={kleur} roughness={0.75} />
    </mesh>
  );
}

type Houding = { lijfX: number; armL: [number, number]; armR: [number, number]; beenL: number; beenR: number; zit: number };

/** Doelhouding voor deze stand. `fase` loopt met de afgelegde weg; `v` = snelheid (m/s). */
function houding(a: Agent, fase: number, v: number): Houding {
  const loop = Math.min(1, v / 1.2);
  const ren = Math.min(1, Math.max(0, (v - 2) / 2.5));
  const sw = Math.sin(fase);
  const h: Houding = {
    lijfX: 0.25 * ren,
    armL: [-sw * (0.35 * loop + 0.6 * ren), 0.08],
    armR: [sw * (0.35 * loop + 0.6 * ren), -0.08],
    beenL: sw * (0.45 * loop + 0.4 * ren),
    beenR: -sw * (0.45 * loop + 0.4 * ren),
    zit: 0,
  };
  if (a.opScooter) return { lijfX: 0.15, armL: [-1.15, 0.12], armR: [-1.15, -0.12], beenL: -1.2, beenR: -1.2, zit: 1 };
  const st: AgentStand = a.stand;
  if (st === 'rustig' && (a.post.rol === 'verkeer' || a.post.rol === 'controle')) {
    // De stok wijst het verkeer de weg
    h.armR = [-0.4, -1.25];
  } else if (st === 'rustig' && (a.post.rol === 'patrouille' || a.post.rol === 'brug')) {
    // Handen op de rug
    h.armL = [0.5, -0.3];
    h.armR = [0.5, 0.3];
  } else if (st === 'argwanend') {
    h.armR = [-1.5, -0.1]; // wijst
  } else if (st === 'fluit') {
    h.armR = [-2.5, 0.45]; // fluitje aan de mond
    h.armL = [-1.45, 0.1];
  } else if (st === 'achtervolging' && ren < 0.3) {
    h.armR = [-2.3, 0.4];
  } else if (st === 'aangehouden') {
    h.armL = [-1.55, 0]; // de hand op: stop
    h.armR = [0.1, 0.25];
  } else if (st === 'opgegeven' && a.t < UITHIJGEN_S) {
    h.lijfX = 0.6;
    h.armL = [-0.65, 0.12];
    h.armR = [-0.65, -0.12];
    h.beenL = 0.15;
    h.beenR = 0.15;
  }
  return h;
}

function scooterPlek(a: Agent, street: Street): { x: number; z: number; yaw: number } | null {
  if (a.opScooter) return { x: a.x, z: a.z, yaw: a.yaw };
  const sc = a.post.scooter;
  if (!sc) return null;
  const [x, z] = street.pointAt(sc.s, sc.d);
  const f = street.frameAt(sc.s);
  // Schuin geparkeerd, met de neus naar de rijweg
  return { x, z, yaw: Math.atan2(f.tx, f.tz) - Math.sign(sc.d) * 0.6 };
}

function Dienstscooter({ kant }: { kant: React.Ref<THREE.Group> }) {
  return (
    <group ref={kant} visible={false}>
      {[-0.62, 0.66].map((z) => (
        <mesh key={z} position={[0, WIEL_STRAAL, z]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[WIEL_STRAAL, WIEL_STRAAL, 0.11, 14]} />
          <meshStandardMaterial color={STAD.wiel} />
        </mesh>
      ))}
      <D geo={<boxGeometry args={[0.36, 0.1, 0.8]} />} kleur={DIENST.baan} position={[0, 0.3, 0.05]} />
      <D geo={<boxGeometry args={[0.42, 0.42, 0.78]} />} kleur={DIENST.romp} position={[0, 0.5, -0.45]} />
      <D geo={<boxGeometry args={[0.43, 0.1, 0.7]} />} kleur={DIENST.baan} position={[0, 0.45, -0.45]} />
      <D geo={<boxGeometry args={[0.32, 0.1, 0.68]} />} kleur={STAD.zadel} position={[0, 0.82, -0.32]} />
      <D geo={<boxGeometry args={[0.44, 0.8, 0.14]} />} kleur={DIENST.romp} position={[0, 0.65, 0.55]} rotation-x={-0.25} />
      <D geo={<boxGeometry args={[0.45, 0.12, 0.15]} />} kleur={DIENST.baan} position={[0, 0.5, 0.6]} rotation-x={-0.25} />
      <D geo={<boxGeometry args={[0.62, 0.05, 0.05]} />} kleur={STAD.antenne} position={[0, 1.05, 0.52]} />
      {/* Kist achterop met lampen */}
      <D geo={<boxGeometry args={[0.36, 0.26, 0.3]} />} kleur={DIENST.romp} position={[0, 0.98, -0.72]} />
      <mesh position={[-0.09, 1.15, -0.72]}>
        <boxGeometry args={[0.12, 0.06, 0.1]} />
        <meshBasicMaterial color={DIENST.lamp} />
      </mesh>
      <mesh position={[0.09, 1.15, -0.72]}>
        <boxGeometry args={[0.12, 0.06, 0.1]} />
        <meshBasicMaterial color={DIENST.lamp2} />
      </mesh>
    </group>
  );
}

/** De pet, rond haar eigen midden: op het hoofd, of in de hand tijdens het rennen (16.2). */
function Pet() {
  return (
    <>
      <D geo={<cylinderGeometry args={[0.135, 0.135, 0.05, 14]} />} kleur={U.band} position-y={-0.03} />
      <D geo={<cylinderGeometry args={[0.19, 0.14, 0.08, 16]} />} kleur={U.pet} position={[0, 0.03, 0.01]} />
      <D geo={<boxGeometry args={[0.2, 0.02, 0.1]} />} kleur={U.riem} position={[0, -0.04, 0.16]} rotation-x={0.25} />
      <D geo={<boxGeometry args={[0.06, 0.06, 0.02]} />} kleur={U.goud} position={[0, 0.03, 0.18]} />
    </>
  );
}

function Figuur({ id, street }: { id: string; street: Street }) {
  const root = useRef<THREE.Group>(null);
  const lijf = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const beenL = useRef<THREE.Group>(null);
  const beenR = useRef<THREE.Group>(null);
  const stok = useRef<THREE.Group>(null);
  const petHoofd = useRef<THREE.Group>(null);
  const petHand = useRef<THREE.Group>(null);
  const scooter = useRef<THREE.Group>(null);
  const vorig = useRef<{ x: number; z: number; fase: number; v: number; h: Houding | null; stand: AgentStand; zietNiet: number } | null>(null);

  useFrame((_, dtRuw) => {
    const a = npc.agenten.find((b) => b.post.id === id);
    const r = root.current;
    if (!a || !r || !lijf.current) return;
    const dt = Math.min(0.1, dtRuw);
    const p = (vorig.current ??= { x: a.x, z: a.z, fase: 0, v: 0, h: null, stand: a.stand, zietNiet: a.zietNiet });
    // Het fluitje
    const moment = fluitMoment(p, a);
    if (moment) {
      const f = focus(game);
      speelFluitje(moment, Math.hypot(f.x - a.x, f.z - a.z));
    }
    p.stand = a.stand;
    p.zietNiet = a.zietNiet;
    // Snelheid en looppas
    const weg = Math.hypot(a.x - p.x, a.z - p.z);
    const v = dt > 0 ? Math.min(15, weg / dt) : 0;
    p.v += (v - p.v) * Math.min(1, dt * 8);
    p.fase += weg * (p.v > 3 ? 2.2 : 3.2);
    p.x = a.x;
    p.z = a.z;
    const doel = houding(a, p.fase, p.v);
    const k = Math.min(1, dt * VOLG);
    const h = (p.h ??= { ...doel, armL: [...doel.armL], armR: [...doel.armR] });
    const naar = (x: number, y: number) => x + (y - x) * k;
    h.lijfX = naar(h.lijfX, doel.lijfX);
    h.armL = [naar(h.armL[0], doel.armL[0]), naar(h.armL[1], doel.armL[1])];
    h.armR = [naar(h.armR[0], doel.armR[0]), naar(h.armR[1], doel.armR[1])];
    // Benen en zitten springen mee (op of af de scooter gaat in één keer)
    h.beenL = doel.zit ? doel.beenL : naar(h.beenL, doel.beenL);
    h.beenR = doel.zit ? doel.beenR : naar(h.beenR, doel.beenR);
    h.zit = doel.zit;

    r.position.set(a.x, 0, a.z);
    r.rotation.y = a.yaw;
    const heup = h.zit ? SEAT.y + 0.04 : HEUP + (p.v > 3 ? Math.abs(Math.sin(p.fase)) * 0.05 : 0);
    const zitZ = h.zit ? SEAT.z : 0;
    lijf.current.position.set(0, heup, zitZ);
    lijf.current.rotation.x = h.lijfX;
    armL.current?.rotation.set(h.armL[0], 0, h.armL[1]);
    armR.current?.rotation.set(h.armR[0], 0, h.armR[1]);
    beenL.current?.position.set(0.09, heup, zitZ);
    beenR.current?.position.set(-0.09, heup, zitZ);
    if (beenL.current) beenL.current.rotation.x = h.beenL;
    if (beenR.current) beenR.current.rotation.x = h.beenR;
    if (stok.current) stok.current.visible = (a.post.rol === 'verkeer' || a.post.rol === 'controle') && !a.opScooter;
    // Rennen met de pet in de hand (16.2)
    const inHand = a.stand === 'achtervolging' && !a.opScooter && p.v > 2;
    if (petHoofd.current) petHoofd.current.visible = !inHand;
    if (petHand.current) petHand.current.visible = inHand;
    // De dienstscooter: bij de post, of onder hem
    const s = scooter.current;
    if (s) {
      const w = scooterPlek(a, street);
      s.visible = w !== null;
      if (w) {
        s.position.set(w.x, 0, w.z);
        s.rotation.y = w.yaw;
      }
    }
  });

  const arm = (kant: 1 | -1, ref: React.Ref<THREE.Group>) => (
    <group ref={ref} position={[0.27 * kant, 0.62, 0]}>
      <D geo={<capsuleGeometry args={[0.075, 0.36, 4, 8]} />} kleur={U.bloes} position-y={-0.23} />
      {/* Witte manchet en hand */}
      <D geo={<cylinderGeometry args={[0.07, 0.075, 0.1, 10]} />} kleur={U.wit} position-y={-0.43} />
      <D geo={<sphereGeometry args={[0.058, 8, 6]} />} kleur={STAD.huid} position-y={-0.52} />
      {kant === 1 && (
        <group ref={petHand} position={[0.02, -0.62, 0.05]} rotation-x={Math.PI / 2} visible={false}>
          <Pet />
        </group>
      )}
      {kant === -1 && (
        // De stok van de verkeersagent: wit met rode ringen
        <group ref={stok} position={[0, -0.54, 0.05]} rotation-x={Math.PI / 2}>
          <D geo={<cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />} kleur={U.wit} position-y={0.22} />
          <D geo={<cylinderGeometry args={[0.027, 0.027, 0.07, 8]} />} kleur={U.band} position-y={0.12} />
          <D geo={<cylinderGeometry args={[0.027, 0.027, 0.07, 8]} />} kleur={U.band} position-y={0.32} />
        </group>
      )}
    </group>
  );
  const been = (kant: 1 | -1, ref: React.Ref<THREE.Group>) => (
    <group ref={ref} position={[0.09 * kant, HEUP, 0]}>
      <D geo={<capsuleGeometry args={[0.085, 0.46, 4, 8]} />} kleur={U.broek} position-y={-0.3} />
      <D geo={<boxGeometry args={[0.12, 0.08, 0.22]} />} kleur={U.schoen} position={[0, -0.58, 0.04]} />
    </group>
  );

  return (
    <>
      <group ref={root}>
        {been(1, beenL)}
        {been(-1, beenR)}
        <group ref={lijf} position-y={HEUP}>
          {/* Romp: olijfgroene bloes, riem met gesp */}
          <D geo={<capsuleGeometry args={[0.23, 0.36, 6, 12]} />} kleur={U.bloes} position-y={0.36} />
          <D geo={<boxGeometry args={[0.47, 0.07, 0.34]} />} kleur={U.riem} position-y={0.1} />
          <D geo={<boxGeometry args={[0.09, 0.06, 0.02]} />} kleur={U.goud} position={[0, 0.1, 0.175]} />
          {/* Schouderstukken en rode kraagspiegels */}
          <D geo={<boxGeometry args={[0.12, 0.03, 0.16]} />} kleur={U.goud} position={[0.19, 0.6, 0]} />
          <D geo={<boxGeometry args={[0.12, 0.03, 0.16]} />} kleur={U.goud} position={[-0.19, 0.6, 0]} />
          <D geo={<boxGeometry args={[0.07, 0.06, 0.03]} />} kleur={U.band} position={[0.07, 0.63, 0.16]} />
          <D geo={<boxGeometry args={[0.07, 0.06, 0.03]} />} kleur={U.band} position={[-0.07, 0.63, 0.16]} />
          {/* Het fluitje aan een wit koord */}
          <D geo={<boxGeometry args={[0.02, 0.26, 0.02]} />} kleur={U.wit} position={[-0.1, 0.5, 0.2]} rotation-z={0.35} />
          <D geo={<capsuleGeometry args={[0.025, 0.05, 4, 6]} />} kleur={U.fluit} position={[-0.14, 0.37, 0.23]} rotation-x={Math.PI / 2} />
          {arm(1, armL)}
          {arm(-1, armR)}
          {/* Hoofd en pet: brede platte bol, rode band, klep en goud insigne */}
          <D geo={<sphereGeometry args={[0.125, 16, 12]} />} kleur={STAD.huid} position-y={0.82} />
          <D geo={<sphereGeometry args={[0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />} kleur={STAD.haar} position={[0, 0.84, -0.01]} />
          <group ref={petHoofd} position-y={0.95}>
            <Pet />
          </group>
        </group>
      </group>
      <Dienstscooter kant={scooter} />
    </>
  );
}

/** De controlepost (16.1, voorstel): twee rood-witte hekken die de rijweg tot een sluis versmallen, met kegels. */
const HEK = { lengte: 0.38, hoogte: 0.95, strepen: 5 };
function Controlepost({ street }: { street: Street }) {
  const s = useGameValue(() => npc.controle?.s ?? null);
  if (s === null) return null;
  const f = street.frameAt(s);
  const yaw = Math.atan2(f.tx, f.tz);
  const breed = street.halfRoad * 2 * HEK.lengte;
  const hekken = [-1, 1].map((kant) => {
    const [x, z] = street.pointAt(s, kant * (street.halfRoad - breed / 2));
    return { kant, x, z };
  });
  return (
    <>
      {hekken.map(({ kant, x, z }) => (
        <group key={kant} position={[x, 0, z]} rotation-y={yaw}>
          {/* Twee poten en een gestreepte balk dwars over de rijweg */}
          {[-1, 1].map((p) => (
            <D key={p} geo={<boxGeometry args={[0.06, HEK.hoogte, 0.35]} />} kleur={U.riem} position={[(p * breed) / 2, HEK.hoogte / 2, 0]} />
          ))}
          {Array.from({ length: HEK.strepen }, (_, i) => (
            <D
              key={i}
              geo={<boxGeometry args={[breed / HEK.strepen, 0.16, 0.05]} />}
              kleur={i % 2 ? U.wit : U.band}
              position={[-breed / 2 + (breed / HEK.strepen) * (i + 0.5), HEK.hoogte - 0.12, 0]}
            />
          ))}
          {/* Een kegel aan de open kant */}
          <D geo={<coneGeometry args={[0.16, 0.5, 10]} />} kleur={DIENST.lamp} position={[(-kant * breed) / 2 - kant * 0.45, 0.25, 1.2]} />
        </group>
      ))}
    </>
  );
}

/** Alle straatagenten van nu (`npc.agenten`), en de controlepost als die er staat. */
export function Agenten({ layout }: { layout: Layout }) {
  const ids = useGameValue(() => npc.agenten.map((a) => a.post.id).join(','));
  return (
    <>
      <Controlepost street={layout.street} />
      {ids
        .split(',')
        .filter(Boolean)
        .map((id) => (
          <Figuur key={id} id={id} street={layout.street} />
        ))}
    </>
  );
}
