import { useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// Detailed tunnel parts modelled as local GLB files (scripts/build-assets.mjs), meshopt-
// compressed and precached by the service worker with the rest of the app. Nothing is
// fetched from a remote 3D service at runtime.
// relatif à la base du site hôte : fonctionne à la racine comme dans un sous-dossier
const BASE = `${import.meta.env.BASE_URL}assets/channel-crossing/`;
export const PARTS = [
  "lining-ring",
  "track-module",
  "luminaire",
  "cabinet",
  "cross-passage",
  "catenary-support",
  "pk-marker",
  "portal-gantry",
  "crossover-arch",
];
export const partUrl = (name) => `${BASE}${name}.glb`;

export function preloadParts() {
  PARTS.forEach((name) => useGLTF.preload(partUrl(name), false, true));
}

/** Quantized GLB meshes (KHR_mesh_quantization) keep their dequantization scale and
 * offset on the node. Instancing uses the geometry alone, so bake the node transform
 * into float attributes once at load. */
function bake(source, matrix) {
  const geometry = new THREE.BufferGeometry();
  const toFloat = (attr, size) => {
    const array = new Float32Array(attr.count * size);
    for (let i = 0; i < attr.count; i++) for (let k = 0; k < size; k++) array[i * size + k] = attr.getComponent(i, k);
    return new THREE.BufferAttribute(array, size);
  };
  geometry.setAttribute("position", toFloat(source.attributes.position, 3));
  if (source.attributes.normal) geometry.setAttribute("normal", toFloat(source.attributes.normal, 3));
  if (source.attributes.uv) geometry.setAttribute("uv", toFloat(source.attributes.uv, 2));
  if (source.index) geometry.setIndex(source.index);
  geometry.applyMatrix4(matrix);
  if (geometry.attributes.normal) {
    const normal = geometry.attributes.normal;
    for (let i = 0; i < normal.count; i++) {
      const v = new THREE.Vector3(normal.getX(i), normal.getY(i), normal.getZ(i)).normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geometry.computeBoundingSphere();
  return geometry;
}

/** Every primitive of a part: { node, geometry, material } (material = the GLB's own). */
export function usePart(name) {
  const gltf = useGLTF(partUrl(name), false, true);
  return useMemo(() => {
    const list = [];
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((object) => {
      if (!object.isMesh) return;
      const node = object.parent && object.parent !== gltf.scene ? object.parent.name : object.name;
      list.push({ node, geometry: bake(object.geometry, object.matrixWorld), material: object.material, key: object.uuid });
    });
    return list;
  }, [gltf]);
}

/** Runtime copy of a GLB material, with the scene's clipping planes and optional overrides. */
export function useRuntimeMaterials(primitives, configure) {
  return useMemo(() => {
    const map = new Map();
    for (const { material } of primitives) {
      if (map.has(material.name)) continue;
      const copy = material.clone();
      configure?.(copy, material.name);
      copy.needsUpdate = true;
      map.set(material.name, copy);
    }
    return map;
  }, [primitives, configure]);
}

/** One instanced mesh per primitive, all sharing the same instance matrices. */
export function InstancedPart({ name, matrices, configure, filter }) {
  const all = usePart(name);
  const primitives = useMemo(() => (filter ? all.filter((p) => filter(p.node)) : all), [all, filter]);
  const materials = useRuntimeMaterials(primitives, configure);
  const refs = useRef([]);

  useLayoutEffect(() => {
    refs.current.forEach((mesh) => {
      if (!mesh) return;
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.count = matrices.length;
      mesh.instanceMatrix.needsUpdate = true;
    });
  }, [matrices, primitives]);

  return primitives.map((p, index) => (
    <instancedMesh
      key={p.key}
      ref={(el) => (refs.current[index] = el)}
      args={[p.geometry, materials.get(p.material.name), Math.max(1, matrices.length)]}
      frustumCulled={false}
    />
  ));
}

/** Plain (non-instanced) part, for things that move individually. */
export function Part({ name, configure, materialFor, ...props }) {
  const primitives = usePart(name);
  const materials = useRuntimeMaterials(primitives, configure);
  return (
    <group {...props}>
      {primitives.map((p) => (
        <mesh key={p.key} geometry={p.geometry} material={materialFor?.(p.node, p.material.name) ?? materials.get(p.material.name)} />
      ))}
    </group>
  );
}

/** Matrices for one instance every `step` metres over `span`, at the given offsets. */
export function repeatMatrices(span, step, offsets = [[0, 0, 0]]) {
  const list = [];
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  for (let z = 0; z > -span + 1e-6; z -= step) {
    for (const [x, y, dz = 0] of offsets) list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z + dz), q, s));
  }
  return list;
}
