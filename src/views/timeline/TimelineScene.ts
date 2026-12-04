import * as THREE from 'three';
import { EXHIBITS, YEARS, YEAR_END, YEAR_PIVOT, YEAR_START, EVIDENCE_LABEL, WORLDS, WORLD_INDEX, exhibit } from '../../data';
import type { WorldId } from '../../data';
import { chirpModel, N as CHIRP_N, T_MERGE } from '../../interactives/Chirp';
import { JWST_VIEWS } from '../../interactives/jwstData';
import { buildJwst } from '../../three/jwstModel';
import { applyFade, buildMotif, prepareFade } from '../../three/motifs';
import { PALETTE, createStage, dragInertia, glowTexture } from '../../three/stage';

/**
 * LA SCÈNE DE LA FRISE — un seul moteur de rendu pour toute la visite de la chronologie.
 *
 * Le temps est un axe dans l'espace : trait plein jusqu'en 2026, tirets pour les horizons,
 * pointillés pour les futurs imaginés, et une porte vermillon à la bascule.
 * La caméra glisse vers l'année affichée ; l'objet de chaque exposition est construit
 * à la première demande, gardé en cache, puis libéré avec la scène.
 */

export interface SceneTarget {
  year: number;
  id?: string;
  world?: WorldId;
}
export interface GwParams {
  t: number;
}
export interface BhParams {
  ring: boolean;
  shadow: boolean;
  earth: boolean;
}
export interface JwstParams {
  unfold: number;
  part: string | null;
}
export interface BioParams {
  target: string;
}
export interface SceneParams {
  gw: GwParams;
  blackhole: BhParams;
  jwst: JwstParams;
  'f-biosignatures': BioParams;
}

export interface TimelineScene {
  show: (t: SceneTarget) => void;
  /** Inspection (objet épinglé, cadrage de face) ou exploration (vue de trois quarts le long du chemin). */
  setInspect: (on: boolean) => void;
  /** Aperçu d'un jalon sans déplacer la caméra : repère mis en évidence et miniature au-dessus. */
  preview: (id: string | null) => void;
  set: <K extends keyof SceneParams>(id: K, p: SceneParams[K]) => void;
  setOverview: (enabled: boolean) => void;
  setReduced: (r: boolean) => void;
  onPick: (cb: (part: string) => void) => void;
  dispose: () => void;
}

const SP = 1.25;
const AXIS_Y = -1.25;
/** L'axe passe derrière les objets, comme une ligne d'horizon. */
const LANE_GAP = 3.1;
const laneDepth = (world: WorldId) => (WORLD_INDEX[world] - (WORLDS.length - 1) / 2) * LANE_GAP;
const xOf = (y: number) => (y - YEAR_PIVOT) * SP;

/**
 * Mélange additif sur le canal couleur seulement : le canvas est transparent,
 * un alpha cumulé assombrirait la page derrière les zones presque noires.
 */
function glowBlend<M extends THREE.Material>(m: M): M {
  m.blending = THREE.CustomBlending;
  m.blendEquation = THREE.AddEquation;
  m.blendSrc = THREE.SrcAlphaFactor;
  m.blendDst = THREE.OneFactor;
  m.blendSrcAlpha = THREE.ZeroFactor;
  m.blendDstAlpha = THREE.OneFactor;
  return m;
}

interface Label {
  el: HTMLElement;
  obj: THREE.Object3D;
  offset: THREE.Vector3;
  on: boolean;
}

interface Content {
  root: THREE.Group;
  spin: THREE.Group;
  fade: number;
  goal: number;
  dist: number;
  camY: number;
  lookY: number;
  idleSpin: boolean;
  /** Orientation visée (inclinaison, rotation) ; null quand le visiteur a la main. */
  aim: [number, number] | null;
  labels: Label[];
  update?: (dt: number, time: number) => boolean;
  set?: (p: unknown) => void;
}

export function createTimelineScene(
  host: HTMLElement,
  opts: { reduced: boolean; onSelect: (t: SceneTarget) => void; onMove: (t: { year: number; world: WorldId }) => void },
): TimelineScene {
  let reduced = opts.reduced;
  const stage = createStage(host, { fov: 34, far: 200 });
  const { scene, camera, canvas } = stage;
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'grab';

  const labelLayer = document.createElement('div');
  labelLayer.className = 'tl-labels';
  labelLayer.setAttribute('aria-hidden', 'true');
  host.appendChild(labelLayer);

  const glow = glowTexture();

  scene.add(new THREE.AmbientLight(0xffffff, 1.0));
  const key = new THREE.DirectionalLight(0xfff0d8, 2.4);
  key.position.set(4, 6, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc0c4, 1.1);
  rim.position.set(-5, 2, -4);
  scene.add(rim);

  /* ——— l'axe du temps ——— */
  const axis = new THREE.Group();
  scene.add(axis);
  const markers = new Map<string, THREE.Mesh>();
  const floors: THREE.Mesh[] = [];
  const start = xOf(YEAR_START), end = xOf(YEAR_END);
  const platform = (width: number, depth: number, x: number, z: number, color: THREE.ColorRepresentation, y = AXIS_Y) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, .09, depth), new THREE.MeshStandardMaterial({color}));
    mesh.position.set(x,y,z);
    axis.add(mesh);
    return mesh;
  };
  /** Texte peint au sol : il se lit comme une signalétique de musée et reste derrière les objets. */
  const paint = (text: string, color: string, width: number, weight = 500) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d');
    if (ctx) {
      let size = 52;
      ctx.font = `${weight} ${size}px "Space Grotesk Variable", system-ui, sans-serif`;
      while (size > 26 && ctx.measureText(text).width > 496) {
        size -= 2;
        ctx.font = `${weight} ${size}px "Space Grotesk Variable", system-ui, sans-serif`;
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(text, 256, 50);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, (width * 96) / 512), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  // les années, peintes le long du chemin où l'on se trouve
  const yearRow = new THREE.Group();
  axis.add(yearRow);
  for (const y of YEARS) {
    const t = paint(String(y), y === YEAR_PIVOT ? '#ff9082' : y % 5 === 0 || y === YEAR_START || y === YEAR_END ? '#f3efe6' : '#b4afa3', 1.15, y % 5 === 0 ? 600 : 500);
    t.position.set(xOf(y), AXIS_Y + 0.055, 0.66);
    yearRow.add(t);
  }
  const laneNames: THREE.Mesh[] = [];
  const markerRound = new THREE.SphereGeometry(.15, 12, 8);
  const markerFuture = new THREE.OctahedronGeometry(.2);
  for (const w of WORLDS) {
    const z = laneDepth(w.id);
    // le nom du monde, peint sur son chemin un peu en retrait de la position : toujours dans le champ
    const name = paint(w.name.toUpperCase(), w.accent, 2.4, 600);
    name.position.set(0, AXIS_Y + 0.055, z - 0.5);
    axis.add(name);
    laneNames.push(name);
    const floor = platform(end - start + 1, 1.65, 0, z, new THREE.Color(w.accent).multiplyScalar(.14));
    floor.userData.world = w.id;
    floors.push(floor);
    const track = (from: number, to: number, dashed: boolean) => {
      const points = [from,to].map(x => new THREE.Vector3(x, AXIS_Y + .06, z));
      const material = dashed ? new THREE.LineDashedMaterial({color:w.accent,dashSize:.22,gapSize:.15}) : new THREE.LineBasicMaterial({color:w.accent});
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material);
      line.computeLineDistances();
      axis.add(line);
    };
    track(start,0,false);
    track(0,end,true);
    const ticks = YEARS.flatMap(y => [-.16,.16].map(d => new THREE.Vector3(xOf(y),AXIS_Y+.07,z+d)));
    axis.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks),new THREE.LineBasicMaterial({color:w.accent})));
    if (WORLD_INDEX[w.id] < WORLDS.length-1) {
      for (const year of [2011 + WORLD_INDEX[w.id]*2,2039 - WORLD_INDEX[w.id]]) {
        platform(.55, LANE_GAP, xOf(year), z+LANE_GAP/2, '#42413b', AXIS_Y-.04);
      }
    }
  }
  platform(.72, WORLDS.length*LANE_GAP, 0, 0, '#9c5045', AXIS_Y+.01);
  // 2026 : une arche vermillon enjambe les six chemins — le repère de la bascule
  {
    const z0 = laneDepth(WORLDS[0].id) - 1.25;
    const z1 = laneDepth(WORLDS[WORLDS.length - 1].id) + 1.25;
    const mat = new THREE.MeshStandardMaterial({ color: PALETTE.vermilion, roughness: 0.6, emissive: 0x3a120c });
    for (const z of [z0, z1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.3, 0.09), mat);
      post.position.set(0, AXIS_Y + 1.65, z);
      axis.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, z1 - z0 + 0.09), mat);
    beam.position.set(0, AXIS_Y + 3.3, (z0 + z1) / 2);
    axis.add(beam);
    for (const w of WORLDS) {
      const sign = paint('2026 · AUJOURD’HUI', '#ff9082', 1.9, 600);
      sign.rotation.z = Math.PI / 2;
      sign.position.set(-0.62, AXIS_Y + 0.06, laneDepth(w.id));
      axis.add(sign);
    }
  }
  // « vous êtes ici » : un anneau au sol et un fil de lumière
  const beacon = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(0.46, 0.55, 48);
  ringGeo.rotateX(-Math.PI / 2);
  beacon.add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: PALETTE.amber, transparent: true, opacity: 0.9, depthWrite: false })));
  beacon.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.6, 0)]), new THREE.LineBasicMaterial({ color: PALETTE.amber, transparent: true, opacity: 0.35 })));
  beacon.position.y = AXIS_Y + 0.07;
  scene.add(beacon);
  // zones de sélection plus larges que les repères : un jalon visible se touche facilement
  const hitAreas: THREE.Mesh[] = [];
  const hitGeo = new THREE.BoxGeometry(1.0, 0.8, 1.0);
  const hitMat = new THREE.MeshBasicMaterial();
  for (const e of EXHIBITS) {
    const future = e.evidence !== 'histoire';
    const m = new THREE.Mesh(future ? markerFuture : markerRound, new THREE.MeshBasicMaterial({color: PALETTE.ivory, wireframe: future}));
    const peers = EXHIBITS.filter(other => other.year === e.year && other.world === e.world);
    m.position.set(xOf(e.year), AXIS_Y+.24, laneDepth(e.world)+(peers.indexOf(e)-(peers.length-1)/2)*.55);
    m.userData.exhibit = e.id;
    axis.add(m);
    markers.set(e.id,m);
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.visible = false;
    hit.position.copy(m.position);
    hit.position.z += 0.2;
    hit.userData.exhibit = e.id;
    axis.add(hit);
    hitAreas.push(hit);
    // légende peinte au sol, comme un cartel : sa largeur s'adapte aux jalons voisins du même chemin
    const gap = Math.min(...EXHIBITS.filter((o) => o.world === e.world && o.year !== e.year).map((o) => Math.abs(o.year - e.year)), 9);
    const caption = paint(e.short, future ? '#d8d2c4' : '#f3efe6', Math.max(1.05, Math.min(1.8, gap * SP * 0.94)), 500);
    caption.position.set(m.position.x, AXIS_Y + 0.056, m.position.z + 0.36);
    axis.add(caption);
  }

  // l'environnement s'efface un peu pendant l'inspection, comme sous un projecteur
  prepareFade(axis);
  let envFade = 1;

  /* ——— contenus ——— */
  const contents = new Map<string, Content>();
  let active: Content | null = null;
  let pickCb: (part: string) => void = () => {};
  const pickables: THREE.Mesh[] = [];
  let pickContent: Content | null = null;

  const label = (text: string, obj: THREE.Object3D, offset: THREE.Vector3, cls = ''): Label => {
    const el = document.createElement('span');
    el.className = `tl-label ${cls}`;
    el.textContent = text;
    el.hidden = true;
    labelLayer.appendChild(el);
    return { el, obj, offset, on: false };
  };

  const makeContent = (year: number, inner: THREE.Object3D, o: Partial<Content> = {}): Content => {
    const root = new THREE.Group();
    const spin = new THREE.Group();
    root.add(spin);
    spin.add(inner);
    root.position.x = xOf(year);
    root.visible = false;
    scene.add(root);
    prepareFade(root);
    applyFade(root, 0);
    return { root, spin, fade: 0, goal: 0, dist: 5.6, camY: 0.55, lookY: 0, idleSpin: true, aim: null, labels: [], ...o };
  };

  /* La première onde gravitationnelle : la grille de l'espace-temps et le couple de trous noirs. */
  const buildGw = (year: number): Content => {
    const m = chirpModel();
    const g = new THREE.Group();
    g.position.y = -0.35;
    const grid = new THREE.PlaneGeometry(6.4, 6.4, 64, 64);
    grid.rotateX(-Math.PI / 2);
    const pos = grid.attributes.position as THREE.BufferAttribute;
    const base = Float32Array.from(pos.array as Float32Array);
    g.add(new THREE.Mesh(grid, new THREE.MeshBasicMaterial({ color: PALETTE.stone, wireframe: true, transparent: true, opacity: 0.34 })));
    const hole = (r: number) => {
      const h = new THREE.Group();
      h.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: 0x0a0a09 })));
      const s = new THREE.Sprite(glowBlend(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })));
      s.scale.setScalar(r * 5);
      h.add(s);
      g.add(h);
      return h;
    };
    const a = hole(0.17);
    const b = hole(0.15);
    const one = hole(0.23);
    let t = 0.12;
    let ph = 0;
    let spinA = 0;
    const update = (dt: number) => {
      const i = Math.min(CHIRP_N - 1, Math.round(t * (CHIRP_N - 1)));
      const f = m.freq[i];
      const amp = m.amp[i];
      const merged = t >= T_MERGE;
      if (!reduced) {
        ph += dt * (2.2 + (f / 60) * 9);
        spinA += dt * (0.6 + (f / 60) * 7) * (merged ? 0 : 1);
      } else {
        ph = m.orbit[i] * 2;
        spinA = 0;
      }
      const R = 1.25 * m.sep[i];
      const ang = m.orbit[i] + spinA;
      a.visible = b.visible = !merged;
      one.visible = merged;
      a.position.set(Math.cos(ang) * R * 0.45, 0.25, Math.sin(ang) * R * 0.45);
      b.position.set(-Math.cos(ang) * R * 0.55, 0.25, -Math.sin(ang) * R * 0.55);
      one.position.set(0, 0.25, 0);
      const k = 1.4 + (f / 60) * 4.2;
      const depth = merged ? 0.62 : 0.5;
      for (let v = 0; v < pos.count; v++) {
        const x = base[v * 3];
        const z = base[v * 3 + 2];
        const r = Math.hypot(x, z);
        const well = -depth / (1 + r * r * 1.8);
        const wave = amp * 0.3 * Math.sin(k * r - ph) * Math.exp(-r * 0.25) * Math.min(1, r * 1.5);
        pos.setY(v, well + wave);
      }
      pos.needsUpdate = true;
      return !reduced;
    };
    const c = makeContent(year, g, { dist: 7.4, camY: 2.9, lookY: -0.45, idleSpin: false, update });
    c.set = (p) => {
      t = (p as GwParams).t;
      stage.invalidate();
    };
    return c;
  };

  /* La première image d'un trou noir : ombre, anneau de lumière et disque, à faire tourner. */
  const buildBlackHole = (year: number): Content => {
    const g = new THREE.Group();
    const halo = new THREE.Sprite(glowBlend(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })));
    halo.scale.setScalar(5);
    g.add(halo);
    // disque d'accrétion : plus brillant du côté où la matière vient vers nous
    const disk = new THREE.RingGeometry(0.78, 1.95, 160, 8);
    const dp = disk.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(dp.count * 3);
    const hot = new THREE.Color(0xffe8c4);
    const warm = new THREE.Color(0xb9582a);
    const tmp = new THREE.Color();
    for (let v = 0; v < dp.count; v++) {
      const x = dp.getX(v);
      const y = dp.getY(v);
      const r = Math.hypot(x, y);
      const th = Math.atan2(y, x);
      const doppler = Math.pow(0.5 + 0.5 * Math.cos(th), 2);
      const fall = Math.pow(1 - (r - 0.78) / 1.17, 1.6);
      tmp.copy(warm).lerp(hot, doppler * 0.85).multiplyScalar(0.25 + fall * (0.4 + doppler * 0.9));
      col.set([tmp.r, tmp.g, tmp.b], v * 3);
    }
    disk.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const diskMesh = new THREE.Mesh(disk, glowBlend(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
    diskMesh.rotation.x = -Math.PI / 2;
    g.add(diskMesh);
    const shadow = new THREE.Mesh(new THREE.SphereGeometry(0.52, 40, 28), new THREE.MeshBasicMaterial({ color: 0x050505 }));
    g.add(shadow);
    // l'anneau de photons se voit sous tous les angles : il fait face à la caméra
    const face = new THREE.Group();
    g.add(face);
    const ringMat = glowBlend(new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.66, 128), ringMat);
    face.add(ring);
    const dashed = (r: number, color: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 128; i++) pts.push(new THREE.Vector3(Math.cos((i / 128) * Math.PI * 2) * r, Math.sin((i / 128) * Math.PI * 2) * r, 0.01));
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: 0.06, gapSize: 0.045, transparent: true }));
      l.computeLineDistances();
      l.visible = false;
      face.add(l);
      return l;
    };
    const shadowMark = dashed(0.5, PALETTE.ivory);
    const ringMark = dashed(0.76, PALETTE.amber);
    let p: BhParams = { ring: false, shadow: false, earth: false };
    let pulse = 0;
    const c = makeContent(year, g, { dist: 5.4, camY: 0.45, idleSpin: false, aim: [0.28, 0] });
    c.labels.push(label('Ombre centrale', face, new THREE.Vector3(0, 0, 0), 'is-center'), label('Anneau de lumière', face, new THREE.Vector3(0.48, 0.62, 0), 'is-amber'));
    c.update = (dt) => {
      face.quaternion.copy(camera.quaternion);
      g.updateMatrixWorld();
      // compense la rotation du groupe pour que l'anneau reste face à la caméra
      const inv = new THREE.Quaternion();
      c.spin.getWorldQuaternion(inv);
      face.quaternion.premultiply(inv.invert());
      if (p.ring && !reduced) {
        pulse += dt * 3;
        ringMat.userData.dim = 1 + Math.sin(pulse) * 0.15;
      } else ringMat.userData.dim = p.ring ? 1.15 : 1;
      return p.ring && !reduced;
    };
    c.set = (np) => {
      const prev = p;
      p = np as BhParams;
      shadowMark.visible = p.shadow;
      ringMark.visible = p.ring;
      c.labels[0].on = p.shadow;
      c.labels[1].on = p.ring;
      if (p.earth !== prev.earth) c.aim = p.earth ? [1.36, c.spin.rotation.y] : [0.28, c.spin.rotation.y];
      stage.invalidate();
    };
    return c;
  };

  /* Le télescope Webb : déploiement et composants. */
  const buildWebb = (year: number): Content => {
    const model = buildJwst();
    const holder = new THREE.Group();
    holder.add(model.group);
    holder.scale.setScalar(0.6);
    holder.position.y = 0.3;
    const c = makeContent(year, holder, { dist: 6.6, camY: 0.7, idleSpin: false, aim: [0.1, -0.42] });
    c.spin.rotation.set(0.1, -0.42, 0);
    pickables.push(...model.all);
    pickContent = c;
    const partLabel = label('', model.group, new THREE.Vector3(), 'is-amber');
    c.labels.push(partLabel);
    let part: string | null = null;
    c.set = (np) => {
      const p = np as JwstParams;
      model.setUnfold(p.unfold);
      if (p.part !== part) {
        part = p.part;
        model.setSelection(part);
        if (part && JWST_VIEWS[part]) c.aim = JWST_VIEWS[part];
        partLabel.on = !!part;
        if (part) {
          partLabel.offset.copy(model.anchor(part));
          partLabel.el.textContent = { primary: 'Miroir primaire', secondary: 'Miroir secondaire', shield: 'Bouclier thermique', isim: 'Instruments', bus: 'Plateforme' }[part] ?? '';
        }
      }
      applyFade(c.root, c.fade);
      stage.invalidate();
    };
    return c;
  };

  /* Signes de vie : une planète passe devant son étoile ; son atmosphère filtre la lumière. */
  const buildBio = (year: number): Content => {
    const g = new THREE.Group();
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.95, 40, 28), new THREE.MeshBasicMaterial({ color: 0xffdcae }));
    star.position.set(0.5, 0.35, -2.6);
    g.add(star);
    const sg = new THREE.Sprite(glowBlend(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })));
    sg.scale.setScalar(5.5);
    sg.position.copy(star.position);
    g.add(sg);
    const planetMat = new THREE.MeshStandardMaterial({ color: 0x6f8a8c, roughness: 0.85 });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), planetMat);
    const atmoMat = glowBlend(new THREE.MeshBasicMaterial({ color: 0x9fc0c4, transparent: true, opacity: 0.4, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), atmoMat);
    planet.add(atmo);
    g.add(planet);
    const LOOK: Record<string, { p: number; a: number; o: number; s: number }> = {
      nu: { p: 0x8a8273, a: 0x000000, o: 0, s: 0.3 },
      tempere: { p: 0x48605f, a: 0x9fc0c4, o: 0.45, s: 0.34 },
      brume: { p: 0xb9b2a2, a: 0xe5dfd2, o: 0.7, s: 0.46 },
    };
    let travel = 0.5;
    const c = makeContent(year, g, { dist: 6.0, camY: 0.35, idleSpin: false });
    const place = () => planet.position.set(-1.0 + travel * 2.6, 0.2 + (travel - 0.5) * 0.25, -0.4);
    place();
    c.update = (dt) => {
      if (reduced) return false;
      travel = (travel + dt * 0.045) % 1;
      place();
      return true;
    };
    c.set = (np) => {
      const look = LOOK[(np as BioParams).target] ?? LOOK.tempere;
      planetMat.color.setHex(look.p);
      atmoMat.color.setHex(look.a);
      atmoMat.userData.base = look.o;
      atmo.visible = look.o > 0;
      planet.scale.setScalar(look.s / 0.34);
      applyFade(c.root, c.fade);
      stage.invalidate();
    };
    return c;
  };

  /* 2026 : le fleuve se divise en possibles. */
  const buildPivot = (): Content => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshBasicMaterial({ color: PALETTE.vermilion })));
    const branches: [number, number, number, boolean][] = [
      [2.6, 0.9, -0.7, false],
      [2.8, 0.05, 0.4, false],
      [2.4, -0.85, -0.2, true],
      [2.2, 0.5, 0.9, true],
    ];
    for (const [x, y, z, dotted] of branches) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(x * 0.4, 0, 0), new THREE.Vector3(x, y, z));
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), new THREE.LineDashedMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.75, dashSize: dotted ? 0.03 : 0.12, gapSize: 0.09 }));
      l.computeLineDistances();
      g.add(l);
    }
    const past = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.6, 0, 0), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.85 }));
    g.add(past);
    return makeContent(YEAR_PIVOT, g, { dist: 6.2, camY: 0.9, idleSpin: false });
  };

  /* Une année sans salle : un anneau vide sur l'axe. */
  const buildEmpty = (year: number): Content => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.7 }));
    g.add(ring);
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, AXIS_Y + 0.1, 0), new THREE.Vector3(0, -0.34, 0)]),
      new THREE.LineDashedMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.5, dashSize: 0.04, gapSize: 0.08 }),
    );
    beam.computeLineDistances();
    g.add(beam);
    return makeContent(year, g, { dist: 6.4, camY: 0.6, idleSpin: false });
  };

  const buildFor = (t: SceneTarget): Content => {
    if (!t.id) return t.year === YEAR_PIVOT ? buildPivot() : buildEmpty(t.year);
    const e = exhibit(t.id);
    if (!e) return buildEmpty(t.year);
    switch (e.id) {
      case 'gw':
        return buildGw(e.year);
      case 'blackhole':
        return buildBlackHole(e.year);
      case 'jwst':
        return buildWebb(e.year);
      case 'f-biosignatures':
        return buildBio(e.year);
      default:
        return makeContent(e.year, buildMotif(e), { dist: 5.4 });
    }
  };
  const keyOf = (t: SceneTarget) => t.id ?? `y${t.year}/${t.world}`;
  const pending: Partial<Record<string, unknown>> = {};

  /* ——— caméra ———
     Trois cadrages : exploration (trois quarts, le long du chemin), inspection (face à l'objet épinglé)
     et vue d'ensemble. Chaque changement est un trajet visible ; les longs trajets s'élèvent
     brièvement pour montrer d'où l'on part et où l'on arrive. Mouvement réduit : coupe franche. */
  interface Pose {
    px: number;
    py: number;
    pz: number;
    tx: number;
    ty: number;
    tz: number;
  }
  const here = { x: xOf(2022), z: laneDepth('inconnu') };
  let inspect = false;
  let aspect = 1;
  let overview = false;
  stage.onResize((w, h) => {
    aspect = w / h;
  });
  const goalPose = (): Pose => {
    if (overview) {
      const d = Math.max(23, (end - start + 4) / (2 * Math.tan((17 * Math.PI) / 180) * aspect) + 8);
      return { px: 0, py: d * 0.83, pz: d * 0.56, tx: 0, ty: AXIS_Y, tz: 0 };
    }
    const fit = Math.max(1, 1.2 / aspect);
    const c = active;
    if (inspect && c) {
      const x = c.root.position.x;
      const z = c.root.position.z;
      return { px: x, py: c.camY + 0.6, pz: z + c.dist * fit, tx: x, ty: c.lookY, tz: z };
    }
    return { px: here.x - 1.8, py: 4.6, pz: here.z + 8.2 * fit, tx: here.x + 1.3, ty: AXIS_Y + 0.5, tz: here.z - 0.5 };
  };
  const cur: Pose = goalPose();
  let tween: { from: Pose; t: number; dur: number; lift: number } | null = null;
  const retarget = () => {
    const to = goalPose();
    const travel = Math.hypot(to.tx - cur.tx, to.tz - cur.tz);
    if (reduced) {
      Object.assign(cur, to);
      tween = null;
    } else if (travel + Math.abs(to.pz - cur.pz) + Math.abs(to.py - cur.py) > 0.05) {
      tween = { from: { ...cur }, t: 0, dur: Math.min(1.35, 0.5 + travel * 0.04), lift: travel > 5 ? Math.min(5, travel * 0.22) : 0 };
      host.dataset.travel = 'en-cours';
    }
    stage.invalidate();
  };
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const stepCamera = (dt: number): boolean => {
    const g = goalPose();
    let moving = false;
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / tween.dur);
      const e = ease(tween.t);
      const arc = Math.sin(Math.PI * tween.t) * tween.lift;
      for (const k of ['px', 'py', 'pz', 'tx', 'ty', 'tz'] as const) cur[k] = tween.from[k] + (g[k] - tween.from[k]) * e;
      cur.py += arc;
      cur.pz += arc * 0.9;
      if (tween.t >= 1) tween = null;
      moving = true;
      // état lisible de l'extérieur (tests, styles) : un trajet est en cours
      host.dataset.travel = tween ? 'en-cours' : '';
    } else {
      const k = reduced ? 1 : Math.min(1, dt * 6);
      for (const key of ['px', 'py', 'pz', 'tx', 'ty', 'tz'] as const) {
        const d = g[key] - cur[key];
        if (Math.abs(d) > 0.001) moving = true;
        cur[key] += d * k;
      }
    }
    camera.position.set(cur.px, cur.py, cur.pz);
    camera.lookAt(cur.tx, cur.ty, cur.tz);
    // le repère « vous êtes ici » et les années suivent la position
    const bk = reduced ? 1 : Math.min(1, dt * 8);
    beacon.position.x += (here.x - beacon.position.x) * bk;
    beacon.position.z += (here.z - beacon.position.z) * bk;
    yearRow.position.z += (here.z - yearRow.position.z) * bk;
    for (const n of laneNames) n.position.x = beacon.position.x - 2.1;
    if (Math.abs(here.x - beacon.position.x) + Math.abs(here.z - beacon.position.z) > 0.002) moving = true;
    beacon.visible = !inspect || overview;
    const envGoal = inspect && !overview ? 0.32 : 1;
    if (Math.abs(envGoal - envFade) > 0.002) {
      envFade = reduced ? envGoal : envFade + (envGoal - envFade) * Math.min(1, dt * 5);
      applyFade(axis, envFade);
      moving = true;
    }
    return moving;
  };

  /* ——— geste : faire tourner l'objet affiché ——— */
  let idle = 0;
  const drag = dragInertia(canvas, (dx, dy) => {
    const c = active;
    if (!c) return;
    c.aim = null;
    idle = 0;
    c.spin.rotation.y += dx * 0.008;
    c.spin.rotation.x = THREE.MathUtils.clamp(c.spin.rotation.x + dy * 0.006, -1.2, 1.5);
    stage.invalidate();
  });
  const ray = new THREE.Raycaster();
  ray.params.Line = { threshold: 0.04 };
  ray.params.Points = { threshold: 0.04 };
  const mouse = new THREE.Vector2();
  /** L'objet présenté à cette position, s'il est sous le pointeur (exploration seulement). */
  const hitsActive = () => !!active && !inspect && !!activeId && ray.intersectObject(active.root, true).length > 0;
  const onClick = (e: MouseEvent) => {
    if (drag.wasDrag() || !active) return;
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    // en inspection, les composants de Webb ; sinon les jalons, puis l'objet présenté, puis le sol
    const targets = [...(inspect && active === pickContent ? pickables : []), ...hitAreas];
    const hit = ray.intersectObjects(targets, false)[0];
    if (!hit && hitsActive() && activeId) {
      const e = exhibit(activeId);
      if (e) opts.onSelect({ year: e.year, id: e.id });
      return;
    }
    if (!hit) {
      const floor = ray.intersectObjects(floors,false)[0];
      if (floor) {
        const year = Math.max(YEAR_START,Math.min(YEAR_END,YEAR_PIVOT+Math.round(floor.point.x/SP)));
        const world = floor.object.userData.world as WorldId;
        opts.onMove({ year, world });
      }
      return;
    }
    const target = exhibit(hit.object.userData.exhibit);
    if (target) opts.onSelect({year:target.year,id:target.id});
    else pickCb(hit.object.userData.part as string);
  };
  // In-scene hover stays anchored to the plinth. Only selecting moves the camera.
  const tooltip = document.createElement('div');
  tooltip.className = 'space-tooltip';
  tooltip.setAttribute('aria-hidden', 'true');
  tooltip.hidden = true;
  const ttTitle = document.createElement('strong');
  const ttMeta = document.createElement('span');
  const ttEv = document.createElement('span');
  ttEv.className = 'space-tooltip-ev';
  const ttCta = document.createElement('span');
  ttCta.className = 'space-tooltip-cta';
  tooltip.append(ttTitle, ttMeta, ttEv, ttCta);
  host.appendChild(tooltip);
  /** Où accrocher l'aperçu : au-dessus du repère, ou au-dessus de l'objet présenté. */
  const anchorOf = (id: string) => {
    if (id === activeId && active && !inspect) return new THREE.Vector3(active.root.position.x, 1.5, active.root.position.z);
    const m = markers.get(id);
    return m ? m.position.clone().add(new THREE.Vector3(0, id === activeId ? 0.4 : 1.15, 0)) : null;
  };
  const placeTooltip = () => {
    if (!hoverId || tooltip.hidden) return;
    const a = anchorOf(hoverId);
    if (!a) return;
    a.project(camera);
    const w = host.clientWidth;
    const h = host.clientHeight;
    const x = Math.min(0.9, Math.max(0.1, (a.x + 1) / 2)) * w;
    const y = Math.min(0.92, Math.max(0.2, (1 - a.y) / 2)) * h;
    tooltip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  };
  const miniatures = new Map<string, THREE.Group>();
  let hoverId: string | undefined;
  const clearHover = () => {
    if (hoverId) {
      const miniature = miniatures.get(hoverId);
      if (miniature) miniature.visible = false;
    }
    hoverId = undefined;
    tooltip.hidden = true;
    stage.invalidate();
  };
  let activeId: string | undefined;
  /** Miniature flottante au-dessus du repère (sauf pour l'objet déjà présenté en grand). */
  const hint = (e: ReturnType<typeof exhibit>) => {
    if (!e) {
      clearHover();
      return;
    }
    if (hoverId === e.id) return;
    clearHover();
    hoverId = e.id;
    const w = WORLDS[WORLD_INDEX[e.world]];
    ttTitle.textContent = e.title;
    ttMeta.textContent = `${e.dateLabel} · ${w.name}`;
    ttEv.textContent = EVIDENCE_LABEL[e.evidence];
    ttEv.dataset.ev = e.evidence;
    ttCta.textContent = e.id === activeId && inspect ? 'Objet épinglé' : 'Cliquer pour épingler et s’y rendre';
    tooltip.hidden = false;
    placeTooltip();
    const marker = markers.get(e.id);
    if (e.id !== activeId && marker) {
      let mini = miniatures.get(e.id);
      if (!mini) {
        mini = new THREE.Group();
        const object = e.id === 'jwst' ? buildJwst().group : buildMotif(e);
        object.scale.setScalar(e.id === 'jwst' ? 0.12 : 0.3);
        mini.position.copy(marker.position);
        mini.position.y += 0.65;
        mini.add(object);
        miniatures.set(e.id, mini);
        scene.add(mini);
      }
      mini.visible = true;
    }
    stage.invalidate();
  };
  // l'aperçu au survol n'existe que là où l'on peut survoler : jamais au toucher, ni juste après
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let lastTouch = 0;
  const onTouch = (event: PointerEvent) => {
    if (event.pointerType === 'touch') {
      lastTouch = performance.now();
      clearHover();
    }
  };
  canvas.addEventListener('pointerdown', onTouch);
  const hoverMarker = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || event.buttons || (!canHover.matches && event.pointerType !== 'pen') || performance.now() - lastTouch < 1200) {
      if (hoverId) clearHover();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    mouse.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(mouse,camera);
    const hit = ray.intersectObjects(hitAreas, false)[0];
    const e = (hit && exhibit(hit.object.userData.exhibit)) || (hitsActive() && activeId ? exhibit(activeId) : undefined);
    canvas.style.cursor = e ? 'pointer' : 'grab';
    hint(e || undefined);
  };
  canvas.addEventListener('pointermove',hoverMarker);
  canvas.addEventListener('pointerleave',clearHover);
  canvas.addEventListener('click', onClick);

  const v = new THREE.Vector3();
  stage.onFrame((dt, time) => {
    let animating = drag.step();
    if (stepCamera(dt)) animating = true;
    placeTooltip();
    // fondus
    for (const c of contents.values()) {
      if (c.fade === c.goal && !(c === active)) continue;
      if (c.fade !== c.goal) {
        c.fade = reduced ? c.goal : c.fade + Math.sign(c.goal - c.fade) * Math.min(Math.abs(c.goal - c.fade), dt * 5);
        animating = true;
      }
      c.root.visible = c.fade > 0.001;
      c.root.scale.setScalar(0.9 + 0.1 * c.fade);
      if (c.root.visible) applyFade(c.root, c.fade);
    }
    // contenu actif
    const c = active;
    if (c) {
      if (c.aim) {
        const [rx, ry] = c.aim;
        const dy = Math.atan2(Math.sin(ry - c.spin.rotation.y), Math.cos(ry - c.spin.rotation.y));
        const dx = rx - c.spin.rotation.x;
        const kk = reduced ? 1 : Math.min(1, dt * 4);
        c.spin.rotation.y += dy * kk;
        c.spin.rotation.x += dx * kk;
        if (Math.abs(dx) + Math.abs(dy) < 0.003) c.aim = null;
        else animating = true;
      } else if (c.idleSpin && !reduced) {
        idle += dt;
        if (idle > 1.6) {
          c.spin.rotation.y += dt * 0.2;
          animating = true;
        }
      }
      if (c.update?.(dt, time)) animating = true;
      // étiquettes projetées
      for (const l of c.labels) {
        const show = l.on && c.fade > 0.6;
        l.el.hidden = !show;
        if (!show) continue;
        l.obj.updateWorldMatrix(true, false);
        v.copy(l.offset);
        l.obj.localToWorld(v);
        v.project(camera);
        l.el.style.transform = `translate(${((v.x + 1) / 2) * host.clientWidth}px, ${((1 - v.y) / 2) * host.clientHeight}px)`;
      }
    }
    return animating;
  });

  const hideLabels = () => contents.forEach((c) => c.labels.forEach((l) => (l.el.hidden = true)));

  return {
    show(t) {
      const id = keyOf(t);
      let c = contents.get(id);
      if (!c) {
        c = buildFor(t);
        const world = (t.id && exhibit(t.id)?.world) || t.world || 'inconnu';
        c.root.position.z = laneDepth(world);
        contents.set(id, c);
        if (pending[id] !== undefined) c.set?.(pending[id]);
      }
      const world = (t.id && exhibit(t.id)?.world) || t.world || 'inconnu';
      here.x = xOf(t.year);
      here.z = laneDepth(world);
      clearHover();
      if (c === active) {
        retarget();
        return;
      }
      hideLabels();
      for (const o of contents.values()) o.goal = o === c ? 1 : 0;
      active = c;
      activeId = t.id;
      retarget();
      idle = 0;
      drag.stop();
      markers.forEach((m, mid) => {
        const on = mid === t.id;
        (m.material as THREE.MeshBasicMaterial).color.setHex(on ? PALETTE.amber : PALETTE.ivory);
        m.scale.setScalar(on ? 1.9 : 1);
      });
      stage.invalidate();
    },
    set(id, p) {
      pending[id] = p;
      contents.get(id)?.set?.(p);
    },
    setOverview(enabled) {
      if (overview === enabled) return;
      overview = enabled;
      retarget();
    },
    setInspect(on) {
      if (inspect === on) return;
      inspect = on;
      retarget();
    },
    preview(id) {
      // sur écran tactile, la légende de la scène suffit : pas de carte flottante sur l'objet manipulé
      hint(id && canHover.matches ? exhibit(id) : undefined);
      markers.forEach((m, mid) => {
        if (mid === activeId) return;
        m.scale.setScalar(mid === id ? 1.7 : 1);
      });
      stage.invalidate();
    },
    setReduced(r) {
      reduced = r;
      if (r && tween) {
        tween = null;
        Object.assign(cur, goalPose());
      }
      stage.invalidate();
    },
    onPick(cb) {
      pickCb = cb;
    },
    dispose() {
      canvas.removeEventListener('pointermove',hoverMarker);
      canvas.removeEventListener('pointerdown', onTouch);
      canvas.removeEventListener('pointerleave',clearHover);
      tooltip.remove();
      drag.dispose();
      canvas.removeEventListener('click', onClick);
      labelLayer.remove();
      glow.dispose();
      stage.dispose();
    },
  };
}
