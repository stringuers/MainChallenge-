import * as THREE from 'three';
import { PALETTE } from './stage';

export function edges(geo: THREE.BufferGeometry, color: number, opacity: number, dashed = false) {
  const e = new THREE.EdgesGeometry(geo, 20);
  const mat = dashed
    ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.07, gapSize: 0.05 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const l = new THREE.LineSegments(e, mat);
  if (dashed) l.computeLineDistances();
  return l;
}

/** Un artefact procédural distinct par monde — aucun modèle externe. */
export function artifact(world: number): THREE.Group {
  const g = new THREE.Group();
  const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.15, ...o });
  switch (world) {
    case 0: {
      // Le Vivant : une membrane et son noyau
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 3), std(0xc9705c, { transparent: true, opacity: 0.32, roughness: 0.9 })));
      g.add(edges(new THREE.IcosahedronGeometry(0.46, 1), PALETTE.ivory, 0.45));
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), std(PALETTE.amber, { emissive: PALETTE.amber, emissiveIntensity: 0.5 })));
      break;
    }
    case 1: {
      // L'Intelligence : treillis emboîtés
      g.add(edges(new THREE.BoxGeometry(0.66, 0.66, 0.66), PALETTE.ivory, 0.75));
      const inner = edges(new THREE.BoxGeometry(0.38, 0.38, 0.38), PALETTE.stone, 0.8);
      inner.rotation.set(0.6, 0.6, 0);
      g.add(inner);
      g.add(edges(new THREE.OctahedronGeometry(0.46), PALETTE.amber, 0.95));
      break;
    }
    case 2: {
      // La Planète : un globe et ses courbes de niveau
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 20), std(PALETTE.mineral, { roughness: 0.9 })));
      for (let i = -2; i <= 2; i++) {
        const lat = i * 0.36;
        const t = new THREE.Mesh(new THREE.TorusGeometry(Math.cos(lat) * 0.42, 0.006, 6, 64), new THREE.MeshBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.6 }));
        t.rotation.x = Math.PI / 2;
        t.position.y = Math.sin(lat) * 0.42;
        g.add(t);
      }
      g.rotation.z = 0.41;
      break;
    }
    case 3: {
      // La Transformation : un flux de cuivre
      g.add(new THREE.Mesh(new THREE.TorusKnotGeometry(0.27, 0.055, 140, 12, 2, 3), std(PALETTE.copper, { metalness: 0.75, roughness: 0.32, emissive: PALETTE.copper, emissiveIntensity: 0.12 })));
      break;
    }
    case 4: {
      // L'Inconnu : orbites
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), std(PALETTE.ivory, { emissive: PALETTE.ivory, emissiveIntensity: 0.3 })));
      [0.26, 0.38, 0.5].forEach((r, i) => {
        const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 6, 80), new THREE.MeshBasicMaterial({ color: i === 1 ? PALETTE.amber : 0xa9bdbe }));
        t.rotation.set(1.1 + i * 0.5, i * 0.9, 0);
        g.add(t);
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: PALETTE.ivory }));
        body.position.set(r, 0, 0);
        t.add(body);
      });
      break;
    }
    default: {
      // L'Humanité : un cercle de présences reliées
      const pts: THREE.Vector3[] = [];
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const p = new THREE.Vector3(Math.cos(a) * 0.4, Math.sin(a * 2) * 0.07, Math.sin(a) * 0.4);
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), std(i % 3 === 0 ? PALETTE.amber : 0xd9a98a, { roughness: 0.8 }));
        s.position.copy(p);
        g.add(s);
        pts.push(p);
      }
      const seg: THREE.Vector3[] = [];
      for (let i = 0; i < n; i++) seg.push(pts[i], pts[(i + 1) % n], pts[i], pts[(i + 3) % n]);
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.5 })));
    }
  }
  return g;
}

/* ————————————————————————————————————————————————
   Motifs par exposition, pour la scène de la chronologie.
   Une forme par domaine scientifique ; les futurs possibles sont rendus
   « en esquisse » (arêtes en tirets ou en pointillés), comme l'étiquette de preuve.
   ———————————————————————————————————————————————— */

type Std = Partial<THREE.MeshStandardMaterialParameters>;
const std = (color: number, o: Std = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.15, ...o });
const basic = (color: number, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });

/** Petit générateur déterministe (mêmes formes à chaque visite). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function helix(turns = 2.2, r = 0.32, h = 1.5, cut = true): THREE.Group {
  const g = new THREE.Group();
  const n = 34;
  const bead = new THREE.SphereGeometry(0.045, 10, 8);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = t * turns * Math.PI * 2;
    const y = (t - 0.5) * h;
    const gap = cut && i >= 16 && i <= 17;
    const p1 = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * r, y, Math.sin(a + Math.PI) * r);
    for (const p of [p1, p2]) {
      const m = new THREE.Mesh(bead, std(gap ? PALETTE.amber : 0xc9705c, gap ? { emissive: PALETTE.amber, emissiveIntensity: 0.6 } : {}));
      m.position.copy(p);
      g.add(m);
    }
    if (i % 2 === 0 && !gap) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2]), new THREE.LineBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.45 })));
  }
  return g;
}

function cell(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 3), std(0xc9705c, { transparent: true, opacity: 0.28, roughness: 0.9 })));
  g.add(edges(new THREE.IcosahedronGeometry(0.6, 1), PALETTE.ivory, 0.4));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), std(PALETTE.amber, { emissive: PALETTE.amber, emissiveIntensity: 0.45 })));
  // cellules filles : la reprogrammation ouvre plusieurs destins
  [0, 2.1, 4.2].forEach((a) => {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), std(0xd9a98a, { transparent: true, opacity: 0.7 }));
    c.position.set(Math.cos(a) * 0.95, Math.sin(a * 1.3) * 0.25, Math.sin(a) * 0.95);
    g.add(c);
  });
  return g;
}

function mrna(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 20), std(0xd9a98a, { transparent: true, opacity: 0.22, roughness: 1 })));
  g.add(edges(new THREE.IcosahedronGeometry(0.58, 2), PALETTE.ivory, 0.25));
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    pts.push(new THREE.Vector3(Math.sin(t * 9) * 0.28, (t - 0.5) * 0.8, Math.cos(t * 7) * 0.22));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.03, 6), std(PALETTE.amber, { emissive: PALETTE.amber, emissiveIntensity: 0.35 })));
  return g;
}

function globe(shell: 'none' | 'hole' | 'closed' = 'none'): THREE.Group {
  const g = artifact(2);
  g.scale.setScalar(1.25);
  if (shell !== 'none') {
    const geo = shell === 'hole' ? new THREE.SphereGeometry(0.62, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.8) : new THREE.SphereGeometry(0.62, 40, 20);
    const s = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x9fc0c4, transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 1 }));
    g.add(s);
    g.add(edges(new THREE.SphereGeometry(0.62, 16, 8, 0, Math.PI * 2, 0, shell === 'hole' ? Math.PI * 0.8 : Math.PI), PALETTE.mineral, 0.35));
  }
  return g;
}

function ringOfMarkers(n: number, r: number, lit: number): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.035, 8, 6);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const m = new THREE.Mesh(geo, basic(i < lit ? PALETTE.amber : PALETTE.stone));
    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.add(m);
  }
  return g;
}

function strata(): THREE.Group {
  const g = new THREE.Group();
  const cols = [0x6f6a5f, 0x8a8273, 0x9b978d, 0xb9b2a2, 0xe5dfd2];
  cols.forEach((c, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.5 - i * 0.12, 0.16, 0.9 - i * 0.06), std(c, { roughness: 0.95 }));
    b.position.y = -0.4 + i * 0.17;
    g.add(b);
  });
  // la chambre forte et ses graines
  const vault = edges(new THREE.BoxGeometry(0.7, 0.28, 0.5), PALETTE.amber, 0.9);
  vault.position.y = -0.24;
  g.add(vault);
  const seed = new THREE.SphereGeometry(0.03, 8, 6);
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(seed, basic(PALETTE.amber));
    m.position.set(-0.26 + (i % 5) * 0.13, -0.3 + Math.floor(i / 5) * 0.1, 0);
    g.add(m);
  }
  return g;
}

function burst(): THREE.Group {
  const g = new THREE.Group();
  const rand = seeded(12);
  const seg: THREE.Vector3[] = [];
  for (let i = 0; i < 46; i++) {
    const v = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(0.35 + rand() * 0.75);
    seg.push(new THREE.Vector3(), v);
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.6 })));
  // deux photons : le canal de désintégration recherché
  const ph = [new THREE.Vector3(1.15, 0.35, 0.1), new THREE.Vector3(-1.15, -0.35, -0.1)];
  for (const p of ph) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), p]), new THREE.LineBasicMaterial({ color: PALETTE.amber })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), std(PALETTE.ivory, { emissive: PALETTE.amber, emissiveIntensity: 0.8 })));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.6, 6), basic(PALETTE.ivory, 0.35));
  beam.rotation.z = Math.PI / 2;
  beam.rotation.y = 0.4;
  g.add(beam);
  return g;
}

function network(): THREE.Group {
  const g = new THREE.Group();
  const layers = [4, 6, 6, 3];
  const nodes: THREE.Vector3[][] = layers.map((n, li) => Array.from({ length: n }, (_, i) => new THREE.Vector3((li - 1.5) * 0.48, (i - (n - 1) / 2) * 0.22, 0)));
  const geo = new THREE.SphereGeometry(0.045, 12, 8);
  nodes.flat().forEach((p, i) => {
    const m = new THREE.Mesh(geo, std(i % 5 === 0 ? PALETTE.amber : PALETTE.ivory, { emissive: i % 5 === 0 ? PALETTE.amber : 0x000000, emissiveIntensity: 0.5 }));
    m.position.copy(p);
    g.add(m);
  });
  const seg: THREE.Vector3[] = [];
  for (let l = 0; l < nodes.length - 1; l++) for (const a of nodes[l]) for (const b of nodes[l + 1]) seg.push(a, b);
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.32 })));
  return g;
}

function protein(): THREE.Group {
  const g = new THREE.Group();
  const rand = seeded(2021);
  const pts: THREE.Vector3[] = [];
  const p = new THREE.Vector3();
  const dir = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < 26; i++) {
    dir.add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(1.3)).normalize();
    p.addScaledVector(dir, 0.16);
    if (p.length() > 0.6) p.multiplyScalar(0.6 / p.length());
    pts.push(p.clone());
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.04, 8), std(PALETTE.amber, { roughness: 0.4, emissive: 0x4a3008 })));
  g.add(edges(new THREE.IcosahedronGeometry(0.78, 1), PALETTE.stone, 0.25));
  return g;
}

function laserFusion(): THREE.Group {
  const g = new THREE.Group();
  const hohl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 28, 1, true), std(PALETTE.amber, { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }));
  g.add(hohl);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), std(PALETTE.ivory, { emissive: PALETTE.amber, emissiveIntensity: 1 })));
  const seg: THREE.Vector3[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const up = i % 2 ? 1 : -1;
    seg.push(new THREE.Vector3(Math.cos(a) * 1.1, up * 0.95, Math.sin(a) * 1.1), new THREE.Vector3(Math.cos(a) * 0.12, up * 0.27, Math.sin(a) * 0.12));
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: 0xffd8a8, transparent: true, opacity: 0.5 })));
  return g;
}

function tokamak(): THREE.Group {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 20, 64), std(PALETTE.copper, { metalness: 0.7, roughness: 0.35 }));
  t.rotation.x = Math.PI / 2;
  g.add(t);
  for (let i = 0; i < 12; i++) {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 24), std(PALETTE.stone));
    const a = (i / 12) * Math.PI * 2;
    c.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
    c.rotation.y = -a;
    g.add(c);
  }
  return g;
}

function solar(n = 4): THREE.Group {
  const g = new THREE.Group();
  const panel = new THREE.BoxGeometry(0.42, 0.02, 0.28);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 3; j++) {
      const p = new THREE.Mesh(panel, new THREE.MeshPhongMaterial({ color: 0x35525a, specular: 0xbfd8dc, shininess: 70 }));
      p.position.set((i - (n - 1) / 2) * 0.5, -0.15, (j - 1) * 0.42);
      p.rotation.x = -0.5;
      g.add(p);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 5), std(PALETTE.stone));
      pole.position.set(p.position.x, -0.32, p.position.z);
      g.add(pole);
    }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), std(PALETTE.amber, { emissive: PALETTE.amber, emissiveIntensity: 1 }));
  sun.position.set(0.7, 0.65, -0.4);
  g.add(sun);
  return g;
}

function library(): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5 + (i % 3) * 0.12, 0.34), std(i % 3 === 0 ? PALETTE.amber : 0xd9a98a, { roughness: 0.8 }));
    b.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
    b.rotation.y = -a;
    g.add(b);
  }
  g.add(artifact(5));
  return g;
}

const BUILDERS: Record<string, () => THREE.Object3D> = {
  ips: cell,
  crispr: () => helix(),
  mrna,
  crpd: () => artifact(5),
  polio: () => {
    const g = artifact(5);
    g.add(ringOfMarkers(47, 0.72, 47));
    return g;
  },
  seedvault: strata,
  paris: () => {
    const g = globe();
    g.add(ringOfMarkers(40, 0.78, 40));
    return g;
  },
  ozone: () => globe('hole'),
  higgs: burst,
  deeplearning: network,
  alphafold: protein,
  fusion: laserFusion,
  solar: () => solar(),
  'f-renouvelables': () => solar(6),
  'f-30x30': () => {
    const g = globe();
    g.add(ringOfMarkers(30, 0.8, 9));
    return g;
  },
  'f-therapies': () => helix(2.2, 0.32, 1.5, false),
  'f-ia-science': network,
  'f-fusion': tokamak,
  'f-ozone': () => globe('closed'),
  'f-bibliotheque': library,
};

const WORLD_N: Record<string, number> = { vivant: 0, intelligence: 1, planete: 2, transformation: 3, inconnu: 4, humanite: 5 };

/** Rend un objet « en esquisse » : arêtes en tirets (recherche, plausible) ou en pointillés (imaginé, question). */
function sketch(obj: THREE.Object3D, dotted: boolean) {
  const meshes: THREE.Mesh[] = [];
  obj.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  for (const m of meshes) {
    const mat = m.material as THREE.MeshStandardMaterial;
    const color = mat.color ? mat.color.getHex() : PALETTE.ivory;
    mat.transparent = true;
    mat.opacity = Math.min(mat.opacity, 0.14);
    mat.depthWrite = false;
    const e = new THREE.LineSegments(
      new THREE.EdgesGeometry(m.geometry, 24),
      new THREE.LineDashedMaterial({ color, transparent: true, opacity: 0.85, dashSize: dotted ? 0.012 : 0.05, gapSize: dotted ? 0.04 : 0.035 }),
    );
    e.computeLineDistances();
    m.add(e);
  }
  obj.traverse((o) => {
    const l = o as THREE.LineSegments;
    if (l.isLineSegments && !(l.material instanceof THREE.LineDashedMaterial)) {
      const mat = l.material as THREE.LineBasicMaterial;
      mat.opacity = Math.min(mat.opacity ?? 1, 0.4);
      mat.transparent = true;
    }
  });
}

/** Motif 3D d'une exposition (hors salles à scène dédiée). Taille ≈ 1,6 unité. */
export function buildMotif(e: { id: string; world: string; evidence: string }): THREE.Group {
  const g = new THREE.Group();
  const inner = (BUILDERS[e.id] ?? (() => artifact(WORLD_N[e.world] ?? 4)))();
  g.add(inner);
  if (e.evidence !== 'histoire') sketch(inner, e.evidence === 'imagine' || e.evidence === 'question');
  g.scale.setScalar(BUILDERS[e.id] ? 1.35 : 2.2);
  return g;
}

/* ——— fondu des groupes : opacité de base × facteur de partie × fondu ——— */

/** Mémorise l'opacité d'origine de chaque matériau et le rend transparent. */
export function prepareFade(root: THREE.Object3D) {
  root.traverse((o) => {
    const mats = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!mats) return;
    for (const m of Array.isArray(mats) ? mats : [mats]) {
      if (m.userData.base === undefined) m.userData.base = m.opacity;
      m.transparent = true;
    }
  });
}

/** Applique le fondu `k` (0 → 1) et le facteur `dim` propre à chaque matériau. */
export function applyFade(root: THREE.Object3D, k: number) {
  root.traverse((o) => {
    const mats = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!mats) return;
    for (const m of Array.isArray(mats) ? mats : [mats]) m.opacity = (m.userData.base ?? 1) * (m.userData.dim ?? 1) * k;
  });
}
