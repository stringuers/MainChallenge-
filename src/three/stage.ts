import * as THREE from 'three';

/**
 * Socle commun aux scènes 3D : rendu à la demande, pause hors écran,
 * qualité adaptative et libération complète des ressources.
 */
export interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  /** Demande un rendu à la prochaine image. */
  invalidate: () => void;
  /** Le rappel renvoie true tant qu'une animation est en cours. */
  onFrame: (cb: (dt: number, t: number) => boolean | void) => void;
  onResize: (cb: (w: number, h: number) => void) => void;
  dispose: () => void;
}

export function createStage(host: HTMLElement, opts: { fov?: number; near?: number; far?: number } = {}): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 36, 1, opts.near ?? 0.1, opts.far ?? 100);

  const frameCbs: ((dt: number, t: number) => boolean | void)[] = [];
  const resizeCbs: ((w: number, h: number) => void)[] = [];
  let dirty = true;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let disposed = false;

  // qualité adaptative : si les images sont durablement lentes, on réduit la densité de pixels
  let slow = 0;

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resizeCbs.forEach((cb) => cb(w, h));
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) dirty = true;
  });
  io.observe(host);

  const loop = (now: number) => {
    if (disposed) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    let animating = false;
    for (const cb of frameCbs) if (cb(dt, now / 1000)) animating = true;
    if (animating || dirty) {
      renderer.render(scene, camera);
      dirty = false;
      if (dt > 0.034) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow > 45 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.5);
        renderer.setPixelRatio(ratio);
        resize();
        slow = 0;
      }
    }
  };
  raf = requestAnimationFrame(loop);
  resize();

  return {
    renderer,
    scene,
    camera,
    canvas,
    invalidate: () => {
      dirty = true;
    },
    onFrame: (cb) => frameCbs.push(cb),
    onResize: (cb) => {
      resizeCbs.push(cb);
      cb(host.clientWidth, host.clientHeight);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else if (mat) {
          const tex = (mat as THREE.MeshBasicMaterial).map;
          tex?.dispose?.();
          mat.dispose();
        }
      });
      renderer.dispose();
      canvas.remove();
    },
  };
}

/** Rotation par glisser, avec inertie et amortissement naturels. */
export function dragInertia(el: HTMLElement, onMove: (dx: number, dy: number) => void) {
  let down = false;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let moved = 0;
  const pd = (e: PointerEvent) => {
    down = true;
    moved = 0;
    x = e.clientX;
    y = e.clientY;
    vx = vy = 0;
    el.setPointerCapture(e.pointerId);
  };
  const pm = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - x;
    const dy = e.clientY - y;
    x = e.clientX;
    y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    vx = dx;
    vy = dy;
    onMove(dx, dy);
  };
  const pu = (e: PointerEvent) => {
    down = false;
    try {
      el.releasePointerCapture(e.pointerId);
    } catch {
      /* déjà relâché */
    }
  };
  el.addEventListener('pointerdown', pd);
  el.addEventListener('pointermove', pm);
  el.addEventListener('pointerup', pu);
  el.addEventListener('pointercancel', pu);
  return {
    /** À appeler à chaque image ; renvoie true tant que l'élan n'est pas retombé. */
    step(): boolean {
      if (down) return true;
      if (Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) return false;
      vx *= 0.93;
      vy *= 0.93;
      onMove(vx, vy);
      return true;
    },
    /** Vrai si le dernier geste était un glisser (et non un simple clic). */
    wasDrag: () => moved > 6,
    stop() {
      vx = vy = 0;
    },
    dispose() {
      el.removeEventListener('pointerdown', pd);
      el.removeEventListener('pointermove', pm);
      el.removeEventListener('pointerup', pu);
      el.removeEventListener('pointercancel', pu);
    },
  };
}

export const PALETTE = {
  carbon: 0x151513,
  ivory: 0xf3efe6,
  paper: 0xe5dfd2,
  amber: 0xe9b479,
  vermilion: 0xb94e38,
  mineral: 0x809a9c,
  stone: 0x9b978d,
  copper: 0xc98a4b,
};

/** Halo doux généré à la volée (aucune texture externe). */
export function glowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(233,180,121,0.9)');
  grad.addColorStop(0.3, 'rgba(233,180,121,0.28)');
  grad.addColorStop(1, 'rgba(233,180,121,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
