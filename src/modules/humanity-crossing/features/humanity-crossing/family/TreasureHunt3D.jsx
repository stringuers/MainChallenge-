import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { DISCOVERIES } from "../data/discoveries";
import { createWaterMaterial } from "../scene/shaders";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useStore } from "../state/store";

// 3D positions inside the three-bore Channel Tunnel cutaway
const SPOTS_3D = {
  tbm: [-4.2, -0.55, 1.3],
  chalk: [-2.6, -1.5, -1.6],
  catenary: [-2.25, 0.35, 0.2],
  "cross-passage": [-1.15, -0.58, 0.0],
  breakthrough: [0.0, -0.68, -1.8],
  "piston-duct": [0.0, 0.78, 0.3],
  cooling: [3.2, -0.82, 0.8],
  opening: [2.25, 0.45, -1.4],
};

function ArtifactMarker({ discovery, isFound, isHint, isActive, onPick, animate, label }) {
  const ref = useRef();
  const [hovered, setHovered] = useState(false);
  const pos = SPOTS_3D[discovery.id] ?? [0, 0, 0];

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const base = hovered || isActive ? 1.28 : isHint ? 1.35 : 1;
    const pulse = animate && !isFound ? base * (1 + Math.sin(t * 3.5 + pos[0]) * 0.12) : base;
    ref.current.scale.setScalar(pulse);
    if (animate) ref.current.rotation.y = t * 0.85;
  });

  const color = isFound ? "#48bca8" : isHint ? "#ffb85c" : "#f06a3f";
  return (
    <group
      position={pos}
      onClick={(e) => {
        e.stopPropagation();
        onPick(discovery);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
    >
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.22, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isFound ? 0.8 : 2.1} roughness={0.22} metalness={0.35} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.38, 0.026, 10, 32]} />
        <meshStandardMaterial color={isFound ? "#48bca8" : "#dff7fb"} emissive={isHint ? "#ff7a50" : "#62a8b7"} emissiveIntensity={isHint ? 2.2 : 0.18} />
      </mesh>
      {/* Generous invisible hit sphere */}
      <mesh visible={false}>
        <sphereGeometry args={[0.62, 8, 8]} />
      </mesh>
      {(hovered || isHint || isActive) && (
        <Html center distanceFactor={9} style={{ pointerEvents: "none" }}>
          <span className="tag-3d">{label}</span>
        </Html>
      )}
    </group>
  );
}

function CutawayWorld({ found, hint, active, onPick, animate, dark, pickTitle }) {
  const waterMat = useMemo(() => createWaterMaterial(), []);
  const shuttle = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (animate) waterMat.uniforms.uTime.value = t;
    if (shuttle.current) {
      const z = animate ? ((t * 1.4) % 7.2) - 3.6 : 0;
      shuttle.current.position.z = z;
    }
  });

  return (
    <>
      <color attach="background" args={[dark ? "#131716" : "#e9e4d9"]} />
      <fog attach="fog" args={[dark ? "#071827" : "#dceaf0", 7, 16]} />
      <hemisphereLight args={["#edfaff", "#1a3845", dark ? 1.2 : 1.8]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[6, 9, 6]}
        intensity={2.1}
        color="#fff4df"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 1.8, 2]} intensity={18} distance={7} decay={1.8} color="#57c8c0" />
      <pointLight position={[4, 1.2, -2]} intensity={12} distance={7} decay={1.8} color="#77aee5" />

      {/* Sea & Chalk Marl Strata */}
      <mesh position={[0, 2.25, 0]} rotation-x={-Math.PI / 2} material={waterMat}>
        <planeGeometry args={[11, 6.4, 28, 16]} />
      </mesh>
      <mesh position={[0, -2.18, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[13, 9]} />
        <meshStandardMaterial color={dark ? "#09151e" : "#6d7f88"} roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[10.8, 1.1, 6.0]} />
        <meshStandardMaterial color="#a4967a" roughness={0.95} transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, -0.75, 0]}>
        <boxGeometry args={[10.8, 2.1, 6.0]} />
        <meshStandardMaterial color="#b39a6b" roughness={0.92} transparent opacity={0.44} />
      </mesh>

      {/* Twin rail bores */}
      {[-2.25, 2.25].map((x) => (
        <group key={x} position={[x, -0.58, 0]}>
          <mesh rotation-x={Math.PI / 2} castShadow receiveShadow>
            <cylinderGeometry args={[0.95, 0.95, 6.2, 28, 1, true]} />
            <meshStandardMaterial color="#6f7f84" roughness={0.72} metalness={0.12} side={THREE.DoubleSide} />
          </mesh>
          {[-2.4, -0.8, 0.8, 2.4].map((z) => (
            <mesh key={z} position={[0, 0, z]}>
              <torusGeometry args={[0.95, 0.045, 8, 28]} />
              <meshStandardMaterial color="#17354a" roughness={0.45} metalness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, -0.68, 0]}>
            <boxGeometry args={[1.2, 0.14, 6.2]} />
            <meshStandardMaterial color="#44433f" />
          </mesh>
          {[-0.22, 0.22].map((rx) => (
            <mesh key={rx} position={[rx, -0.58, 0]}>
              <boxGeometry args={[0.05, 0.06, 6.2]} />
              <meshStandardMaterial color="#a8adb2" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Moving Shuttle train inside left rail bore */}
      <mesh ref={shuttle} position={[-2.25, -0.96, 0]}>
        <boxGeometry args={[0.38, 0.36, 1.65]} />
        <meshStandardMaterial color="#1c1b18" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Central service tunnel */}
      <mesh position={[0, -0.72, 0]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.56, 0.56, 6.2, 24, 1, true]} />
        <meshStandardMaterial color="#1f6b48" roughness={0.75} transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>

      {/* Cross-passages & piston relief duct */}
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, -0.68, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.25, 0.25, 1.5, 14]} />
          <meshStandardMaterial color="#ece8de" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.25, 0.3]}>
        <torusGeometry args={[1.15, 0.14, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#9c9689" roughness={0.7} />
      </mesh>

      {/* TBM Cutterhead sculpture on left rock face */}
      <mesh position={[-4.2, -0.58, 1.3]} rotation-y={Math.PI / 2}>
        <cylinderGeometry args={[0.72, 0.72, 0.35, 18]} />
        <meshStandardMaterial color="#424549" metalness={0.75} roughness={0.4} />
      </mesh>

      {/* 8 Hidden Discovery Hotspots */}
      {DISCOVERIES.map((d, index) => {
        const isFound = found.includes(d.id);
        return (
          <ArtifactMarker
            key={d.id}
            discovery={d}
            isFound={isFound}
            isHint={hint === d.id}
            isActive={active === d.id}
            animate={animate}
            onPick={onPick}
            label={isFound ? pickTitle(d.title) : `#${index + 1}`}
          />
        );
      })}

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
        minDistance={5.5}
        maxDistance={13.5}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.06}
      />
    </>
  );
}

export function TreasureHunt3D({ found, hint, active, onPick, pickTitle }) {
  const reducedMotion = useReducedMotion();
  const dark = useStore((s) => s.theme === "dark");
  return (
    <div className="treasure__3d">
      <Canvas
        dpr={[1, 1.5]}
        shadows
        camera={{ position: [5.8, 3.5, 7.4], fov: 38, near: 0.1, far: 30 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <CutawayWorld
          found={found}
          hint={hint}
          active={active}
          onPick={onPick}
          animate={!reducedMotion}
          dark={dark}
          pickTitle={pickTitle}
        />
      </Canvas>
    </div>
  );
}

export default TreasureHunt3D;
