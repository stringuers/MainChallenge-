import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { WORLDS, YEAR_END, YEAR_PIVOT, YEAR_START, YEARS } from '../data';
import { FRAGMENTS, RING_THICK, fragmentCentre, fragmentOutline, ringRadius, yearAngle, yearEdge } from '../lib/sculpture';
import { PALETTE, createStage, dragInertia, glowTexture } from '../three/stage';
import { go } from '../lib/router';

interface Props {
  discovered: Record<string, number>;
  reduced: boolean;
}

const S = 2.5; // rayon de la sculpture, en unités de scène
const ORBIT_R = 4.9;
const ANCHORS = [YEAR_START, YEAR_PIVOT, YEAR_END];

function edges(geo: THREE.BufferGeometry, color: number, opacity: number, dashed = false) {
  const e = new THREE.EdgesGeometry(geo, 20);
  const mat = dashed
    ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.07, gapSize: 0.05 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const l = new THREE.LineSegments(e, mat);
  if (dashed) l.computeLineDistances();
  return l;
}

/** Un artefact procédural distinct par monde — aucun modèle externe. */
function artifact(world: number): THREE.Group {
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

function circlePoints(r: number, a0 = 0, a1 = Math.PI * 2, n = 160): THREE.Vector3[] {
  const p: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    p.push(new THREE.Vector3(Math.cos(a) * r, -Math.sin(a) * r, 0));
  }
  return p;
}

/**
 * L'Observatoire de la mémoire en 3D temps réel.
 * La sculpture centrale reprend exactement la géométrie de la version SVG :
 * angle = année, anneau = monde, éclat = exposition.
 */
export default function ObservatoryScene({ discovered, reduced }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const worldLabels = useRef<(HTMLButtonElement | null)[]>([]);
  const yearLabels = useRef<(HTMLSpanElement | null)[]>([]);
  const tip = useRef<HTMLDivElement>(null);
  const api = useRef<{ focusWorld: (i: number) => void } | null>(null);
  const key = Object.keys(discovered).sort().join(',');

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const stage = createStage(el, { fov: 34 });
    const { scene, camera, canvas } = stage;
    const look = new THREE.Vector3(0, 0.05, 0);
    let aspect = 1;
    let wide = false;
    let guard = 0;
    stage.onResize((w, h) => {
      aspect = w / h;
      // recule la caméra sur les écrans étroits pour que la sculpture tienne en largeur
      const need = 3.3 / aspect / Math.tan(THREE.MathUtils.degToRad(17));
      camera.position.set(0, 1.2, Math.max(11.5, need));
      camera.lookAt(look);
      // sur grand écran, la composition se décale vers la droite pour laisser le texte respirer
      wide = w > 900;
      guard = wide ? Math.min(430, w * 0.31) : 0;
      if (wide) camera.setViewOffset(w, h, -w * 0.12, 0, w, h);
      else camera.clearViewOffset();
    });

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const sun = new THREE.DirectionalLight(0xfff1dd, 2.2);
    sun.position.set(3, 5, 6);
    scene.add(sun);

    /* ——— sculpture centrale ——— */
    const disc = new THREE.Group();
    disc.rotation.x = -0.42;
    scene.add(disc);

    const restoredCount = FRAGMENTS.filter((f) => discovered[f.id]).length;
    const progress = restoredCount / FRAGMENTS.length;

    for (let i = 0; i < 6; i++) {
      const guide = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(circlePoints((ringRadius(i) + RING_THICK / 2) * S)),
        new THREE.LineBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.2 }),
      );
      disc.add(guide);
    }

    // anneau chronologique : plein pour l'histoire, tirets pour le futur
    const a0 = yearEdge(YEAR_START);
    const aP = yearEdge(YEAR_PIVOT);
    const a1 = yearEdge(YEAR_END + 1) - 0.02;
    disc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePoints(1.03 * S, a0, aP, 90)), new THREE.LineBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.75 })));
    const fut = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePoints(1.03 * S, aP, a1, 90)), new THREE.LineDashedMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.6, dashSize: 0.09, gapSize: 0.09 }));
    fut.computeLineDistances();
    disc.add(fut);
    const ticks: THREE.Vector3[] = [];
    const pivot: THREE.Vector3[] = [];
    for (const y of YEARS) {
      const a = yearEdge(y);
      const major = ANCHORS.includes(y);
      const r0 = (major ? 0.985 : 1.015) * S;
      const r1 = (major ? 1.085 : 1.045) * S;
      const arr = y === YEAR_PIVOT ? pivot : ticks;
      arr.push(new THREE.Vector3(Math.cos(a) * r0, -Math.sin(a) * r0, 0), new THREE.Vector3(Math.cos(a) * r1, -Math.sin(a) * r1, 0));
    }
    disc.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks), new THREE.LineBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.8 })));
    disc.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pivot), new THREE.LineBasicMaterial({ color: PALETTE.vermilion })));
    const anchorPos = ANCHORS.map((y) => {
      const a = yearAngle(y);
      return new THREE.Vector3(Math.cos(a) * 1.2 * S, -Math.sin(a) * 1.2 * S, 0);
    });

    // éclats
    const picks: THREE.Mesh[] = [];
    const drifting: { g: THREE.Group; z: number; phase: number }[] = [];
    for (const f of FRAGMENTS) {
      const restored = !!discovered[f.id];
      const [ux, uy] = fragmentCentre(f);
      const cx = ux * S;
      const cy = -uy * S;
      const shape = new THREE.Shape(fragmentOutline(f, 12).map(([x, y]) => new THREE.Vector2(x * S - cx, y * S - cy)));
      const depth = restored ? 0.16 : 0.05;
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 });
      geo.translate(0, 0, -depth / 2);
      let mat: THREE.Material;
      if (restored && !f.future) mat = new THREE.MeshStandardMaterial({ color: PALETTE.amber, emissive: PALETTE.amber, emissiveIntensity: 0.38, roughness: 0.5, metalness: 0.2 });
      else if (restored) mat = new THREE.MeshStandardMaterial({ color: PALETTE.ivory, emissive: PALETTE.amber, emissiveIntensity: 0.22, roughness: 0.7, transparent: true, opacity: 0.5 });
      else mat = new THREE.MeshBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.08, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { id: f.id, label: `${f.exhibit.year} — ${f.exhibit.title}`, restored, future: f.future };
      const g = new THREE.Group();
      g.add(mesh);
      g.add(edges(geo, restored ? PALETTE.ivory : PALETTE.stone, restored ? 0.85 : 0.6, f.future));
      const mid = (f.a0 + f.a1) / 2;
      if (restored) g.position.set(cx, cy, 0);
      else {
        g.position.set(cx + Math.cos(mid) * f.drift.out * S, cy - Math.sin(mid) * f.drift.out * S, f.drift.lift * 0.55);
        g.rotation.set(f.drift.turn * 0.5, f.drift.lift * 0.25, f.drift.turn * 0.4);
        drifting.push({ g, z: g.position.z, phase: f.drift.turn * 12 });
      }
      disc.add(g);
      picks.push(mesh);
    }

    // cœur lumineux
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + progress * 0.14, 1), new THREE.MeshBasicMaterial({ color: PALETTE.amber }));
    disc.add(core);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const haloBase = 1.5 + progress * 2.6;
    halo.scale.setScalar(haloBase);
    disc.add(halo);
    const coreLight = new THREE.PointLight(PALETTE.amber, 8 + progress * 16, 0, 2);
    disc.add(coreLight);

    // faisceaux de lumière architecturaux : deux cônes très discrets, issus du cœur
    for (const dir of [1, -1]) {
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.02, 7, 40, 1, true),
        new THREE.MeshBasicMaterial({ color: PALETTE.amber, transparent: true, opacity: 0.022, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      );
      cone.position.set(0, dir * 3.5, -0.3);
      cone.rotation.x = dir === 1 ? 0 : Math.PI;
      scene.add(cone);
    }

    /* ——— plateformes orbitales des six mondes ——— */
    const orbit = new THREE.Group();
    orbit.rotation.x = 0.3;
    orbit.position.y = -0.5;
    scene.add(orbit);
    const spin = new THREE.Group();
    orbit.add(spin);
    const ringPts = circlePoints(ORBIT_R, 0, Math.PI * 2, 200).map((p) => new THREE.Vector3(p.x, 0, p.y));
    spin.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: 0.35 })));
    const stations: { g: THREE.Group; art: THREE.Group; anchor: THREE.Object3D }[] = [];
    WORLDS.forEach((w, i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * ORBIT_R, 0, Math.sin(a) * ORBIT_R);
      const plat = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.64, 64), new THREE.MeshBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
      plat.rotation.x = -Math.PI / 2;
      plat.position.y = -0.55;
      g.add(plat);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.04, side: THREE.DoubleSide, depthWrite: false }));
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = -0.55;
      g.add(inner);
      const art = artifact(i);
      g.add(art);
      const anchor = new THREE.Object3D();
      anchor.position.y = 0.78;
      g.add(anchor);
      spin.add(g);
      stations.push({ g, art, anchor });
    });

    // grands arcs : l'échelle monumentale, en arrière-plan
    for (const [r, start, len, o] of [
      [6.6, 0.5, 1.9, 0.5],
      [7.9, 3.4, 1.3, 0.35],
      [9.4, 1.9, 0.9, 0.25],
    ] as const) {
      const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePoints(r, start, start + len, 120)), new THREE.LineBasicMaterial({ color: PALETTE.stone, transparent: true, opacity: o }));
      arc.position.set(0, 0, -5);
      scene.add(arc);
    }

    /* ——— interaction ——— */
    let tiltX = 0;
    let tiltY = 0;
    const drag = dragInertia(canvas, (dx, dy) => {
      spin.rotation.y += dx * 0.0045;
      tiltY = THREE.MathUtils.clamp(tiltY + dx * 0.0007, -0.3, 0.3);
      tiltX = THREE.MathUtils.clamp(tiltX + dy * 0.0007, -0.22, 0.22);
      stage.invalidate();
    });

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hover: THREE.Mesh | null = null;
    const setHover = (m: THREE.Mesh | null, x = 0, y = 0) => {
      if (hover !== m) {
        if (hover) hover.parent!.scale.setScalar(1);
        hover = m;
        if (hover) hover.parent!.scale.setScalar(1.06);
        canvas.style.cursor = hover ? 'pointer' : 'grab';
        stage.invalidate();
      }
      const t = tip.current;
      if (t) {
        if (hover) {
          t.textContent = `${hover.userData.label}${hover.userData.restored ? ' · restauré' : ''}`;
          t.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
          t.dataset.on = '1';
        } else t.dataset.on = '0';
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(picks, false)[0];
      setHover((hit?.object as THREE.Mesh) ?? null, e.clientX - r.left, e.clientY - r.top);
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', () => setHover(null));

    // transition cinématographique courte vers la cible, puis navigation
    let tween: { t: number; from: THREE.Vector3; to: THREE.Vector3; lookTo: THREE.Vector3; then: () => void } | null = null;
    const focus = (target: THREE.Vector3, then: () => void) => {
      if (reduced) return then();
      if (tween) return;
      tween = { t: 0, from: camera.position.clone(), to: camera.position.clone().lerp(target, 0.55), lookTo: target.clone().multiplyScalar(0.7), then };
      el.dataset.leaving = '1';
    };
    const onClick = () => {
      if (drag.wasDrag() || !hover) return;
      const id = hover.userData.id as string;
      const wp = new THREE.Vector3();
      hover.getWorldPosition(wp);
      focus(wp, () => go(`/expo/${id}`));
    };
    canvas.addEventListener('click', onClick);
    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'pan-y';

    api.current = {
      focusWorld: (i) => {
        const wp = new THREE.Vector3();
        stations[i].g.getWorldPosition(wp);
        focus(wp, () => go(`/mondes/${WORLDS[i].id}`));
      },
    };

    const v = new THREE.Vector3();
    const place = (node: HTMLElement | null, obj: THREE.Object3D | null, local?: THREE.Vector3) => {
      if (!node) return;
      if (obj) obj.getWorldPosition(v);
      else if (local) v.copy(local).applyMatrix4(disc.matrixWorld);
      const depth = v.distanceTo(camera.position);
      v.project(camera);
      const w = el.clientWidth;
      const h = el.clientHeight;
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      const off = v.z > 1 || x < guard + 40 || x > w - 20 || y < 70 || y > h - 20;
      node.style.visibility = off ? 'hidden' : 'visible';
      node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      node.dataset.far = depth > camera.position.z + 1.5 ? '1' : '0';
    };

    stage.onFrame((dt, t) => {
      let animating = drag.step();
      if (!reduced) {
        spin.rotation.y += dt * 0.03;
        disc.rotation.y = tiltY + Math.sin(t * 0.17) * 0.07;
        disc.rotation.x = -0.42 + tiltX + Math.sin(t * 0.13) * 0.03;
        for (const d of drifting) d.g.position.z = d.z + Math.sin(t * 0.5 + d.phase) * 0.07;
        for (const s of stations) s.art.rotation.y += dt * 0.25;
        halo.scale.setScalar(haloBase * (1 + Math.sin(t * 0.8) * 0.05));
        animating = true;
      } else {
        disc.rotation.y = tiltY;
        disc.rotation.x = -0.42 + tiltX;
      }
      if (tween) {
        tween.t = Math.min(1, tween.t + dt / 0.75);
        const k = 1 - Math.pow(1 - tween.t, 3);
        camera.position.lerpVectors(tween.from, tween.to, k);
        camera.lookAt(look.clone().lerp(tween.lookTo, k));
        animating = true;
        if (tween.t >= 1) {
          const then = tween.then;
          tween = null;
          then();
        }
      }
      scene.updateMatrixWorld();
      stations.forEach((s, i) => place(worldLabels.current[i], s.anchor));
      anchorPos.forEach((p, i) => place(yearLabels.current[i], null, p));
      return animating;
    });

    return () => {
      api.current = null;
      drag.dispose();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
      stage.dispose();
    };
  }, [key, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="obs-3d" ref={host}>
      <div className="obs-labels" aria-hidden="true">
        {WORLDS.map((w, i) => (
          <button
            key={w.id}
            type="button"
            tabIndex={-1}
            className="obs-world"
            ref={(n) => {
              worldLabels.current[i] = n;
            }}
            onClick={() => api.current?.focusWorld(i)}
          >
            <span className="obs-world-n">{w.n}</span>
            <span className="obs-world-name">{w.name}</span>
          </button>
        ))}
        {ANCHORS.map((y, i) => (
          <span
            key={y}
            className={`obs-year${y === YEAR_PIVOT ? ' is-pivot' : ''}`}
            data-side={y === YEAR_START ? 'start' : y === YEAR_END ? 'end' : 'mid'}
            ref={(n) => {
              yearLabels.current[i] = n;
            }}
          >
            {y}
          </span>
        ))}
        <div className="obs-tip" ref={tip} data-on="0" />
      </div>
    </div>
  );
}
