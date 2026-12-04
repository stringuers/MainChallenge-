import * as THREE from 'three';
import { PALETTE } from './stage';
import { prepareFade } from './motifs';

/**
 * Modèle procédural simplifié du télescope Webb — géométrie originale, non à l'échelle exacte.
 * Partagé par la salle d'exposition et par la scène de la chronologie.
 *
 * `setUnfold(u)` rejoue le déploiement dans l'ordre réel des grandes étapes :
 * bouclier thermique (0 → 0,45), bras du miroir secondaire (0,45 → 0,7), ailes du miroir primaire (0,7 → 1).
 */
export interface JwstModel {
  group: THREE.Group;
  parts: Record<string, THREE.Mesh[]>;
  all: THREE.Mesh[];
  /** Segments hexagonaux du miroir primaire (18). */
  segments: THREE.Mesh[];
  setUnfold: (u: number) => void;
  setSelection: (id: string | null) => void;
  /** Position (dans le repère du groupe) où ancrer l'étiquette d'un composant. */
  anchor: (id: string) => THREE.Vector3;
}

function strut(a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);

export function buildJwst(): JwstModel {
  const group = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const add = (part: string, mesh: THREE.Mesh, parent: THREE.Object3D = group) => {
    mesh.userData.part = part;
    (mesh.material as THREE.Material).transparent = true;
    (parts[part] ??= []).push(mesh);
    parent.add(mesh);
    return mesh;
  };

  /* miroir primaire : 18 segments hexagonaux dorés, dont deux ailes repliables de trois segments */
  const s = 0.4;
  const mirror = new THREE.Group();
  mirror.position.set(0, 0.95, 0);
  group.add(mirror);
  const hinge = 1.25 * s * Math.sqrt(3);
  const wings = [new THREE.Group(), new THREE.Group()];
  wings[0].position.x = -hinge;
  wings[1].position.x = hinge;
  mirror.add(wings[0], wings[1]);

  const gold = () => new THREE.MeshPhongMaterial({ color: 0xe0ab45, specular: 0xfff2c8, shininess: 110, emissive: 0x4a3008 });
  const segments: THREE.Mesh[] = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d < 1 || d > 2) continue;
      const col = q + r / 2;
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.96, s * 0.96, 0.07, 6), gold());
      hex.rotation.x = Math.PI / 2;
      const x = s * Math.sqrt(3) * col;
      const y = s * 1.5 * r;
      if (col <= -1.5) {
        hex.position.set(x + hinge, y, 0);
        add('primary', hex, wings[0]);
      } else if (col >= 1.5) {
        hex.position.set(x - hinge, y, 0);
        add('primary', hex, wings[1]);
      } else {
        hex.position.set(x, y, 0);
        add('primary', hex, mirror);
      }
      segments.push(hex);
    }
  }
  const back = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0x2b2a26, roughness: 0.9 }));
  back.rotation.x = Math.PI / 2;
  back.rotation.y = Math.PI / 6;
  back.position.z = -0.1;
  add('isim', back, mirror);

  /* miroir secondaire et ses trois bras, repliables vers le bas */
  const secArm = new THREE.Group();
  const pivot = new THREE.Vector3(0, -1.0, 0.05);
  secArm.position.copy(pivot);
  mirror.add(secArm);
  const secPos = new THREE.Vector3(0, 0, 2.5).sub(pivot);
  const sec = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), gold());
  sec.rotation.x = Math.PI / 2;
  sec.position.copy(secPos);
  add('secondary', sec, secArm);
  const strutMat = () => new THREE.MeshStandardMaterial({ color: 0x3a3833, roughness: 0.7 });
  for (const p of [new THREE.Vector3(0, 1.3, 0.05), new THREE.Vector3(-1.2, -1.0, 0.05), new THREE.Vector3(1.2, -1.0, 0.05)]) add('secondary', strut(p.clone().sub(pivot), secPos, strutMat()), secArm);

  /* module d'instruments, derrière le miroir */
  add('isim', new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 0.7), new THREE.MeshStandardMaterial({ color: 0x4a4740, roughness: 0.85 })), mirror).position.set(0, 0, -0.55);
  add('isim', new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.1, 0.34), new THREE.MeshStandardMaterial({ color: 0x3a3833, roughness: 0.85 }))).position.set(0, -0.5, -0.3);

  /* bouclier thermique : cinq couches */
  const kite = new THREE.Shape();
  const K: [number, number][] = [
    [-3.3, 0],
    [-1.6, 1.75],
    [1.9, 1.75],
    [3.6, 0],
    [1.9, -1.75],
    [-1.6, -1.75],
  ];
  K.forEach(([x, y], i) => (i ? kite.lineTo(x, y) : kite.moveTo(x, y)));
  kite.closePath();
  const layers: THREE.Mesh[] = [];
  for (let k = 0; k < 5; k++) {
    const layer = new THREE.Mesh(
      new THREE.ShapeGeometry(kite),
      new THREE.MeshPhongMaterial({ color: k === 0 ? 0xd9cfe0 : 0xc4b6cd, specular: 0xffffff, shininess: 60, side: THREE.DoubleSide, opacity: 0.94 }),
    );
    layer.rotation.x = -Math.PI / 2;
    layer.rotation.z = Math.PI / 2;
    layer.userData.k = k;
    add('shield', layer);
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(layer.geometry), new THREE.LineBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.35 }));
    layer.add(outline);
    layers.push(layer);
  }

  /* plateforme, panneau solaire, antenne */
  add('bus', new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 1.0), new THREE.MeshStandardMaterial({ color: PALETTE.stone, roughness: 0.7 }))).position.set(0, -1.75, 0);
  add('bus', new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 1.9), new THREE.MeshPhongMaterial({ color: 0x35525a, specular: 0x88aab0, shininess: 40 }))).position.set(0, -1.95, -1.5);
  const dish = add('bus', new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 24, 1, true), new THREE.MeshStandardMaterial({ color: PALETTE.ivory, side: THREE.DoubleSide, roughness: 0.6 })));
  dish.position.set(0.25, -2.12, 0.3);

  const all = Object.values(parts).flat();
  // chaque matériau garde son opacité de base ; la sélection règle un facteur `dim`
  for (const m of all) {
    const mat = m.material as THREE.Material;
    mat.userData.base = m.userData.part === 'shield' ? 0.94 : 1;
    mat.opacity = mat.userData.base;
  }

  const setUnfold = (u: number) => {
    const sh = ease(clamp01(u / 0.45));
    const arm = ease(clamp01((u - 0.45) / 0.25));
    const wing = ease(clamp01((u - 0.7) / 0.3));
    for (const l of layers) {
      const k = l.userData.k as number;
      const spread = 0.12 + 0.88 * sh;
      l.scale.set((1 - k * 0.035) * spread, (1 - k * 0.035) * (0.25 + 0.75 * sh), 1);
      l.position.y = -1.05 - k * 0.085 * (0.25 + 0.75 * sh) - (1 - sh) * 0.35;
    }
    secArm.rotation.x = (1 - arm) * Math.PI * 0.47;
    wings[0].rotation.y = -(1 - wing) * Math.PI * 0.5;
    wings[1].rotation.y = (1 - wing) * Math.PI * 0.5;
  };
  setUnfold(1);
  prepareFade(group);

  const setSelection = (id: string | null) => {
    for (const m of all) {
      const mat = m.material as THREE.Material;
      mat.userData.dim = !id || m.userData.part === id ? 1 : 0.16;
    }
  };

  const ANCHORS: Record<string, THREE.Vector3> = {
    primary: new THREE.Vector3(-1.4, 2.0, 0.1),
    secondary: new THREE.Vector3(0, 1.0, 2.5),
    shield: new THREE.Vector3(2.6, -1.2, 0),
    isim: new THREE.Vector3(0, 0.95, -0.9),
    bus: new THREE.Vector3(0.4, -1.95, 0),
  };

  return { group, parts, all, segments, setUnfold, setSelection, anchor: (id) => ANCHORS[id]?.clone() ?? new THREE.Vector3() };
}
