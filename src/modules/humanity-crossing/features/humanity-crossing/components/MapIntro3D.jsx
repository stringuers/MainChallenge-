import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createWaterMaterial } from "../scene/shaders";
import { useStore } from "../state/store";

const { damp } = THREE.MathUtils;

function StraitScene({ step, reducedMotion, dark }) {
  const waterMat = useMemo(() => createWaterMaterial(), []);
  const routeRef = useRef();
  const markerRef = useRef();
  const ringsRef = useRef([]);
  const camTarget = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), []);

  const routeCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.4, 0.25, 2.2),
        new THREE.Vector3(1.8, -0.9, 1.1),
        new THREE.Vector3(0, -1.25, 0),
        new THREE.Vector3(-1.8, -0.9, -1.1),
        new THREE.Vector3(-3.4, 0.25, -2.2),
      ]),
    [],
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const t = state.clock.elapsedTime;
    if (!reducedMotion) waterMat.uniforms.uTime.value = t;

    // Camera choreography across the 4 briefing steps
    if (step === 0) {
      camTarget.pos.set(0, 8.2, 9.2);
      camTarget.look.set(0, 0, 0);
    } else if (step === 1) {
      camTarget.pos.set(2.4, 5.2, 6.6);
      camTarget.look.set(0, -0.2, 0);
    } else if (step === 2) {
      camTarget.pos.set(0.6, 0.7, 6.9);
      camTarget.look.set(0, -0.8, 0);
    } else {
      // Step 4: dive into the French portal collar
      camTarget.pos.set(3.8, 0.35, 3.1);
      camTarget.look.set(1.2, -0.8, 0.7);
    }

    const speed = reducedMotion ? 20 : 2.6;
    state.camera.position.x = damp(state.camera.position.x, camTarget.pos.x, speed, dt);
    state.camera.position.y = damp(state.camera.position.y, camTarget.pos.y, speed, dt);
    state.camera.position.z = damp(state.camera.position.z, camTarget.pos.z, speed, dt);
    state.camera.lookAt(camTarget.look);

    if (markerRef.current) {
      const u = reducedMotion ? 0.5 : (t * 0.22) % 1;
      routeCurve.getPointAt(u, markerRef.current.position);
      markerRef.current.visible = step >= 1 && step <= 2;
    }

    ringsRef.current.forEach((ring, i) => {
      if (!ring) return;
      ring.visible = step === 3;
      if (step === 3 && !reducedMotion) {
        const phase = (t * 0.75 + i * 0.2) % 1;
        ring.position.set(3.4 - phase * 2.2, 0.25 - phase * 1.15, 2.2 - phase * 1.1);
        ring.scale.setScalar(0.7 + phase * 1.4);
      }
    });
  });

  return (
    <>
      <color attach="background" args={[dark ? "#131817" : "#e8e3d8"]} />
      <fog attach="fog" args={[dark ? "#131817" : "#e8e3d8", 12, 32]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[7, 10, 5]} intensity={1.3} color="#fff7ea" />

      {/* Sea plane (Strait of Dover) */}
      <mesh position={[0, 0.15, 0]} rotation-x={-Math.PI / 2} material={waterMat}>
        <planeGeometry args={[18, 12, 48, 32]} />
      </mesh>

      {/* Seabed + chalk marl layer beneath */}
      <mesh position={[0, -0.65, 0]}>
        <boxGeometry args={[17.5, 0.85, 11.5]} />
        <meshStandardMaterial color="#a69a7f" roughness={0.95} transparent opacity={step >= 2 ? 0.42 : 0.82} />
      </mesh>
      <mesh position={[0, -1.55, 0]}>
        <boxGeometry args={[17.5, 0.95, 11.5]} />
        <meshStandardMaterial color="#b39a6b" roughness={0.9} transparent opacity={step >= 2 ? 0.65 : 0.92} />
      </mesh>

      {/* UK coastline & White Cliffs (top-left) */}
      <group position={[-4.5, 0.48, -2.5]}>
        <mesh>
          <boxGeometry args={[5.4, 0.85, 4.6]} />
          <meshStandardMaterial color="#d8d2c5" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[5.2, 0.16, 4.4]} />
          <meshStandardMaterial color="#6e775f" roughness={0.95} />
        </mesh>
      </group>

      {/* French coast & Cap Gris-Nez / Coquelles (bottom-right) */}
      <group position={[4.5, 0.42, 2.5]}>
        <mesh>
          <boxGeometry args={[5.4, 0.72, 4.6]} />
          <meshStandardMaterial color="#cbbda2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <boxGeometry args={[5.2, 0.16, 4.4]} />
          <meshStandardMaterial color="#768065" roughness={0.95} />
        </mesh>
      </group>

      {/* Terminal markers */}
      <mesh position={[3.4, 0.92, 2.2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.14, 20]} />
        <meshStandardMaterial color="#1c1b18" />
      </mesh>
      <mesh position={[-3.4, 0.98, -2.2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.14, 20]} />
        <meshStandardMaterial color="#1c1b18" />
      </mesh>

      {/* 3D Tunnel curve beneath the seabed */}
      <mesh ref={routeRef}>
        <tubeGeometry args={[routeCurve, 72, step >= 1 ? 0.12 : 0.04, 12, false]} />
        <meshStandardMaterial color="#c8361b" emissive="#c8361b" emissiveIntensity={step >= 1 ? 0.8 : 0.1} roughness={0.4} />
      </mesh>

      {/* Moving Shuttle indicator along the curve */}
      <mesh ref={markerRef}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color="#ece8de" emissive="#ff5a36" emissiveIntensity={1.6} />
      </mesh>

      {/* Portal descent rings in Step 4 */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} ref={(el) => (ringsRef.current[i] = el)} rotation-y={Math.PI / 4}>
          <torusGeometry args={[0.55, 0.045, 10, 32]} />
          <meshStandardMaterial color="#1c1b18" />
        </mesh>
      ))}
    </>
  );
}

export function MapIntro3D({ step, reducedMotion }) {
  const dark = useStore((s) => s.theme === "dark");
  return (
    <div className="map-intro__3d" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 8.2, 9.2], fov: 44 }} gl={{ antialias: true }}>
        <StraitScene step={step} reducedMotion={reducedMotion} dark={dark} />
      </Canvas>
    </div>
  );
}

export default MapIntro3D;
