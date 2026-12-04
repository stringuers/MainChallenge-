import * as THREE from "three";

/** Soft GLSL light cone beneath tunnel LED luminaires (no expensive raymarching). */
export function createLightConeMaterial(color = "#dbe7f3") {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 0.16 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying float vDist;
      void main() {
        float vertical = pow(clamp(vUv.y, 0.0, 1.0), 1.6);
        float radial = smoothstep(0.0, 0.35, sin(vUv.x * 3.14159265));
        float distFade = smoothstep(140.0, 18.0, vDist);
        float alpha = vertical * radial * distFade * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

/** Animated Channel water GLSL material for the 3D diorama & Strait of Dover flyover. */
export function createWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#2c4c57") },
      uShallow: { value: new THREE.Color("#4e7682") },
      uFoam: { value: new THREE.Color("#dce5e2") },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 1.4 + uTime * 1.1) * 0.045 + cos(p.z * 1.9 - uTime * 0.85) * 0.035;
        p.y += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float crest = smoothstep(0.02, 0.075, vWave);
        vec3 col = mix(uDeep, uShallow, 0.45 + 0.55 * vUv.y);
        col = mix(col, uFoam, crest * 0.35);
        gl_FragColor = vec4(col, 0.78);
      }
    `,
  });
}

/** Engineering blueprint pulse shader for interactive 3D assembly slots. */
export function createBlueprintSlotMaterial(color = "#c8361b") {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uActive: { value: 0.4 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uActive;
      varying vec2 vUv;
      void main() {
        float stripe = step(0.5, fract((vUv.x + vUv.y) * 6.0 - uTime * 0.6));
        float pulse = 0.65 + 0.35 * sin(uTime * 3.2);
        float alpha = mix(0.28, 0.72, stripe) * pulse * uActive;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
