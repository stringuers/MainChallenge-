import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getState } from "../state/store";
import { LAMP_SPACING, TUNNEL_IN, TUNNEL_OUT, wallX } from "./constants";

const POOL = 5;
const OUTSIDE_BG = new THREE.Color("#c4c9c0"); // overcast Strait of Dover sky
const INSIDE_BG = new THREE.Color("#080c0b");

/** 0 deep inside the tunnel, 1 in the open air, blended over 40 m at each portal. */
export function outsideFactor(z, length) {
  const inZ = -TUNNEL_IN * length;
  const outZ = -TUNNEL_OUT * length;
  const blend = 42;
  const fromIn = THREE.MathUtils.clamp((z - inZ) / blend + 0.5, 0, 1);
  const fromOut = THREE.MathUtils.clamp((outZ - z) / blend + 0.5, 0, 1);
  return Math.max(fromIn, fromOut);
}

export function TunnelLighting({ cameraZ, length, reducedMotion }) {
  const scene = useThree((state) => state.scene);
  const pool = useRef([]);
  const bouncePool = useRef([]);
  const sun = useRef();
  const hemi = useRef();
  const headlight = useRef();
  const target = useMemo(() => new THREE.Object3D(), []);
  const background = useMemo(() => new THREE.Color(), []);
  const lampX = -wallX(1.7) + 0.5;
  const bounceX = wallX(0.4) - 1.1;

  useFrame((state) => {
    const z = cameraZ.current;
    const outside = outsideFactor(z, length);

    background.copy(INSIDE_BG).lerp(OUTSIDE_BG, outside);
    scene.background = background;
    if (scene.fog) {
      scene.fog.color.copy(background);
      scene.fog.near = THREE.MathUtils.lerp(10, 65, outside);
      scene.fog.far = THREE.MathUtils.lerp(175, 620, outside);
    }

    sun.current.intensity = 2.4 * outside;
    hemi.current.intensity = THREE.MathUtils.lerp(0.16, 1.15, outside);

    // Subtle turbulence electrical dip during Event 1 (no harsh strobe)
    let dip = 1;
    if (!reducedMotion) {
      const sinceShake = Date.now() - getState().ui.shakeAt;
      if (sinceShake >= 0 && sinceShake < 1400) {
        dip = 0.9 + 0.1 * Math.sin(state.clock.elapsedTime * 18);
      }
    }

    const firstLamp = Math.ceil(z / LAMP_SPACING) * LAMP_SPACING + LAMP_SPACING;
    pool.current.forEach((light, index) => {
      if (!light) return;
      light.position.set(lampX, 1.5, firstLamp - index * LAMP_SPACING);
      light.intensity = 9.5 * (1 - outside) * dip;
    });

    // Subtle cool-slate bounce lights so right-wall utility trays, cabinets & PK markers remain legible
    bouncePool.current.forEach((light, index) => {
      if (!light) return;
      light.position.set(bounceX, 0.2, firstLamp - index * LAMP_SPACING * 1.5);
      light.intensity = 2.8 * (1 - outside) * dip;
    });

    headlight.current.position.set(0, -0.1, z - 1.8);
    target.position.set(0, -1.5, z - 44);
    headlight.current.intensity = 65 * (1 - outside * 0.72);
  });

  return (
    <>
      <fog attach="fog" args={["#080c0b", 10, 175]} />
      <hemisphereLight ref={hemi} args={["#d2dad7", "#3f3b34", 0.16]} />
      <directionalLight ref={sun} position={[35, 65, 25]} color="#fff5e2" intensity={0} />
      {Array.from({ length: POOL }, (_, index) => (
        <pointLight key={index} ref={(el) => (pool.current[index] = el)} color="#e4edf6" distance={17} decay={1.55} intensity={0} />
      ))}
      {[0, 1, 2].map((index) => (
        <pointLight key={`b-${index}`} ref={(el) => (bouncePool.current[index] = el)} color="#a4b4be" distance={14} decay={1.8} intensity={0} />
      ))}
      <primitive object={target} />
      <spotLight ref={headlight} target={target} color="#edf4ff" angle={0.44} penumbra={0.82} distance={96} decay={1.2} intensity={0} />
    </>
  );
}
