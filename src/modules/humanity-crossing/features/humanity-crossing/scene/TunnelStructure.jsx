import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CHUNK,
  CHUNKS,
  CROSS_PASSAGE_SPACING,
  FLOOR_Y,
  LAMP_SPACING,
  R,
  RELIEF_DUCT_SPACING,
  RING_WIDTH,
  TUNNEL_IN,
  TUNNEL_OUT,
  wallX,
} from "./constants";
import { ballastTexture, liningBumpTexture, liningTexture, portalSignTexture, signTexture, slabTexture, walkwayTexture, kmTexture } from "./textures";
import { InstancedPart, Part, repeatMatrices } from "./parts";
import { journeyAlong, KM_MARKER_SPACING, TUNNEL_KM } from "./constants";

const SPAN = CHUNK * CHUNKS;
const HALF = SPAN / 2;

function lightBeamTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "rgba(220,234,246,0.55)");
  grad.addColorStop(0.45, "rgba(220,234,246,0.16)");
  grad.addColorStop(1, "rgba(220,234,246,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Fill an instanced mesh with one instance every `step` metres along the span. */
function useRepeated(ref, step, place) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    let i = 0;
    for (let z = 0; z > -SPAN; z -= step) {
      for (const offset of place) {
        p.set(offset[0], offset[1], z + (offset[2] ?? 0));
        m.compose(p, q, s);
        mesh.setMatrixAt(i++, m);
      }
    }
    mesh.count = i;
    mesh.instanceMatrix.needsUpdate = true;
  }, [ref, step, place]);
}

const countFor = (step, perStep = 1) => Math.ceil(SPAN / step) * perStep;

/** Everything that repeats with a 48 m period inside the running bore. */
export function TunnelStructure({ planes, cameraZ }) {
  const root = useRef();
  const cableBrackets = useRef();
  const pipeSupports = useRef();
  const droppers = useRef();
  const lightCones = useRef();

  const lining = useMemo(() => liningTexture(1, 1), []);
  const liningBump = useMemo(() => liningBumpTexture(1, 1), []);
  const beamTex = useMemo(() => lightBeamTexture(), []);

  const materials = useMemo(() => {
    const clip = { clippingPlanes: planes };
    return {
      walkway: new THREE.MeshStandardMaterial({ map: walkwayTexture(1, SPAN / 4), roughness: 0.9, ...clip }),
      steel: new THREE.MeshStandardMaterial({ color: "#767b80", roughness: 0.5, metalness: 0.65, ...clip }),
      pipeA: new THREE.MeshStandardMaterial({ color: "#3f6a55", roughness: 0.5, metalness: 0.3, ...clip }),
      pipeB: new THREE.MeshStandardMaterial({ color: "#4a5560", roughness: 0.55, metalness: 0.3, ...clip }),
      cable: new THREE.MeshStandardMaterial({ color: "#262a2e", roughness: 0.72, ...clip }),
      slab: new THREE.MeshStandardMaterial({ map: slabTexture(2, SPAN / 6), roughness: 0.92 }),
      drainSheen: new THREE.MeshStandardMaterial({ color: "#262926", roughness: 0.28, metalness: 0.15, ...clip }),
      wire: new THREE.MeshStandardMaterial({ color: "#9c7844", roughness: 0.35, metalness: 0.85, ...clip }),
      beam: new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        ...clip,
      }),
    };
  }, [planes, beamTex]);

  const clipped = useCallback(
    (material, name) => {
      material.clippingPlanes = planes;
      if (name === "concrete") {
        material.map = lining;
        material.bumpMap = liningBump;
        material.bumpScale = 0.015;
        material.color.set("#ffffff");
      }
      if (name === "diffuser") material.emissiveIntensity = 3.2;
      if (name === "led") material.emissiveIntensity = 2.8;
    },
    [planes, lining, liningBump],
  );

  const matrices = useMemo(
    () => ({
      rings: repeatMatrices(SPAN, RING_WIDTH),
      track: repeatMatrices(SPAN, 0.6),
      lamps: repeatMatrices(SPAN, LAMP_SPACING, [[0, 0, 0.65]]),
      supports: repeatMatrices(SPAN, LAMP_SPACING, [[0, 0, -6]]),
      cabinets: repeatMatrices(SPAN, CHUNK, [[0, 0, -20]]),
    }),
    [],
  );

  const bracketPlaces = useMemo(() => [[wallX(0.6) - 0.12, 0.6]], []);
  useRepeated(cableBrackets, 3, bracketPlaces);
  const supportPlaces = useMemo(() => [[wallX(-1.55) - 0.28, -1.55]], []);
  useRepeated(pipeSupports, 6, supportPlaces);
  const dropperPlaces = useMemo(() => [[0, 3.53]], []);
  useRepeated(droppers, 6, dropperPlaces);

  useLayoutEffect(() => {
    const mesh = lightCones.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.32));
    const s = new THREE.Vector3(1, 1, 1);
    const lx = -wallX(1.7) + 0.55;
    let i = 0;
    for (let z = 0; z > -SPAN; z -= LAMP_SPACING) {
      p.set(lx, 0.35, z);
      m.compose(p, q, s);
      mesh.setMatrixAt(i++, m);
    }
    mesh.count = i;
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  const geo = useMemo(() => {
    const along = (geometry) => geometry.rotateX(Math.PI / 2);
    return {
      handrail: along(new THREE.CylinderGeometry(0.035, 0.035, SPAN, 8)),
      cables: [0.07, 0.06, 0.08].map((r) => along(new THREE.CylinderGeometry(r, r, SPAN, 10))),
      pipeA: along(new THREE.CylinderGeometry(0.17, 0.17, SPAN, 16)),
      pipeB: along(new THREE.CylinderGeometry(0.14, 0.14, SPAN, 16)),
      messenger: along(new THREE.CylinderGeometry(0.012, 0.012, SPAN, 6)),
      contact: along(new THREE.CylinderGeometry(0.014, 0.014, SPAN, 6)),
    };
  }, []);

  useFrame(() => {
    root.current.position.z = Math.ceil(cameraZ.current / CHUNK) * CHUNK + CHUNK;
  });

  return (
    <group ref={root}>
      <InstancedPart name="lining-ring" matrices={matrices.rings} configure={clipped} />

      {/* track bed + recessed damp drainage channel */}
      <mesh material={materials.slab} position={[0, FLOOR_Y - 0.04 - 0.25, -HALF]}>
        <boxGeometry args={[wallX(FLOOR_Y) * 2 + 0.6, 0.5, SPAN]} />
      </mesh>
      <mesh material={materials.drainSheen} rotation-x={-Math.PI / 2} position={[0, FLOOR_Y - 0.03, -HALF]}>
        <planeGeometry args={[0.38, SPAN]} />
      </mesh>
      <InstancedPart name="track-module" matrices={matrices.track} />

      {/* evacuation walkway on the left */}
      <mesh material={materials.walkway} position={[-2.85, (FLOOR_Y + -1.35) / 2, -HALF]}>
        <boxGeometry args={[1.3, -1.35 - FLOOR_Y, SPAN]} />
      </mesh>
      <mesh material={materials.steel} position={[-wallX(-0.3) + 0.12, -0.3, -HALF]} geometry={geo.handrail} />

      {/* cable trays (right wall) */}
      {[
        [wallX(0.9) - 0.2, 0.9],
        [wallX(0.6) - 0.22, 0.6],
        [wallX(0.3) - 0.22, 0.3],
      ].map(([x, y], index) => (
        <mesh key={y} material={materials.cable} position={[x, y, -HALF]} geometry={geo.cables[index]} />
      ))}
      <instancedMesh ref={cableBrackets} args={[undefined, materials.steel, countFor(3)]} frustumCulled={false}>
        <boxGeometry args={[0.3, 0.95, 0.06]} />
      </instancedMesh>

      {/* chilled-water cooling pipes (right wall, low) */}
      <mesh material={materials.pipeA} position={[wallX(-1.35) - 0.32, -1.35, -HALF]} geometry={geo.pipeA} />
      <mesh material={materials.pipeB} position={[wallX(-1.78) - 0.3, -1.78, -HALF]} geometry={geo.pipeB} />
      <instancedMesh ref={pipeSupports} args={[undefined, materials.steel, countFor(6)]} frustumCulled={false}>
        <boxGeometry args={[0.5, 0.8, 0.08]} />
      </instancedMesh>

      {/* overhead catenary */}
      <mesh material={materials.wire} position={[0, 3.62, -HALF]} geometry={geo.messenger} />
      <mesh material={materials.wire} position={[0, 3.44, -HALF]} geometry={geo.contact} />
      <instancedMesh ref={droppers} args={[undefined, materials.wire, countFor(6)]} frustumCulled={false}>
        <boxGeometry args={[0.012, 0.18, 0.012]} />
      </instancedMesh>
      <InstancedPart name="catenary-support" matrices={matrices.supports} configure={clipped} />

      {/* LED luminaires + soft light cones + cabinets */}
      <InstancedPart name="luminaire" matrices={matrices.lamps} configure={clipped} />
      <instancedMesh ref={lightCones} args={[undefined, materials.beam, countFor(LAMP_SPACING)]} frustumCulled={false}>
        <coneGeometry args={[1.35, 2.7, 14, 1, true]} />
      </instancedMesh>
      <InstancedPart name="cabinet" matrices={matrices.cabinets} configure={clipped} />
    </group>
  );
}

/** Features with a real spacing that does not divide 48 m + Folkestone mid-point crossover cavern. */
export function PeriodicFeatures({ planes, cameraZ, length }) {
  const doors = useRef([]);
  const ducts = useRef([]);
  const markers = useRef([]);
  const markerKm = useRef([null, null]);
  const kmPlates = useMemo(() => [kmTexture(), kmTexture()], []);
  const sign = useMemo(() => signTexture(), []);
  const ukBanner = useMemo(() => portalSignTexture("FOLKESTONE · UK", "TURNAROUND CAVERN · PK 50.5"), []);
  const materials = useMemo(
    () => ({
      duct: new THREE.MeshStandardMaterial({ color: "#0b0c0d", roughness: 1, clippingPlanes: planes }),
      grille: new THREE.MeshStandardMaterial({ color: "#55595d", roughness: 0.5, metalness: 0.7, clippingPlanes: planes }),
      sign: new THREE.MeshStandardMaterial({ map: sign, emissiveMap: sign, emissive: "#ffffff", emissiveIntensity: 1.5, clippingPlanes: planes }),
      km: kmPlates.map((plate) => new THREE.MeshStandardMaterial({ map: plate.texture, roughness: 0.45, clippingPlanes: planes })),
      ukBanner: new THREE.MeshStandardMaterial({ map: ukBanner, emissiveMap: ukBanner, emissive: "#ffffff", emissiveIntensity: 0.45 }),
    }),
    [planes, sign, kmPlates, ukBanner],
  );
  const clipped = useCallback((material) => (material.clippingPlanes = planes), [planes]);
  const doorMaterial = useCallback((node) => (node === "sign" ? materials.sign : null), [materials]);
  const kmMaterial = (index) => (node) => (node === "pkFace" ? materials.km[index] : null);

  useFrame(() => {
    const z = cameraZ.current;
    const place = (items, spacing, after) => {
      const next = Math.floor(z / spacing) * spacing;
      items.current.forEach((item, index) => {
        if (!item) return;
        item.position.z = next + spacing * (index === 0 ? 0 : 1);
        after?.(item, index);
      });
    };
    place(doors, CROSS_PASSAGE_SPACING);
    place(ducts, RELIEF_DUCT_SPACING);
    place(markers, KM_MARKER_SPACING, (item, index) => {
      const km = journeyAlong(-item.position.z / length);
      item.visible = km !== null;
      if (km === null) return;
      const label = (km * TUNNEL_KM).toFixed(1);
      if (markerKm.current[index] !== label) {
        markerKm.current[index] = label;
        kmPlates[index].draw(label);
      }
    });
  });

  const ductY = 2.85;
  const midZ = -0.5 * length;
  return (
    <>
      {[0, 1].map((i) => (
        <group key={`door${i}`} ref={(el) => (doors.current[i] = el)}>
          <Part name="cross-passage" configure={clipped} materialFor={doorMaterial} />
        </group>
      ))}
      {[0, 1].map((i) => (
        <group key={`km${i}`} ref={(el) => (markers.current[i] = el)}>
          <Part name="pk-marker" configure={clipped} materialFor={kmMaterial(i)} />
        </group>
      ))}
      {[0, 1].map((i) => (
        <group key={`duct${i}`} ref={(el) => (ducts.current[i] = el)} position={[-wallX(ductY) + 0.04, ductY, 0]} rotation={[0, 0, -0.65]}>
          <mesh material={materials.duct}>
            <boxGeometry args={[0.06, 1.0, 1.6]} />
          </mesh>
          {[-0.6, -0.3, 0, 0.3, 0.6].map((offset) => (
            <mesh key={offset} material={materials.grille} position={[0.04, 0, offset]}>
              <boxGeometry args={[0.03, 1.0, 0.05]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Folkestone turnaround cavern arches & sign at 50% */}
      <group position={[0, 0, midZ]}>
        <Part name="crossover-arch" position={[0, 0, 4]} />
        <Part name="crossover-arch" position={[0, 0, 0]} />
        <Part name="crossover-arch" position={[0, 0, -4]} />
        <mesh position={[0, 2.65, 0.6]} material={materials.ukBanner}>
          <boxGeometry args={[3.4, 0.85, 0.14]} />
        </mesh>
      </group>
    </>
  );
}

/** Realistic Coquelles / Folkestone open-air terminal approaches, retaining cuttings, gantries & portal collars. */
export function Terminals({ length }) {
  const headwall = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-22, -6);
    shape.lineTo(22, -6);
    shape.lineTo(22, 11);
    shape.lineTo(-22, 11);
    shape.lineTo(-22, -6);
    const hole = new THREE.Path();
    hole.absarc(0, 0, R + 0.02, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    return new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: false });
  }, []);

  const entrySign = useMemo(() => portalSignTexture("COQUELLES · FRANCE", "TUNNEL SOUS LA MANCHE · PK 0.0"), []);
  const exitSign = useMemo(() => portalSignTexture("COQUELLES · ARRIVÉE", "RETOUR EN FRANCE · PK 0.0"), []);

  const materials = useMemo(
    () => ({
      concrete: new THREE.MeshStandardMaterial({ color: "#979389", roughness: 0.92 }),
      retaining: new THREE.MeshStandardMaterial({ color: "#7f7b72", roughness: 0.95 }),
      ground: new THREE.MeshStandardMaterial({ color: "#5e6850", roughness: 0.98 }),
      berm: new THREE.MeshStandardMaterial({ color: "#4e5742", roughness: 1 }),
      ballast: new THREE.MeshStandardMaterial({ map: ballastTexture(3, 18), roughness: 0.95 }),
      canopy: new THREE.MeshStandardMaterial({ color: "#282b2e", metalness: 0.65, roughness: 0.4 }),
      steel: new THREE.MeshStandardMaterial({ color: "#70757a", metalness: 0.7, roughness: 0.4 }),
      entryBoard: new THREE.MeshStandardMaterial({ map: entrySign, roughness: 0.5 }),
      exitBoard: new THREE.MeshStandardMaterial({ map: exitSign, roughness: 0.5 }),
    }),
    [entrySign, exitSign],
  );

  const inZ = -TUNNEL_IN * length;
  const outZ = -TUNNEL_OUT * length;
  const outsideLength = TUNNEL_IN * length + 420;

  const gantryMatrices = useMemo(() => {
    const list = [];
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    for (let z = -12; z > inZ + 8; z -= 36) {
      list.push(new THREE.Matrix4().compose(new THREE.Vector3(0, 0, z), q, s));
    }
    for (let z = outZ - 16; z > -length - 260; z -= 36) {
      list.push(new THREE.Matrix4().compose(new THREE.Vector3(0, 0, z), q, s));
    }
    return list;
  }, [inZ, outZ, length]);

  return (
    <>
      {/* Portal headwalls + architectural crossover collars + gantry signboards */}
      <mesh geometry={headwall} material={materials.concrete} position={[0, 0, inZ]} />
      <Part name="crossover-arch" position={[0, 0, inZ + 1.1]} />
      <mesh position={[0, 5.1, inZ + 1.65]} material={materials.entryBoard}>
        <boxGeometry args={[6.6, 1.4, 0.18]} />
      </mesh>

      <mesh geometry={headwall} material={materials.concrete} position={[0, 0, outZ - 1.5]} />
      <Part name="crossover-arch" position={[0, 0, outZ - 1.6]} />
      <mesh position={[0, 5.1, outZ - 1.7]} material={materials.exitBoard}>
        <boxGeometry args={[6.6, 1.4, 0.18]} />
      </mesh>

      {/* Open-air catenary lattice gantries & railway signals */}
      <InstancedPart name="portal-gantry" matrices={gantryMatrices} />

      {/* Coquelles entry & arrival sections: ballasted track bed, retaining cuttings, embankments & canopies */}
      {[
        { zCenter: inZ + outsideLength / 2, len: outsideLength, stationZ: -18 },
        { zCenter: outZ - outsideLength / 2, len: outsideLength, stationZ: -length - 42 },
      ].map(({ zCenter, len, stationZ }, idx) => (
        <group key={idx}>
          <mesh material={materials.ground} rotation-x={-Math.PI / 2} position={[0, FLOOR_Y - 0.05, zCenter]}>
            <planeGeometry args={[520, len]} />
          </mesh>
          <mesh material={materials.ballast} rotation-x={-Math.PI / 2} position={[0, FLOOR_Y - 0.02, zCenter]}>
            <planeGeometry args={[7.4, len]} />
          </mesh>
          {/* Sloped retaining walls & embankments flanking the cutting */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh material={materials.retaining} position={[side * 5.2, 0.5, zCenter]}>
                <boxGeometry args={[1.4, 5.8, len]} />
              </mesh>
              <mesh material={materials.berm} position={[side * 22, 1.6, zCenter]} rotation-z={side * -0.14}>
                <boxGeometry args={[32, 4.2, len]} />
              </mesh>
            </group>
          ))}
          {/* Terminal loading canopy */}
          <group position={[0, 0, stationZ]}>
            <mesh material={materials.canopy} position={[0, 5.35, 0]}>
              <boxGeometry args={[12.5, 0.36, 26]} />
            </mesh>
            {[-4.8, 4.8].map((px) =>
              [-9, 0, 9].map((pz) => (
                <mesh key={`${px}-${pz}`} material={materials.steel} position={[px, 1.5, pz]}>
                  <boxGeometry args={[0.32, 7.4, 0.32]} />
                </mesh>
              )),
            )}
          </group>
        </group>
      ))}
    </>
  );
}
