import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DISCOVERIES } from "../data/discoveries";
import { inspect } from "../state/journey";
import { useStore } from "../state/store";
import { wallX } from "./constants";

export function beaconPosition(discovery, length) {
  const z = -discovery.at * length;
  if (discovery.side === "top") return new THREE.Vector3(0.9, 2.9, z);
  const y = 0.4;
  const x = wallX(y) - 0.38;
  return new THREE.Vector3(discovery.side === "left" ? -x : x, y, z);
}

/** Multi-part railway surveyor inspection beacons along the tunnel. */
export function Beacons({ cameraZ, length, animate }) {
  const found = useStore((s) => s.games.found);
  const groups = useRef([]);
  const outerRings = useRef([]);
  const [hovered, setHovered] = useState(null);
  const positions = useMemo(() => DISCOVERIES.map((d) => beaconPosition(d, length)), [length]);
  const materials = useMemo(
    () => ({
      core: new THREE.MeshStandardMaterial({ color: "#ff5a36", emissive: "#ff4a26", emissiveIntensity: 3.1 }),
      ring: new THREE.MeshStandardMaterial({ color: "#f3efe4", emissive: "#f3efe4", emissiveIntensity: 1.15 }),
      bracket: new THREE.MeshStandardMaterial({ color: "#2c2e30", metalness: 0.75, roughness: 0.35 }),
      done: new THREE.MeshStandardMaterial({ color: "#7f7c74", roughness: 0.6, metalness: 0.2 }),
    }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    groups.current.forEach((group, index) => {
      if (!group) return;
      const distance = Math.abs(positions[index].z - cameraZ.current);
      group.visible = distance < 260;
      const base = hovered === index ? 1.24 : 1;
      const pulse = animate ? base * (1 + Math.sin(t * 3 + index) * 0.1) : base;
      group.scale.setScalar(pulse);
      const outer = outerRings.current[index];
      if (outer && animate) outer.rotation.z = t * 1.1 + index;
    });
  });

  return DISCOVERIES.map((discovery, index) => {
    const isFound = found.includes(discovery.id);
    const armOffset = discovery.side === "left" ? -0.18 : discovery.side === "right" ? 0.18 : 0;
    return (
      <group
        key={discovery.id}
        ref={(el) => (groups.current[index] = el)}
        position={positions[index]}
        onClick={(event) => {
          event.stopPropagation();
          inspect(discovery.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(index);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(null);
          document.body.style.cursor = "";
        }}
      >
        <mesh material={isFound ? materials.done : materials.core}>
          <octahedronGeometry args={[0.14, 1]} />
        </mesh>
        <mesh material={isFound ? materials.done : materials.ring} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.31, 0.028, 8, 36]} />
        </mesh>
        <mesh ref={(el) => (outerRings.current[index] = el)} material={isFound ? materials.done : materials.core}>
          <torusGeometry args={[0.42, 0.015, 6, 36, Math.PI * 1.35]} />
        </mesh>
        {armOffset !== 0 && (
          <mesh material={materials.bracket} position={[armOffset, 0, 0]}>
            <boxGeometry args={[0.36, 0.05, 0.05]} />
          </mesh>
        )}
        {/* generous tap target */}
        <mesh visible={false}>
          <sphereGeometry args={[0.85, 8, 6]} />
        </mesh>
      </group>
    );
  });
}
