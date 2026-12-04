import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createStage, dragInertia } from '../three/stage';
import { buildJwst } from '../three/jwstModel';
import { applyFade } from '../three/motifs';

interface Props {
  selected: string | null;
  onSelect: (id: string) => void;
  reduced: boolean;
  views: Record<string, [number, number]>;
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

    const model = buildJwst();
    const tele = model.group;
    scene.add(tele);
    const all = model.all;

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

    const applySelection = (id: string | null) => {
      model.setSelection(id);
      applyFade(tele, 1);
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
