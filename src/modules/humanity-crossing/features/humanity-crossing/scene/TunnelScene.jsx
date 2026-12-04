import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { journeyLength } from "../data/events";
import { TunnelStructure, PeriodicFeatures, Terminals } from "./TunnelStructure";
import { TunnelLighting } from "./TunnelLighting";
import { TunnelMotes } from "./TunnelMotes";
import { Beacons } from "./Beacons";
import { JourneyCamera } from "./JourneyCamera";
import { portalPlanes } from "./constants";
import { preloadParts } from "./parts";

preloadParts();

/** While paused the canvas renders on demand only: request a short burst of frames
 * so the camera, lights and fog settle on the paused position instead of black. */
function SettleWhenPaused({ running }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (running) return;
    let frames = 0;
    const id = setInterval(() => {
      invalidate();
      if (++frames > 14) clearInterval(id);
    }, 60);
    return () => clearInterval(id);
  }, [running, invalidate]);
  return null;
}

/** Realistic Channel Tunnel 3D scene. Lazy-loaded; all parts and procedural textures
 * live locally and work offline once precached. */
export default function TunnelScene({ mode, running, reducedMotion, lowPower, cameraMode = "cab" }) {
  const length = journeyLength(mode);
  const planes = useMemo(() => portalPlanes(length), [length]);
  const cameraZ = useRef(0);
  const pointerLook = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

  return (
    <Canvas
      flat
      dpr={lowPower ? [1, 1.25] : [1, 1.65]}
      frameloop={running ? "always" : "demand"}
      camera={{ fov: 62, near: 0.05, far: 720, position: [0, 0.65, 0] }}
      gl={{ antialias: true, powerPreference: "high-performance", localClippingEnabled: true }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      aria-hidden="true"
    >
      <SettleWhenPaused running={running} />
      <JourneyCamera cameraZ={cameraZ} length={length} reducedMotion={reducedMotion} pointerLook={pointerLook} cameraMode={cameraMode} />
      <TunnelLighting cameraZ={cameraZ} length={length} reducedMotion={reducedMotion} />
      <TunnelStructure planes={planes} cameraZ={cameraZ} />
      <PeriodicFeatures planes={planes} cameraZ={cameraZ} length={length} />
      <Terminals length={length} />
      <TunnelMotes cameraZ={cameraZ} animate={!reducedMotion && running} />
      <Beacons cameraZ={cameraZ} length={length} animate={!reducedMotion} />
      {lowPower ? (
        <EffectComposer multisampling={0}>
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={2}>
          <Bloom mipmapBlur luminanceThreshold={1.25} luminanceSmoothing={0.14} intensity={0.3} radius={0.45} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Noise premultiply opacity={0.045} />
          <Vignette offset={0.32} darkness={0.42} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
