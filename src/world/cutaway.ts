/**
 * Opengewerkt diorama. Met de camera schuin vanuit het zuiden (1.1) verbergen de panden aan
 * de zuidkant anders de straat en de speler. Twee regels laten fragmenten van gebouwen weg:
 *
 * 1. Straatsnede: volg de kijkstraal door het fragment tot op de grond. Valt die binnen de
 *    straatstrook (rijweg + stoepen), dan bedekt het fragment de straat en verdwijnt het.
 *    De panden aan de zuidkant lijken zo netjes doorgezaagd, als een diorama.
 * 2. Doorkijkgat: een cirkel rond de speler, voor plekken buiten de straatstrook.
 */
import * as THREE from 'three';
import { CAMERA_RICHTING } from '../camera/WorldCamera';

export const CUT_STRAAL_M = 3.6; // voorstel

export const MAX_LIJNPUNTEN = 16;

export const cutUniforms = {
  uCutCenter: { value: new THREE.Vector3(0, 1, 0) },
  uCutDir: { value: CAMERA_RICHTING.clone() },
  uCutRadius: { value: CUT_STRAAL_M },
  /** Straatas als punten (x, z), gesorteerd van west naar oost. */
  uLine: { value: Array.from({ length: MAX_LIJNPUNTEN }, () => new THREE.Vector2()) },
  uLineCount: { value: 0 },
  /** Halve breedte van de strook die vrij moet blijven. */
  uCorridor: { value: 0 },
};

/** Zet de straat waarboven de gebouwen opengewerkt worden. */
export function setCutStreet(points: readonly (readonly [number, number])[], halfWidth: number) {
  const n = Math.min(points.length, MAX_LIJNPUNTEN);
  for (let i = 0; i < n; i++) cutUniforms.uLine.value[i].set(points[i][0], points[i][1]);
  cutUniforms.uLineCount.value = n;
  cutUniforms.uCorridor.value = halfWidth;
}

export function withCutaway<T extends THREE.Material>(mat: T): T {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, cutUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCutWorld;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 cutWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          cutWp = instanceMatrix * cutWp;
        #endif
        vCutWorld = (modelMatrix * cutWp).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vCutWorld;
        uniform vec3 uCutCenter;
        uniform vec3 uCutDir;
        uniform float uCutRadius;
        uniform vec2 uLine[${MAX_LIJNPUNTEN}];
        uniform int uLineCount;
        uniform float uCorridor;
        // z van de straatas bij x (stuksgewijs lineair; de straat loopt van west naar oost)
        float cutLineZ(float x) {
          float z = uLine[0].y;
          for (int i = 1; i < ${MAX_LIJNPUNTEN}; i++) {
            if (i >= uLineCount) break;
            vec2 a = uLine[i - 1];
            vec2 b = uLine[i];
            if (x >= a.x) z = mix(a.y, b.y, clamp((x - a.x) / max(b.x - a.x, 0.001), 0.0, 1.0));
          }
          return z;
        }`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (uLineCount > 1 && vCutWorld.y > 0.05) {
          // Kijkstraal door het fragment tot op de grond (y = 0)
          vec3 g = vCutWorld - (vCutWorld.y / uCutDir.y) * uCutDir;
          if (abs(g.z - cutLineZ(g.x)) < uCorridor && g.z < vCutWorld.z) discard;
        }
        {
          vec3 v = vCutWorld - uCutCenter;
          float along = dot(v, uCutDir);
          if (along > 1.2) {
            float perp = length(v - along * uCutDir);
            float edge = smoothstep(uCutRadius - 1.0, uCutRadius, perp);
            float dither = fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25)) + 0.125);
            if (edge < dither) discard;
          }
        }`,
      );
  };
  mat.customProgramCacheKey = () => 'cutaway';
  return mat;
}
