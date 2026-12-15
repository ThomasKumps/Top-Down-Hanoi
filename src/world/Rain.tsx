import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { createRng } from '../core/rng';
import { PALETTE, STAD } from '../core/palette';
import { focus, game } from '../game/state';
import type { Layout } from './generate';
import type { Street } from './street';
import { ribbon } from './StreetGround';
import { plasGroei, plassen, WATER_MAX } from './rain';
import { ngoPeil, steegRanden } from './ngo';

// Voorstel
/** Zoveel regenstrepen bij de zwaarste bui (hoge kwaliteit). */
export const MAX_DRUPPELS = 1400;
const VAK = { breed: 38, diep: 34, hoog: 22 }; // volume rond de speler waarin het regent (m)
const VAL_SNELHEID = 16; // m/s
const STREEP = 0.9; // lengte van een streep (m)
const JULI = 2;

/** Dunne, halfdoorzichtige blauwgrijze strepen (6.2). */
const REGENKLEUR = mix(PALETTE.familie.accent, PALETTE.ziekenhuis.basis, 0.35);
const PLASKLEUR = mix(STAD.asfalt, PALETTE.familie.accent, 0.5);
const WATERKLEUR = mix(PALETTE.familie.accent, STAD.asfalt, 0.4);

const regenUniforms = {
  uTijd: { value: 0 },
  uFocus: { value: new THREE.Vector2() },
};

/**
 * Vallende strepen. De posities staan vast in een attribuut; de vertex-shader laat ze vallen en
 * schuift het volume mee met de speler (modulo), dus er wordt per frame niets naar de GPU gestuurd.
 * De sterkte van de bui bepaalt hoeveel strepen er getekend worden.
 */
export function Regen({ kwaliteit = 1 }: { kwaliteit?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BoxGeometry(0.025, STREEP, 0.025);
    // Vaste startplekken uit een vaste reeks (geen Math.random in de wereld)
    const start = new Float32Array(MAX_DRUPPELS * 3);
    const volgende = createRng(0).fork('regen').next;
    for (let i = 0; i < MAX_DRUPPELS; i++) {
      start[i * 3] = volgende() * VAK.breed;
      start[i * 3 + 1] = volgende() * VAK.hoog;
      start[i * 3 + 2] = volgende() * VAK.diep;
    }
    g.setAttribute('aStart', new THREE.InstancedBufferAttribute(start, 3));
    const m = new THREE.MeshBasicMaterial({ color: REGENKLEUR, transparent: true, opacity: 0.4, depthWrite: false });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, regenUniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec3 aStart;
          uniform float uTijd;
          uniform vec2 uFocus;`,
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = vec3(position);
          float y = mod(aStart.y - uTijd * ${VAL_SNELHEID.toFixed(1)}, ${VAK.hoog.toFixed(1)});
          float x = uFocus.x + mod(aStart.x - uFocus.x, ${VAK.breed.toFixed(1)}) - ${(VAK.breed / 2).toFixed(1)};
          float z = uFocus.y + mod(aStart.z - uFocus.y, ${VAK.diep.toFixed(1)}) - ${(VAK.diep / 2).toFixed(1)};
          // Licht schuin, zoals regen in de wind
          transformed += vec3(x + y * 0.08, y, z);`,
        )
        // Geen instanceMatrix nodig: de positie komt helemaal uit aStart
        .replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);\ngl_Position = projectionMatrix * mvPosition;');
    };
    m.customProgramCacheKey = () => 'regen';
    return { geo: g, mat: m };
  }, []);
  useLayoutEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useFrame((_, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    regenUniforms.uTijd.value = (regenUniforms.uTijd.value + dt) % 1000;
    const f = focus(game);
    regenUniforms.uFocus.value.set(f.x, f.z);
    const n = Math.round(MAX_DRUPPELS * kwaliteit * game.weer.regen);
    mesh.count = n;
    mesh.visible = n > 0;
  });
  return <instancedMesh ref={ref} args={[geo, mat, MAX_DRUPPELS]} frustumCulled={false} renderOrder={3} />;
}

const PLAS_GEO = new THREE.CylinderGeometry(1, 1, 0.02, 20);

/** Plassen die groeien tijdens een bui en daarna langzaam opdrogen. */
export function Plassen({ layout }: { layout: Layout }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => plassen(layout.street, layout.seed), [layout]);
  const laatst = useRef(-1);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const { nat, zwaarte } = game.weer;
    const sleutel = Math.round(nat * 200) + zwaarte;
    if (sleutel === laatst.current) return;
    laatst.current = sleutel;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    let zichtbaar = 0;
    items.forEach((it, i) => {
      const g = plasGroei(it, nat, zwaarte);
      if (g > 0) zichtbaar++;
      m.compose(p.set(it.x, 0.012, it.z), q.setFromAxisAngle(up, it.yaw), s.set(Math.max(1e-3, it.r * g), 1, Math.max(1e-3, it.rz * g)));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = zichtbaar > 0;
  });
  return (
    <instancedMesh ref={ref} args={[PLAS_GEO, undefined, items.length]} frustumCulled={false} receiveShadow visible={false}>
      <meshStandardMaterial color={PLASKLEUR} roughness={0.06} metalness={0.35} />
    </instancedMesh>
  );
}

/** In juli lopen de laagste straten onder water bij zware regen (6.1). */
export function Water({ street }: { street: Street }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => ribbon(street, -street.frontage - 0.5, street.frontage + 0.5, 0), [street]);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const w = game.weer;
    const peil = street.def.laag && game.clock.maand === JULI ? WATER_MAX * w.nat * w.zwaarte : 0;
    mesh.visible = peil > 0.02;
    mesh.position.y = peil;
  });
  return (
    <mesh ref={ref} geometry={geo} visible={false} renderOrder={1}>
      <meshStandardMaterial color={WATERKLEUR} transparent opacity={0.7} roughness={0.08} metalness={0.2} depthWrite={false} />
    </mesh>
  );
}

/** De achtersteeg (17.1) staat bij zware regen onder water, elke maand: ze ligt lager dan de straat. */
export function NgoWater({ street }: { street: Street }) {
  const ref = useRef<THREE.Group>(null);
  const geos = useMemo(
    () =>
      (street.def.stegen ?? []).map((n) => {
        const { binnen, buiten } = steegRanden(n);
        const a = n.side * (street.frontage + binnen - 0.3), b = n.side * (street.frontage + buiten + 0.1);
        return ribbon(street, Math.min(a, b), Math.max(a, b), 0, n.s0 - n.breedte / 2, n.s1);
      }),
    [street],
  );
  useLayoutEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const peil = ngoPeil(game.weer);
    g.visible = peil > 0.01;
    g.position.y = 0.02 + peil;
  });
  if (!geos.length) return null;
  return (
    <group ref={ref} visible={false}>
      {geos.map((geo, i) => (
        <mesh key={i} geometry={geo} renderOrder={1}>
          <meshStandardMaterial color={WATERKLEUR} transparent opacity={0.72} roughness={0.06} metalness={0.25} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
