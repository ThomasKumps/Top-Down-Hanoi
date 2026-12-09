import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { focus, game } from '../game/state';
import { uur } from '../game/clock';
import type { WorldSettings } from '../core/settings';
import { PALETTE } from '../core/palette';
import { withCutaway } from './cutaway';
import { lichtOp } from './sky';
import { dichtstbij, type Kandidaat, type Vlek } from './glow';

/** Sterkte van alle gloed samen; volgt het lampniveau vloeiend (niet in stappen). */
/** uNat: hoe nat de straat is (weerspiegelingen). */
export const glowUniform = { uGlow: { value: 0 }, uNat: { value: 0 } };

/**
 * Materiaal zonder textuur: de zachte rand komt uit de vorm zelf.
 *  - 'bol': een bol die naar de rand toe doorzichtig wordt (normaal tegen de kijkrichting);
 *  - 'vlak': een plat vierkant op de grond met een ronde, zachte vlek.
 * Optellend (additive), zodat het licht oplicht en nooit afdekt.
 */
type Soort = 'bol' | 'vlak' | 'spiegel';

function glowMaterial(soort: Soort): THREE.Material {
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  if (soort === 'bol') withCutaway(mat);
  const cut = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (soort === 'bol') cut.call(mat, shader, renderer);
    Object.assign(shader.uniforms, glowUniform);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGlowN;\nvarying vec2 vGlowUv;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 gN = normal;
        #ifdef USE_INSTANCING
          gN = mat3(instanceMatrix) * gN;
        #endif
        vGlowN = normalize(normalMatrix * gN);
        vGlowUv = uv;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGlowN;\nvarying vec2 vGlowUv;\nuniform float uGlow;\nuniform float uNat;')
      .replace(
        '#include <alphamap_fragment>',
        `#include <alphamap_fragment>
        ${
          soort === 'bol'
            ? 'float g = pow(max(normalize(vGlowN).z, 0.0), 2.5) * 0.4;'
            : soort === 'vlak'
              ? 'float g = pow(max(1.0 - length(vGlowUv * 2.0 - 1.0), 0.0), 1.8) * 0.6;'
              : // Weerspiegeling: zacht in de breedte, lang uitlopend naar de camera; alleen als het nat is
                'vec2 q = vGlowUv * 2.0 - 1.0; float g = pow(max(1.0 - abs(q.x), 0.0), 2.0) * pow(max(1.0 - abs(q.y), 0.0), 1.2) * 0.7 * uNat;'
        }
        diffuseColor.rgb *= g * uGlow;
        diffuseColor.a = 1.0;`,
      );
  };
  mat.customProgramCacheKey = () => `gloed-${soort}`;
  return mat;
}

const BOL = new THREE.SphereGeometry(1, 16, 10);
const VLAK = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

export type GloedSoort = Soort;

export function Vlekken({ items, soort }: { items: readonly Vlek[]; soort: Soort }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(() => glowMaterial(soort), [soort]);
  useLayoutEffect(() => () => material.dispose(), [material]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4(), c = new THREE.Color();
    items.forEach((v, i) => {
      m.makeScale(v.r, v.r, v.rz ?? v.r).setPosition(v.x, soort === 'bol' ? v.y : 0.03 + (i % 7) * 0.002 + (soort === 'spiegel' ? 0.02 : 0), v.z);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(v.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items, soort]);
  if (!items.length) return null;
  return (
    <instancedMesh
      key={items.length}
      ref={ref}
      args={[soort === 'bol' ? BOL : VLAK, material, items.length]}
      frustumCulled={false}
      renderOrder={2}
    />
  );
}

/** Gloed en lichtvlekken; de sterkte volgt het uur vloeiend. */
export function Glow({
  gloed,
  vlekken,
  spiegels,
  tijd,
}: {
  gloed: readonly Vlek[];
  vlekken: readonly Vlek[];
  spiegels: readonly Vlek[];
  tijd: WorldSettings['tijd'];
}) {
  useFrame(() => {
    glowUniform.uNat.value = game.weer.nat;
    const l = tijd === 'klok' ? lichtOp(uur(game.clock)).lampen : tijd === 'nacht' ? 1 : 0;
    glowUniform.uGlow.value = Math.max(0, Math.min(1, (l - 0.2) / 0.6));
  });
  return (
    <>
      <Vlekken items={vlekken} soort="vlak" />
      <Vlekken items={spiegels} soort="spiegel" />
      <Vlekken items={gloed} soort="bol" />
    </>
  );
}

/** Hooguit zoveel echte lichtbronnen rond de speler (6.1, voorstel). De lichtvlek rond Đức telt mee. */
export const MAX_ECHTE_LICHTEN = 6;

/**
 * Een vaste set echte puntlichten die elk frame naar de dichtstbijzijnde kandidaten springen
 * (straatlampen, sleutelpanden) plus de koplamp van Đức. Het aantal lichten verandert nooit,
 * zodat three.js de shaders niet opnieuw hoeft te bouwen.
 */
export function EchteLichten({ kandidaten, extra, tijd }: { kandidaten: readonly Kandidaat[]; extra: number; tijd: WorldSettings['tijd'] }) {
  const n = Math.max(1, MAX_ECHTE_LICHTEN - 1 - extra);
  const refs = useRef<(THREE.PointLight | null)[]>([]);
  const st = useRef({ tel: 0, koplamp: false });
  useFrame((_, dt) => {
    const lights = refs.current;
    const l = tijd === 'klok' ? lichtOp(uur(game.clock)).lampen : tijd === 'nacht' ? 1 : 0;
    const sterk = Math.max(0, Math.min(1, (l - 0.25) / 0.5));
    const koplamp = game.mode === 'rijden' && sterk > 0;
    // Koplamp van Đức: het eerste slot, elk frame bijgewerkt
    if (koplamp && lights[0]) {
      const s = game.scooter, L = lights[0];
      L.position.set(s.x + Math.sin(s.yaw) * 3, 1.0, s.z + Math.cos(s.yaw) * 3);
      L.color.set(PALETTE.westerlingen.hoofd);
      L.intensity = 10 * sterk;
      L.distance = 9;
    }
    // De rest herschikken: vier keer per seconde is genoeg
    st.current.tel -= dt;
    if (st.current.tel > 0 && koplamp === st.current.koplamp) return;
    st.current.tel = 0.25;
    st.current.koplamp = koplamp;
    const eerste = koplamp ? 1 : 0;
    const t = focus(game);
    const kies = dichtstbij(kandidaten, t.x, t.z, n - eerste);
    for (let i = eerste; i < n; i++) {
      const L = lights[i];
      if (!L) continue;
      const k = kies[i - eerste];
      if (!k || sterk === 0) {
        L.intensity = 0;
        continue;
      }
      L.position.set(k.x, k.y, k.z);
      L.color.set(k.c);
      L.intensity = k.sterkte * sterk;
      L.distance = k.bereik;
    }
  });
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <pointLight key={i} ref={(el) => void (refs.current[i] = el)} intensity={0} distance={8} decay={1.5} />
      ))}
    </>
  );
}
