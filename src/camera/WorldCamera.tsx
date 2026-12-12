import { useFrame, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';
import { focus, game } from '../game/state';
import { tuning } from '../core/tuning';
import { cutUniforms } from '../world/cutaway';

/**
 * Wereldcamera (1.1 en 4.1): orthografisch, schuin vanuit het zuiden, draait nooit mee.
 * Volgt de speler met een kleine vertraging, kijkt op de scooter vooruit in de rijrichting
 * en zoomt licht uit bij snelheid. Alle waarden staan in `tuning` (testpaneel).
 */
const AFSTAND = 80; // bij een orthografische camera alleen voor clipping
/** Kijkpunt iets ten noorden van de speler, zodat je meer van de gevels ziet (voorstel). */
export const KIJK_NOORD_M = 2;

/** Richting van doel naar camera voor een helling in graden. */
export function cameraRichting(graden: number, out = new THREE.Vector3()) {
  const a = THREE.MathUtils.degToRad(graden);
  return out.set(0, Math.sin(a), Math.cos(a));
}

/** Startwaarde voor de doorkijk-shader. */
export const CAMERA_RICHTING = cameraRichting(55);

/**
 * Tijdens een gesprek (7.2) kadert de camera beide sprekers: het midden tussen hen, iets naar
 * het zuiden geschoven zodat ze boven het tekstvak staan, en wat dichterbij (voorstel).
 */
export const KADER_ZUID_M = 2.6;
export const KADER_BREEDTE = 24;

const dir = new THREE.Vector3();
const kijk = new THREE.Vector3();

export function WorldCamera() {
  const cam = useRef<THREE.OrthographicCamera>(null);
  const size = useThree((s) => s.size);
  const st = useRef({ x: 0, z: 0, breedte: 30, init: false });

  useFrame((_, dtRaw) => {
    const c = cam.current;
    if (!c) return;
    const dt = Math.min(dtRaw, 0.1);
    const f = focus(game);
    const s = st.current;

    // Vooruitkijken op de scooter, evenredig met de snelheid
    let ax = 0, az = 0, v = 0;
    if (game.mode === 'rijden') {
      v = Math.max(0, game.scooter.speed) / Math.max(1, tuning.topsnelheid);
      ax = Math.sin(game.scooter.yaw) * tuning.vooruitkijken * v;
      az = Math.cos(game.scooter.yaw) * tuning.vooruitkijken * v;
    }
    let tx = f.x + ax, tz = f.z + az + (game.cine?.zuid ?? 0);
    const m = game.gesprekMet;
    if (m) {
      tx = (f.x + m.x) / 2;
      tz = (f.z + m.z) / 2 + KADER_ZUID_M;
    }
    const sprong = Math.hypot(tx - s.x, tz - s.z) > 25;
    if (!s.init || sprong) {
      s.x = tx; s.z = tz; s.init = true;
    } else {
      const k = 1 - Math.exp(-dt / Math.max(0.01, tuning.cameraVertraging));
      s.x += (tx - s.x) * k;
      s.z += (tz - s.z) * k;
    }
    // De speler mag nooit uit beeld: begrens de achterstand tot een derde van het beeld.
    const maxOff = s.breedte / 3;
    const ox = f.x - s.x, oz = f.z - s.z;
    const off = Math.hypot(ox, oz);
    if (off > maxOff) {
      s.x += ox * (1 - maxOff / off);
      s.z += oz * (1 - maxOff / off);
    }
    // Zoom: van zichtMin naar zichtMax bij topsnelheid, rustiger dan het volgen
    const doel = game.cine ? game.cine.breedte : m ? KADER_BREEDTE : tuning.zichtMin + (tuning.zichtMax - tuning.zichtMin) * v;
    s.breedte += (doel - s.breedte) * (1 - Math.exp(-dt / 0.6));

    const halfW = s.breedte / 2;
    const halfH = halfW * (size.height / size.width);
    c.left = -halfW; c.right = halfW; c.top = halfH; c.bottom = -halfH;
    c.zoom = 1; c.near = 0.1; c.far = AFSTAND * 3;
    c.updateProjectionMatrix();

    cameraRichting(game.cine?.helling ?? tuning.cameraHelling, dir);
    cutUniforms.uCutDir.value.copy(dir);
    kijk.set(s.x, 0, s.z - KIJK_NOORD_M);
    c.position.copy(kijk).addScaledVector(dir, AFSTAND);
    c.lookAt(kijk);
  });

  return <OrthographicCamera ref={cam} makeDefault position={[0, 60, 40]} />;
}
