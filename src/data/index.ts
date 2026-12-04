import { HISTORY } from './catalogue';
import { FUTURES } from './futures';
import type { Exhibit, WorldId } from './types';

export * from './types';
export * from './worlds';
export * from './connections';
export { OPEN_QUESTIONS } from './futures';

export const YEAR_START = 2006;
export const YEAR_PIVOT = 2026;
export const YEAR_END = 2046;
export const YEARS: number[] = Array.from({ length: YEAR_END - YEAR_START + 1 }, (_, i) => YEAR_START + i);

export const EXHIBITS: Exhibit[] = [...HISTORY, ...FUTURES].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'fr'));

const BY_ID = new Map(EXHIBITS.map((e) => [e.id, e]));
export const exhibit = (id: string): Exhibit | undefined => BY_ID.get(id);
export const isFuture = (e: Exhibit) => e.evidence !== 'histoire';
export const byYear = (y: number) => EXHIBITS.filter((e) => e.year === y);
export const byWorld = (w: WorldId) => EXHIBITS.filter((e) => e.world === w);

export function neighbours(e: Exhibit): { prev?: Exhibit; next?: Exhibit } {
  const i = EXHIBITS.indexOf(e);
  return { prev: EXHIBITS[i - 1], next: EXHIBITS[i + 1] };
}

/** Réussites les plus proches d'une année sans exposition dédiée. */
export function nearest(y: number): { before?: Exhibit; after?: Exhibit } {
  let before: Exhibit | undefined;
  let after: Exhibit | undefined;
  for (const e of EXHIBITS) {
    if (e.year < y) before = e;
    if (e.year > y && !after) after = e;
  }
  return { before, after };
}

export type Era = 'histoire' | 'bascule' | 'horizons' | 'imagines';
export function eraOf(y: number): Era {
  if (y < YEAR_PIVOT) return 'histoire';
  if (y === YEAR_PIVOT) return 'bascule';
  if (y <= 2036) return 'horizons';
  return 'imagines';
}
export const ERA_LABEL: Record<Era, string> = {
  histoire: 'L’histoire documentée',
  bascule: 'Le point de bascule',
  horizons: 'Les horizons possibles',
  imagines: 'Les futurs imaginés',
};
