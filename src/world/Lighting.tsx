import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PALETTE } from '../core/palette';
import { focus, game } from '../game/state';
import { uur } from '../game/clock';
import type { WorldSettings } from '../core/settings';
import { lichtOp, metWeer, schaduwen } from './sky';

/** Uur dat het licht bepaalt: de klok, of vast gezet in het testpaneel. */
export function lichtUur(tijd: WorldSettings['tijd']): number {
  return tijd === 'dag' ? 12 : tijd === 'nacht' ? 22 : uur(game.clock);
}

const c = new THREE.Color();
/** Laagste zonnestand voor de lichtrichting (graden, voorstel): houdt de straat leesbaar. */
const ZON_MIN_HOOGTE = 22;

/**
 * Licht volgens de klok (6.1): zon, hemellicht, achtergrond en nevel volgen het uur geleidelijk.
 * Alles wordt per frame bijgewerkt zonder React-state. Lampen, ramen en borden schakelt
 * buildParts (via settings.lampen); 's nachts houdt een warme lichtvlek de speler leesbaar (1.7).
 */
export function Lighting({ tijd }: { tijd: WorldSettings['tijd'] }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.background = new THREE.Color(PALETTE.stad.basis);
    scene.fog = new THREE.Fog(PALETTE.stad.basis, 50, 1e5);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  useFrame(() => {
    const l = metWeer(lichtOp(lichtUur(tijd)), game.weer.bewolking);
    // Hoe donker het is voor de kijkers (hoofdstuk 10); volgt ook dag/nacht uit het testpaneel
    game.donker = lichtOp(lichtUur(tijd)).lampen;
    const t = focus(game);
    const s = sun.current, h = hemi.current, g = glow.current;
    if (!s || !h || !g) return;
    // Zonrichting uit hoogte en azimut (0 = oost, 180 = west; zuidelijke zon)
    // Lage zon: lange schaduwen, maar niet zo laag dat de hele straat in de schaduw valt
    const el = (Math.max(ZON_MIN_HOOGTE, l.zonHoogte) * Math.PI) / 180;
    const az = (l.zonAzimut * Math.PI) / 180;
    const dx = Math.cos(az) * Math.cos(el), dz = Math.sin(az) * Math.cos(el) * 0.6 + 0.3 * Math.cos(el);
    s.position.set(t.x + dx * 45, Math.sin(el) * 45, t.z + dz * 45);
    s.target.position.set(t.x, 0, t.z);
    s.target.updateMatrixWorld();
    s.color.set(l.zonKleur);
    s.intensity = l.zonSterkte;
    const sch = schaduwen(l);
    if (s.castShadow !== sch) s.castShadow = sch;
    h.color.set(l.luchtKleur);
    h.groundColor.set(l.grondKleur);
    h.intensity = l.hemiSterkte;
    // De achtergrond en nevel kunnen er het eerste frame nog niet zijn (useEffect komt later)
    if (!(scene.background instanceof THREE.Color) || !(scene.fog instanceof THREE.Fog)) return;
    scene.background.copy(c.set(l.achtergrond));
    const fog = scene.fog;
    fog.color.set(l.achtergrond);
    // Nevel: bij de camera-afstand (~85 m) mengt een deel nevel × 0,35 de luchtkleur in
    fog.near = 50;
    fog.far = l.nevel > 0.01 ? 50 + 35 / (l.nevel * 0.35) : 1e5;
    // Lichtvlek rond de speler: groeit mee met het donker
    g.position.set(t.x, 3, t.z + 1);
    g.intensity = 18 * Math.max(0, l.lampen - 0.3) / 0.7;
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={[PALETTE.westerlingen.hoofd, PALETTE.stad.basis, 1.0]} />
      <directionalLight
        ref={sun}
        intensity={2.4}
        color={PALETTE.westerlingen.hoofd}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-bias={-0.0008}
      />
      <pointLight ref={glow} intensity={0} distance={10} decay={1.6} color={PALETTE.familie.hoofd} />
    </>
  );
}
