import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useStore } from "../state/store";

function ArtifactModel({ id, animate }) {
  const group = useRef();
  const wheel = useRef();

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    if (!animate) return;
    if (group.current) group.current.rotation.y += dt * 0.42;
    if (wheel.current) wheel.current.rotation.z -= dt * 0.9;
  });

  return (
    <group ref={group}>
      {id === "tbm" && (
        <group>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.92, 0.92, 1.4, 24]} />
            <meshStandardMaterial color="#585a5e" metalness={0.7} roughness={0.4} />
          </mesh>
          <group ref={wheel} position={[0, 0, 0.74]}>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.98, 0.98, 0.12, 24]} />
              <meshStandardMaterial color="#1c1b18" metalness={0.8} roughness={0.35} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh key={i} rotation-z={(i * Math.PI) / 3} position={[0, 0, 0.08]}>
                <boxGeometry args={[1.82, 0.1, 0.06]} />
                <meshStandardMaterial color="#c8361b" metalness={0.4} roughness={0.45} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {id === "chalk" && (
        <group rotation-z={0.22}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.75, 0.75, 0.45, 24]} />
            <meshStandardMaterial color="#7d786a" roughness={0.95} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.75, 0.75, 0.75, 24]} />
            <meshStandardMaterial color="#7e9492" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.62, 0]}>
            <cylinderGeometry args={[0.75, 0.75, 0.4, 24]} />
            <meshStandardMaterial color="#b39a6b" roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.05, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.2, 0.2, 1.56, 16]} />
            <meshStandardMaterial color="#c8361b" roughness={0.45} />
          </mesh>
        </group>
      )}

      {id === "catenary" && (
        <group>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.9, 0.14, 0.18]} />
            <meshStandardMaterial color="#8d9297" metalness={0.85} roughness={0.3} />
          </mesh>
          {[-0.45, -0.15, 0.15, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.55, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.14, 0.14, 0.06, 16]} />
              <meshStandardMaterial color="#2a2b2d" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, -0.35, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 12]} />
            <meshStandardMaterial color="#b8763e" metalness={0.9} roughness={0.25} />
          </mesh>
          {[-0.6, 0, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.1, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
              <meshStandardMaterial color="#c8361b" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      )}

      {id === "cross-passage" && (
        <group>
          <mesh>
            <boxGeometry args={[1.35, 1.85, 0.22]} />
            <meshStandardMaterial color="#8b8e90" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.05, 0.06]}>
            <boxGeometry args={[1.05, 1.6, 0.18]} />
            <meshStandardMaterial color="#2d3a36" metalness={0.55} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.12, 0.18]}>
            <boxGeometry args={[0.8, 0.07, 0.06]} />
            <meshStandardMaterial color="#e0e2e4" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.08, 0.12]}>
            <boxGeometry args={[0.72, 0.26, 0.08]} />
            <meshStandardMaterial color="#1f6b48" emissive="#1f6b48" emissiveIntensity={1.4} />
          </mesh>
        </group>
      )}

      {id === "breakthrough" && (
        <group>
          <mesh position={[-0.56, 0, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.52, 0.52, 0.95, 20, 1, true]} />
            <meshStandardMaterial color="#686660" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.56, 0, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.52, 0.52, 0.95, 20, 1, true]} />
            <meshStandardMaterial color="#686660" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[0.55, 0.09, 12, 24]} />
            <meshStandardMaterial color="#c8361b" roughness={0.45} />
          </mesh>
        </group>
      )}

      {id === "piston-duct" && (
        <group>
          <mesh position={[-0.75, -0.35, 0]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.42, 0.42, 1.2, 20, 1, true]} />
            <meshStandardMaterial color="#585650" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.75, -0.35, 0]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.42, 0.42, 1.2, 20, 1, true]} />
            <meshStandardMaterial color="#585650" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <torusGeometry args={[0.76, 0.16, 14, 28, Math.PI]} />
            <meshStandardMaterial color="#c8361b" roughness={0.5} />
          </mesh>
        </group>
      )}

      {id === "cooling" && (
        <group>
          {[-0.35, 0.35].map((y, idx) => (
            <mesh key={y} position={[0, y, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.24, 0.24, 2.0, 20]} />
              <meshStandardMaterial color={idx === 0 ? "#2e6d56" : "#405868"} metalness={0.45} roughness={0.4} />
            </mesh>
          ))}
          {[-0.6, 0, 0.6].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <boxGeometry args={[0.14, 1.05, 0.62]} />
              <meshStandardMaterial color="#1c1b18" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}

      {id === "opening" && (
        <group>
          <mesh position={[0, -0.65, 0]}>
            <boxGeometry args={[2.0, 0.22, 1.2]} />
            <meshStandardMaterial color="#b39a6b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <torusGeometry args={[0.72, 0.12, 14, 32, Math.PI]} />
            <meshStandardMaterial color="#1c1b18" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.2, 0.14]}>
            <boxGeometry args={[1.6, 0.16, 0.06]} />
            <meshStandardMaterial color="#c8361b" roughness={0.4} />
          </mesh>
          {[-0.35, 0.35].map((x) => (
            <mesh key={x} position={[x, -0.46, 0]} rotation-x={Math.PI / 2}>
              <boxGeometry args={[0.07, 1.15, 0.12]} />
              <meshStandardMaterial color="#9ea4a9" metalness={0.9} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

export function SpecimenViewer3D({ id }) {
  const reducedMotion = useReducedMotion();
  const dark = useStore((s) => s.theme === "dark");
  return (
    <div className="specimen-3d">
      <Canvas dpr={[1, 1.5]} camera={{ position: [2.2, 1.2, 2.5], fov: 38 }} gl={{ antialias: true }}>
        <color attach="background" args={[dark ? "#171c1a" : "#ece8de"]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 4]} intensity={1.35} color="#fff7ea" />
        <directionalLight position={[-4, -2, -3]} intensity={0.45} color="#9ec1cf" />
        <ArtifactModel id={id} animate={!reducedMotion} />
        <OrbitControls enablePan={false} enableZoom={false} />
      </Canvas>
    </div>
  );
}

export default SpecimenViewer3D;
