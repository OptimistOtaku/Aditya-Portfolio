import * as THREE from 'three';

export function createSurfaceUniforms() {
  return {
    uHeadX: { value: -40 }, uProgress: { value: 0 },
    uWake: { value: 0 }, uScale: { value: 1 },
    uCrest: { value: 10 }, uBreachSpan: { value: 13 },
  };
}
export type SurfaceUniforms = ReturnType<typeof createSurfaceUniforms>;

export const surfaceGLSL = /* glsl */ `
uniform float uHeadX;
uniform float uProgress;
uniform float uWake;
uniform float uScale;
uniform float uCrest;
uniform float uBreachSpan;
float pathZ(float x) { return -12.0 + 6.4 * uScale * atan((x - uCrest) / (3.4 * uScale)) + x * 0.09; }
float duneHeight(vec2 p) {
  return sin(p.x * 0.075 + p.y * 0.11) * 0.7
    + cos(p.x * 0.12 - p.y * 0.09) * 0.4;
}
float sandHeight(vec2 p) {
  float behind = (uHeadX - p.x) / uScale;
  float side = abs(p.y - pathZ(p.x)) / uScale;
  float trail = smoothstep(-1.0, 2.0, behind) * (1.0 - smoothstep(24.0, 34.0, behind));
  float flank = side - (1.3 + max(behind, 0.0) * 0.17);
  float shoulders = exp(-flank * flank / 3.8) * trail;
  vec2 pressure = vec2((behind - 0.8) / 2.2, side / 2.4);
  float bow = exp(-dot(pressure, pressure));
  float rolling = sin(behind * 2.3 - side * 2.0 - uProgress * 18.0) * 0.11;
  float wake = shoulders * (0.68 + rolling * 0.3) + bow * 0.82;
  return duneHeight(p) + wake * uWake * uScale;
}
float breachLift(float x) {
  float t = clamp((x - uCrest) / uBreachSpan, -1.0, 1.0);
  float arch = 1.0 - t * t;
  return 8.6 * arch * arch * uScale;
}
vec3 wormCenter(float x) {
  float z = pathZ(x);
  return vec3(x, duneHeight(vec2(x, z)) - 2.85 * uScale + breachLift(x), z);
}
mat3 wormFrame(float x) {
  vec3 tangent = normalize(wormCenter(x + 0.08) - wormCenter(x - 0.08));
  vec3 right = normalize(cross(tangent, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, tangent);
  return mat3(tangent, up, right);
}
`;

export function deformTerrain(material: THREE.MeshStandardMaterial, uniforms: SurfaceUniforms) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${surfaceGLSL}\nvarying vec2 vSandPoint; varying float vContact;`)
      .replace('#include <beginnormal_vertex>', `
        float e = 0.18;
        float dx = sandHeight(position.xz + vec2(e, 0.0)) - sandHeight(position.xz - vec2(e, 0.0));
        float dz = sandHeight(position.xz + vec2(0.0, e)) - sandHeight(position.xz - vec2(0.0, e));
        vec3 objectNormal = normalize(vec3(-dx, 2.0 * e, -dz));
      `)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, sandHeight(position.xz), position.z); vSandPoint = position.xz;
        vec2 offset = vec2((position.x - uHeadX) / uScale, (position.z - pathZ(position.x)) / uScale);
        float span = smoothstep(-19.0, -12.0, offset.x) * (1.0 - smoothstep(0.0, 2.3, offset.x));
        vContact = uWake * span * smoothstep(0.2, 3.0, breachLift(position.x) / uScale)
          * exp(-offset.y * offset.y * 0.085);`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vSandPoint; varying float vContact;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float grain = fract(sin(dot(floor(vSandPoint * 22.0), vec2(127.1, 311.7))) * 43758.5453);
        diffuseColor.rgb *= (0.94 + grain * 0.12) * (1.0 - 0.72 * vContact);
      `);
  };
  material.customProgramCacheKey = () => 'arrakis-sand-wake-2';
}

export function deformWorm(material: THREE.Material, uniforms: SurfaceUniforms) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${surfaceGLSL}
      varying vec3 vShell;`)
      .replace('#include <beginnormal_vertex>', `
        float wormX = position.x * uScale + uHeadX;
        vec3 center = wormCenter(wormX);
        mat3 frame = wormFrame(wormX);
        vec3 objectNormal = frame * normal;
      `)
      .replace('#include <begin_vertex>', 'vShell = position; vec3 transformed = center + frame * vec3(0.0, position.yz * uScale);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vShell;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        #ifdef USE_COLOR
          float angle = atan(vShell.z, vShell.y);
          float band = fract(-vShell.x * 1.67 + 0.09 * sin(angle * 5.0) + 0.04 * sin(angle * 17.0));
          float scales = smoothstep(0.0, 0.16, band) * (1.0 - smoothstep(0.3, 1.0, band));
          float grain = fract(sin(dot(floor(vShell * 24.0), vec3(3.1, 41.7, 37.2))) * 43758.545);
          diffuseColor.rgb *= mix(1.0, 0.4 + scales + grain * 0.42, smoothstep(0.35, 1.6, -vShell.x));
        #endif
      `);
  };
  material.customProgramCacheKey = () => 'arrakis-breaching-worm-1';
}
