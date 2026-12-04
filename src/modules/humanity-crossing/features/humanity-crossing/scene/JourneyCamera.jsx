import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clock } from "../state/journey";
import { getState } from "../state/store";
import { DISCOVERIES } from "../data/discoveries";
import { beaconPosition } from "./Beacons";
import { EYE_Y } from "./constants";

const { damp } = THREE.MathUtils;
const SHAKE_MS = 1400;

const MODES = {
  cab: { x: 0, y: EYE_Y + 0.05 },
  track: { x: 0, y: -1.12 },
  side: { x: -1.85, y: 0.25 },
};

/** Guided camera with 3 viewpoints (cab, track, side), pointer & drag look,
 * turbulence shake, and smooth turn towards inspected beacons. */
export function JourneyCamera({ cameraZ, length, reducedMotion, pointerLook, cameraMode = "cab" }) {
  const gl = useThree((s) => s.gl);
  const look = useRef({ yaw: 0, pitch: 0, focus: 0, dragYaw: 0, dragPitch: 0, x: 0, y: EYE_Y });
  const v = useMemo(
    () => ({ forward: new THREE.Vector3(), focus: new THREE.Vector3(), target: new THREE.Vector3(), q: new THREE.Quaternion(), m: new THREE.Matrix4(), up: new THREE.Vector3(0, 1, 0) }),
    [],
  );

  // Bounded pointer-drag look around on the canvas
  useEffect(() => {
    const dom = gl.domElement;
    let dragging = false;
    let lx = 0;
    let ly = 0;
    const onDown = (e) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      look.current.dragYaw = THREE.MathUtils.clamp(look.current.dragYaw - dx * 0.003, -0.5, 0.5);
      look.current.dragPitch = THREE.MathUtils.clamp(look.current.dragPitch + dy * 0.0025, -0.22, 0.25);
    };
    const onUp = () => {
      dragging = false;
    };
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [gl]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const s = getState();
    const camera = state.camera;
    const z = -clock.progress * length;
    cameraZ.current = z;

    const l = look.current;
    const allowLook = pointerLook && !s.ui.inspecting;
    const targetYaw = allowLook ? -state.pointer.x * 0.2 + l.dragYaw : 0;
    const targetPitch = allowLook ? state.pointer.y * 0.09 + l.dragPitch : 0;
    l.yaw = damp(l.yaw, targetYaw, 3.2, delta);
    l.pitch = damp(l.pitch, targetPitch, 3.2, delta);

    // gently spring drag offset back when not inspecting
    if (!s.ui.inspecting) {
      l.dragYaw = damp(l.dragYaw, 0, 0.4, delta);
      l.dragPitch = damp(l.dragPitch, 0, 0.4, delta);
    }

    const base = MODES[cameraMode] ?? MODES.cab;
    l.x = damp(l.x, base.x, 4, delta);
    l.y = damp(l.y, base.y, 4, delta);

    let x = l.x;
    let y = l.y;
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      x += Math.sin(t * 0.9) * 0.015;
      y += Math.sin(t * 1.7) * 0.01;
      const sinceShake = Date.now() - s.ui.shakeAt;
      if (sinceShake < SHAKE_MS) {
        const strength = 0.06 * (1 - sinceShake / SHAKE_MS);
        x += (Math.sin(t * 47) + Math.sin(t * 31)) * strength;
        y += Math.sin(t * 53) * strength;
      }
    }
    camera.position.set(x, y, z);

    v.forward.set(Math.sin(l.yaw), Math.sin(l.pitch), -Math.cos(l.yaw)).add(camera.position);
    const inspecting = DISCOVERIES.find((d) => d.id === s.ui.inspecting);
    l.focus = damp(l.focus, inspecting ? 1 : 0, 3.5, delta);
    if (inspecting) v.focus.copy(beaconPosition(inspecting, length));
    v.target.copy(v.forward).lerp(v.focus, l.focus);
    v.m.lookAt(camera.position, v.target, v.up);
    v.q.setFromRotationMatrix(v.m);
    camera.quaternion.copy(v.q);
  });

  return null;
}
