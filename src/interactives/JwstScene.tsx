import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PALETTE, createStage, dragInertia } from '../three/stage';

interface Props {
  selected: string | null;
  onSelect: (id: string) => void;
  reduced: boolean;
  views: Record<string, [number, number]>;
}

function strut(a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

/** Modèle procédural simplifié du télescope Webb — géométrie originale, non à l'échelle exacte. */
export default function JwstScene({ selected, onSelect, reduced, views }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ select: (id: string | null) => void } | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const stage = createStage(el, { fov: 32 });
    const { scene, camera, canvas } = stage;
    stage.onResize((w, h) => {
      const aspect = w / h;
      camera.position.set(0, 0.2, Math.max(12.5, 3.6 / aspect / Math.tan(THREE.MathUtils.degToRad(16))));
      camera.lookAt(0, -0.1, 0);
    });

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const key = new THREE.DirectionalLight(0xfff0d8, 2.6);
    key.position.set(4, 5, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fc0c4, 1.2);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    const tele = new THREE.Group();
    scene.add(tele);
    const parts: Record<string, THREE.Mesh[]> = {};
    const add = (part: string, mesh: THREE.Mesh, parent: THREE.Object3D = tele) => {
      mesh.userData.part = part;
      (mesh.material as THREE.Material).transparent = true;
      (parts[part] ??= []).push(mesh);
      parent.add(mesh);
      return mesh;
    };

    /* miroir primaire : 18 segments hexagonaux dorés */
    const s = 0.4;
    const mirror = new THREE.Group();
    mirror.position.set(0, 0.95, 0);
    tele.add(mirror);
    const gold = () => new THREE.MeshPhongMaterial({ color: 0xe0ab45, specular: 0xfff2c8, shininess: 110, emissive: 0x4a3008 });
    const rimPts: THREE.Vector3[] = [];
    for (let q = -2; q <= 2; q++) {
      for (let r = -2; r <= 2; r++) {
        const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
        if (d < 1 || d > 2) continue;
        const hex = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.96, s * 0.96, 0.07, 6), gold());
        hex.rotation.x = Math.PI / 2;
        hex.position.set(s * Math.sqrt(3) * (q + r / 2), s * 1.5 * r, 0);
        add('primary', hex, mirror);
        if (d === 2) rimPts.push(hex.position.clone());
      }
    }
    const back = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0x2b2a26, roughness: 0.9 }));
    back.rotation.x = Math.PI / 2;
    back.rotation.y = Math.PI / 6;
    back.position.z = -0.1;
    add('isim', back, mirror);

    /* miroir secondaire et ses trois bras */
    const secPos = new THREE.Vector3(0, 0, 2.5);
    const sec = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), gold());
    sec.rotation.x = Math.PI / 2;
    sec.position.copy(secPos);
    add('secondary', sec, mirror);
    const strutMat = () => new THREE.MeshStandardMaterial({ color: 0x3a3833, roughness: 0.7 });
    for (const p of [new THREE.Vector3(0, 1.3, 0.05), new THREE.Vector3(-1.2, -1.0, 0.05), new THREE.Vector3(1.2, -1.0, 0.05)]) add('secondary', strut(p, secPos, strutMat()), mirror);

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
    for (let k = 0; k < 5; k++) {
      const layer = new THREE.Mesh(
        new THREE.ShapeGeometry(kite),
        new THREE.MeshPhongMaterial({ color: k === 0 ? 0xd9cfe0 : 0xc4b6cd, specular: 0xffffff, shininess: 60, side: THREE.DoubleSide, opacity: 0.94 }),
      );
      layer.rotation.x = -Math.PI / 2;
      layer.rotation.z = Math.PI / 2;
      layer.position.y = -1.05 - k * 0.085;
      layer.scale.setScalar(1 - k * 0.035);
      add('shield', layer);
      const outline = new THREE.LineSegments(new THREE.EdgesGeometry(layer.geometry), new THREE.LineBasicMaterial({ color: PALETTE.ivory, transparent: true, opacity: 0.35 }));
      layer.add(outline);
    }

    /* plateforme, panneau solaire, antenne */
    add('bus', new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 1.0), new THREE.MeshStandardMaterial({ color: PALETTE.stone, roughness: 0.7 }))).position.set(0, -1.75, 0);
    add('bus', new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 1.9), new THREE.MeshPhongMaterial({ color: 0x35525a, specular: 0x88aab0, shininess: 40 }))).position.set(0, -1.95, -1.5);
    const dish = add('bus', new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 24, 1, true), new THREE.MeshStandardMaterial({ color: PALETTE.ivory, side: THREE.DoubleSide, roughness: 0.6 })));
    dish.position.set(0.25, -2.12, 0.3);

    tele.rotation.set(0.18, -0.75, 0);
    tele.position.y = -0.25;

    /* interaction */
    let target: [number, number] | null = null;
    const drag = dragInertia(canvas, (dx, dy) => {
      target = null;
      tele.rotation.y += dx * 0.008;
      tele.rotation.x = THREE.MathUtils.clamp(tele.rotation.x + dy * 0.006, -1.2, 1.2);
      stage.invalidate();
    });
    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'pan-y';

    const all = Object.values(parts).flat();
    const applySelection = (id: string | null) => {
      for (const m of all) (m.material as THREE.Material).opacity = !id || m.userData.part === id ? (m.userData.part === 'shield' ? 0.94 : 1) : 0.16;
      if (id && views[id]) target = views[id];
      stage.invalidate();
    };
    api.current = { select: applySelection };

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const onClick = (e: MouseEvent) => {
      if (drag.wasDrag()) return;
      const r = canvas.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(all, false)[0];
      if (hit) onSelectRef.current(hit.object.userData.part as string);
    };
    canvas.addEventListener('click', onClick);

    let idle = 0;
    stage.onFrame((dt) => {
      let animating = drag.step();
      if (target) {
        const [rx, ry] = target;
        // chemin le plus court vers l'orientation de consultation
        const dy = Math.atan2(Math.sin(ry - tele.rotation.y), Math.cos(ry - tele.rotation.y));
        const dx = rx - tele.rotation.x;
        if (reduced) {
          tele.rotation.y += dy;
          tele.rotation.x += dx;
          target = null;
        } else {
          tele.rotation.y += dy * Math.min(1, dt * 4);
          tele.rotation.x += dx * Math.min(1, dt * 4);
          if (Math.abs(dy) + Math.abs(dx) < 0.004) target = null;
        }
        animating = true;
      } else if (!reduced && !animating) {
        idle += dt;
        if (idle > 2.5) {
          tele.rotation.y += dt * 0.08;
          animating = true;
        }
      }
      if (animating && drag.wasDrag()) idle = 0;
      return animating || (!reduced && idle <= 2.5);
    });

    return () => {
      api.current = null;
      drag.dispose();
      canvas.removeEventListener('click', onClick);
      stage.dispose();
    };
  }, [reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.current?.select(selected);
  }, [selected]);

  return <div className="jwst-3d" ref={host} />;
}
