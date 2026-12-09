import { useFrame, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

/** Stijlbijbel 1.1 – waarden zijn een voorstel en worden in de stijltest bijgesteld. */
export const CAMERA_HELLING_GRADEN = 55; // hoek tussen kijkrichting en de grond
export const ZICHT_BREEDTE_M = 30; // meter straat in de breedte (liggend scherm)
const AFSTAND = 80;
/** Kijkpunt iets ten noorden van de speler, zodat je meer van de gevels ziet (voorstel). */
export const KIJK_NOORD_M = 2; // afstand tot het doel; bij een orthografische camera alleen voor clipping

/** Richting van doel naar camera: naar het zuiden (+z) en omhoog. Het noorden (−z) blijft boven. */
export const CAMERA_RICHTING = new THREE.Vector3(
  0,
  Math.sin(THREE.MathUtils.degToRad(CAMERA_HELLING_GRADEN)),
  Math.cos(THREE.MathUtils.degToRad(CAMERA_HELLING_GRADEN)),
);

const kijk = new THREE.Vector3();

type Props = { target: React.RefObject<THREE.Vector3 | null> };

/**
 * Orthografische wereldcamera. Draait nooit; volgt alleen het doel (de speler).
 * De breedte van het beeld is altijd ZICHT_BREEDTE_M meter, ongeacht het scherm.
 */
export function WorldCamera({ target }: Props) {
  const cam = useRef<THREE.OrthographicCamera>(null);
  const size = useThree((s) => s.size);

  useLayoutEffect(() => {
    const c = cam.current;
    if (!c) return;
    const halfW = ZICHT_BREEDTE_M / 2;
    const halfH = halfW * (size.height / size.width);
    c.left = -halfW;
    c.right = halfW;
    c.top = halfH;
    c.bottom = -halfH;
    c.zoom = 1;
    c.near = 0.1;
    c.far = AFSTAND * 3;
    c.updateProjectionMatrix();
  }, [size.width, size.height]);

  useFrame(() => {
    const c = cam.current;
    const t = target.current;
    if (!c || !t) return;
    kijk.copy(t);
    kijk.z -= KIJK_NOORD_M;
    c.position.copy(kijk).addScaledVector(CAMERA_RICHTING, AFSTAND);
    c.lookAt(kijk);
  });

  return <OrthographicCamera ref={cam} makeDefault position={[0, 60, 40]} />;
}
