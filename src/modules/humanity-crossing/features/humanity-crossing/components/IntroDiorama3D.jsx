import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { createWaterMaterial } from "../scene/shaders";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useT } from "../hooks/useT";
import { useStore } from "../state/store";

function MiniatureShuttle({ x, zStart, dir, speed, reducedMotion }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    if (reducedMotion) {
      ref.current.position.z = zStart;
      return;
    }
    const t = ((state.clock.elapsedTime * speed) % 8.4) - 4.2;
    ref.current.position.z = dir > 0 ? t : -t;
  });
  return (
    <group ref={ref} position={[x, -0.58, zStart]}>
      {/* locomotive nose + 3 shuttle wagons */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.36, 0.34, 1.55]} />
        <meshStandardMaterial color="#1c1b18" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.14, dir * 0.8]}>
        <boxGeometry args={[0.34, 0.28, 0.18]} />
        <meshStandardMaterial color="#c8361b" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.18, dir * 0.89]}>
        <boxGeometry args={[0.24, 0.1, 0.02]} />
        <meshStandardMaterial color="#fff6df" emissive="#ffeec2" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[0.38, 0.04, 1.5]} />
        <meshStandardMaterial color="#ece8de" roughness={0.6} />
      </mesh>
    </group>
  );
}

function DioramaScene({ layer, reducedMotion, dark, onPickLayer }) {
  const waterMat = useMemo(() => createWaterMaterial(), []);
  const showStrata = layer === "all" || layer === "strata";
  const showSystems = layer === "all" || layer === "systems";

  useFrame((state) => {
    if (!reducedMotion) waterMat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <>
      <color attach="background" args={[dark ? "#161b19" : "#eae5da"]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 9, 7]} intensity={1.35} color="#fff7ea" />
      <directionalLight position={[-6, 3, -5]} intensity={0.45} color="#b5c9d1" />

      <group position={[0, -0.35, 0]}>
        {/* Sea surface (English Channel) */}
        {showStrata && (
          <group onClick={(e) => (e.stopPropagation(), onPickLayer("strata"))}>
            <mesh position={[0, 2.05, 0]} rotation-x={-Math.PI / 2} material={waterMat}>
              <planeGeometry args={[10.5, 6.2, 32, 16]} />
            </mesh>
            {/* Seabed & chalk marl block */}
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[10.4, 1.3, 6.0]} />
              <meshStandardMaterial color="#9e9378" roughness={0.95} transparent opacity={0.34} />
            </mesh>
            <mesh position={[0, -0.68, 0]}>
              <boxGeometry args={[10.4, 1.5, 6.0]} />
              <meshStandardMaterial color="#b39a6b" roughness={0.9} transparent opacity={0.55} />
            </mesh>
            <mesh position={[0, -1.62, 0]}>
              <boxGeometry args={[10.6, 0.4, 6.2]} />
              <meshStandardMaterial color="#3c3a35" roughness={0.95} />
            </mesh>
          </group>
        )}

        {/* Left & Right 7.6 m rail bores + central 4.8 m service bore */}
        {[-2.35, 2.35].map((x) => (
          <group key={x} position={[x, -0.58, 0]} onClick={(e) => (e.stopPropagation(), onPickLayer("systems"))}>
            {/* Outer precast concrete cylinder cutaway */}
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.88, 0.88, 6.2, 28, 1, true]} />
              <meshStandardMaterial color="#6e6c66" roughness={0.88} side={THREE.DoubleSide} />
            </mesh>
            {/* Structural ring collars */}
            {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => (
              <mesh key={z} position={[0, 0, z]}>
                <torusGeometry args={[0.88, 0.045, 8, 28]} />
                <meshStandardMaterial color="#1c1b18" roughness={0.7} />
              </mesh>
            ))}
            {/* Concrete track invert */}
            <mesh position={[0, -0.62, 0]}>
              <boxGeometry args={[1.15, 0.14, 6.2]} />
              <meshStandardMaterial color="#464541" roughness={0.9} />
            </mesh>
            {/* Rails */}
            {[-0.22, 0.22].map((rx) => (
              <mesh key={rx} position={[rx, -0.53, 0]}>
                <boxGeometry args={[0.045, 0.05, 6.2]} />
                <meshStandardMaterial color="#9ea2a6" metalness={0.85} roughness={0.3} />
              </mesh>
            ))}
            {/* 25 kV catenary wire */}
            {showSystems && (
              <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[0.025, 0.025, 6.2]} />
                <meshStandardMaterial color="#c8361b" emissive="#c8361b" emissiveIntensity={0.6} />
              </mesh>
            )}
          </group>
        ))}

        {/* Central 4.8 m service bore */}
        <group position={[0, -0.72, 0]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.56, 0.56, 6.2, 24, 1, true]} />
            <meshStandardMaterial color="#1f6b48" roughness={0.75} transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
          {[-2.0, 0, 2.0].map((z) => (
            <group key={z} position={[0, 0, z]}>
              {/* Cross-passages linking both rail tubes to service tunnel */}
              <mesh position={[-1.18, 0.06, 0]} rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[0.24, 0.24, 1.5, 14]} />
                <meshStandardMaterial color="#ece8de" roughness={0.8} />
              </mesh>
              <mesh position={[1.18, 0.06, 0]} rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[0.24, 0.24, 1.5, 14]} />
                <meshStandardMaterial color="#ece8de" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Overhead piston relief ducts arching over the service bore */}
        {showSystems &&
          [-1.3, 1.3].map((z) => (
            <mesh key={z} position={[0, 0.35, z]} rotation-z={Math.PI / 2}>
              <torusGeometry args={[0.92, 0.14, 12, 24, Math.PI]} />
              <meshStandardMaterial color="#c8361b" roughness={0.55} />
            </mesh>
          ))}

        {/* Two animated Shuttles running in opposite bores */}
        <MiniatureShuttle x={-2.35} zStart={-1.4} dir={1} speed={1.65} reducedMotion={reducedMotion} />
        <MiniatureShuttle x={2.35} zStart={1.4} dir={-1} speed={1.65} reducedMotion={reducedMotion} />
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={5.5}
        maxDistance={12}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2 - 0.08}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.55}
      />
    </>
  );
}

export function IntroDiorama3D({ onFallback2D }) {
  const t = useT();
  const reducedMotion = useReducedMotion();
  const dark = useStore((s) => s.theme === "dark");
  const [layer, setLayer] = useState("all");

  return (
    <div className="diorama">
      <div className="diorama__bar">
        <span className="fig-no">FIG. 1 · 3D</span>
        <span className="diorama__title">{t("intro.diorama.title")}</span>
        <div className="diorama__layers" role="group" aria-label={t("intro.diorama.title")}>
          {["all", "strata", "systems"].map((id) => (
            <button
              key={id}
              type="button"
              className={`diorama__chip${layer === id ? " is-active" : ""}`}
              onClick={() => setLayer(id)}
              aria-pressed={layer === id}
            >
              {t(`intro.diorama.layer.${id}`)}
            </button>
          ))}
          {onFallback2D && (
            <button type="button" className="diorama__chip" onClick={onFallback2D}>
              {t("intro.diorama.mode2d")}
            </button>
          )}
        </div>
      </div>
      <div className="diorama__canvas">
        <Canvas dpr={[1, 1.5]} camera={{ position: [5.4, 3.1, 6.2], fov: 40 }} gl={{ antialias: true }}>
          <DioramaScene layer={layer} reducedMotion={reducedMotion} dark={dark} onPickLayer={setLayer} />
        </Canvas>
        <span className="diorama__hint">{t("intro.diorama.hint")}</span>
      </div>
    </div>
  );
}

export default IntroDiorama3D;
