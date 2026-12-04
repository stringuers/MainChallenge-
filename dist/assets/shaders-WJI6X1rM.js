import{Pt as e,g as t}from"./three.module-BkAJAjCA.js";function n(){return new e({transparent:!0,uniforms:{uTime:{value:0},uDeep:{value:new t(`#2c4c57`)},uShallow:{value:new t(`#4e7682`)},uFoam:{value:new t(`#dce5e2`)}},vertexShader:`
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
    `,fragmentShader:`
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
    `})}export{n as t};