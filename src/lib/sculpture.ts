import { EXHIBITS, WORLD_INDEX, YEAR_START, YEARS, isFuture } from '../data';
import type { Exhibit } from '../data';
import { hash, rng } from './hooks';

/**
 * Géométrie déterministe de la sculpture de mémoire.
 *
 * Lecture : l'angle est le temps (2006 en haut, sens horaire, 41 années),
 * le rayon est le monde (six anneaux, du Vivant au centre à l'Humanité au bord).
 * Chaque exposition est un éclat. La même géométrie alimente le SVG et la scène 3D.
 */
export interface Fragment {
  id: string;
  exhibit: Exhibit;
  ring: number;
  a0: number;
  a1: number;
  r0: number;
  r1: number;
  /** Biseau des bords, en radians. */
  skew: number;
  future: boolean;
  /** Dérive de l'éclat tant qu'il n'est pas restauré (unités de rayon, radians). */
  drift: { out: number; turn: number; lift: number };
}

const N = YEARS.length;
export const TAU = Math.PI * 2;

/** Angle du centre d'une année. 2006 pointe vers le haut ; le temps tourne dans le sens horaire à l'écran. */
export const yearAngle = (year: number) => -Math.PI / 2 + ((year - YEAR_START + 0.5) / N) * TAU;
export const yearEdge = (year: number) => -Math.PI / 2 + ((year - YEAR_START) / N) * TAU;

export const RING_INNER = 0.24;
export const RING_STEP = 0.122;
export const RING_THICK = 0.098;
export const ringRadius = (ring: number) => RING_INNER + ring * RING_STEP;

function circularGap(a: number, b: number) {
  const d = Math.abs(a - b);
  return Math.min(d, N - d);
}

export const FRAGMENTS: Fragment[] = EXHIBITS.map((e) => {
  const ring = WORLD_INDEX[e.world];
  const sameRing = EXHIBITS.filter((o) => o !== e && WORLD_INDEX[o.world] === ring);
  const gap = sameRing.reduce((m, o) => Math.min(m, circularGap(o.year, e.year) || 1), 99);
  const span = Math.min(2.3, gap * 0.9); // largeur en années
  const r = rng(hash(e.id));
  const mid = yearAngle(e.year);
  const half = ((span / N) * TAU) / 2;
  const r0 = ringRadius(ring);
  return {
    id: e.id,
    exhibit: e,
    ring,
    a0: mid - half,
    a1: mid + half,
    r0,
    r1: r0 + RING_THICK,
    skew: (r() - 0.5) * half * 0.7,
    future: isFuture(e),
    drift: { out: 0.05 + r() * 0.09, turn: (r() - 0.5) * 0.5, lift: (r() - 0.5) * 1.4 },
  };
});

export const fragmentOf = (id: string) => FRAGMENTS.find((f) => f.id === id);

const pt = (r: number, a: number, cx: number, cy: number, R: number) =>
  `${(cx + Math.cos(a) * r * R).toFixed(2)} ${(cy + Math.sin(a) * r * R).toFixed(2)}`;

/** Chemin SVG d'un éclat : secteur d'anneau aux bords biseautés. */
export function fragmentPath(f: Fragment, cx: number, cy: number, R: number): string {
  const s = f.skew;
  const large = f.a1 - f.a0 > Math.PI ? 1 : 0;
  return [
    `M ${pt(f.r0, f.a0, cx, cy, R)}`,
    `L ${pt(f.r1, f.a0 + s, cx, cy, R)}`,
    `A ${(f.r1 * R).toFixed(2)} ${(f.r1 * R).toFixed(2)} 0 ${large} 1 ${pt(f.r1, f.a1 + s, cx, cy, R)}`,
    `L ${pt(f.r0, f.a1, cx, cy, R)}`,
    `A ${(f.r0 * R).toFixed(2)} ${(f.r0 * R).toFixed(2)} 0 ${large} 0 ${pt(f.r0, f.a0, cx, cy, R)}`,
    'Z',
  ].join(' ');
}

export function fragmentCentre(f: Fragment, cx = 0, cy = 0, R = 1): [number, number] {
  const a = (f.a0 + f.a1) / 2 + f.skew / 2;
  const r = (f.r0 + f.r1) / 2;
  return [cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R];
}

/** Contour d'un éclat en coordonnées unitaires (y vers le haut), pour la 3D. */
export function fragmentOutline(f: Fragment, steps = 10): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const a = f.a0 + f.skew + ((f.a1 - f.a0) * i) / steps;
    pts.push([Math.cos(a) * f.r1, -Math.sin(a) * f.r1]);
  }
  for (let i = steps; i >= 0; i--) {
    const a = f.a0 + ((f.a1 - f.a0) * i) / steps;
    pts.push([Math.cos(a) * f.r0, -Math.sin(a) * f.r0]);
  }
  return pts;
}

export function arcPath(r: number, a0: number, a1: number, cx: number, cy: number, R: number): string {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${pt(r, a0, cx, cy, R)} A ${(r * R).toFixed(2)} ${(r * R).toFixed(2)} 0 ${large} 1 ${pt(r, a1, cx, cy, R)}`;
}
