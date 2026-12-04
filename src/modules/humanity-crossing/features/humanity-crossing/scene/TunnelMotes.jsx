import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CHUNK, CHUNKS, R } from "./constants";

const SPAN = CHUNK * CHUNKS;

/** Subtle airborne dust & moisture motes drifting through tunnel luminaires (off in reduced motion). */
export function TunnelMotes({ cameraZ, animate, count = 420 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * (R - 0.55);
      arr[i * 3] = Math.cos(a) * rad;
      arr[i * 3 + 1] = Math.max(-1.8, Math.sin(a) * rad);
      arr[i * 3 + 2] = -Math.random() * SPAN;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.z = Math.ceil(cameraZ.current / CHUNK) * CHUNK + CHUNK;
    if (animate) {
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.15) * 0.04;
    }
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.032}
        color="#d7e4ec"
        transparent
        opacity={0.35}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
