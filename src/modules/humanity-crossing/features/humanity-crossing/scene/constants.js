import * as THREE from "three";

// Real-world proportions (metres). Rail tunnels: 7.6 m internal diameter.
export const R = 3.8;
export const FLOOR_Y = -2.2; // top of the track slab
export const RAIL_Y = -2.05; // top of the rails
export const GAUGE = 1.435; // standard gauge
export const CHUNK = 48; // pattern period: a multiple of ring width, lamp and sleeper spacing
export const CHUNKS = 6; // 1 behind the camera, 5 ahead
export const RING_WIDTH = 1.5;
export const LAMP_SPACING = 12;
export const CROSS_PASSAGE_SPACING = 375;
export const RELIEF_DUCT_SPACING = 250;
export const EYE_Y = 0.6;
export const KM_MARKER_SPACING = 120; // visual spacing of the kilometre plates (the journey is compressed)

import { TUNNEL_IN, TUNNEL_OUT } from "../data/events";
export { TUNNEL_IN, TUNNEL_OUT, TUNNEL_KM, journeyAlong } from "../data/events";

/** Half-width of the circular tunnel at height y. */
export const wallX = (y) => Math.sqrt(Math.max(R * R - y * y, 0));

export function portalPlanes(length) {
  const inZ = -TUNNEL_IN * length;
  const outZ = -TUNNEL_OUT * length;
  // Keep only z <= inZ and z >= outZ: the inside of the tunnel.
  return [new THREE.Plane(new THREE.Vector3(0, 0, -1), inZ), new THREE.Plane(new THREE.Vector3(0, 0, 1), -outZ)];
}

