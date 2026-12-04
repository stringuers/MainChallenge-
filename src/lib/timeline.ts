import { EXHIBITS, YEARS, YEAR_END, YEAR_START, WORLDS, byYear, connectionsOf, exhibit, otherEnd } from '../data';
import type { Connection, Exhibit, WorldId } from '../data';

/**
 * Logique de la frise : arrêts navigables, adresse, lien vers un jalon voisin,
 * et mémoire du retour depuis une exposition.
 */

/** Un arrêt de la frise : une exposition, ou une année (vide ou 2026). */
export interface Stop {
  year: number;
  id?: string;
  world?: WorldId;
}

export const stopKey = (s: Stop) => (s.id ? `${s.year}/${s.id}` : `${s.year}${s.world ? '/' + s.world : ''}`);
export const timelinePath = (s: Stop) => `/chronologie/${stopKey(s)}`;

/** Tous les arrêts, dans l'ordre : chaque année peuplée propose ses expositions, les autres sont un arrêt simple. */
export const STOPS_BY_YEAR: Record<number, Stop[]> = Object.fromEntries(
  YEARS.map((y) => {
    const list = byYear(y);
    return [y, list.length ? list.map((e) => ({ year: y, id: e.id })) : [{ year: y }]];
  }),
);

/** Départ par défaut : le télescope Webb, dans le domaine de l’Inconnu. */
export const DEFAULT_STOP: Stop = { year: 2022, id: 'jwst' };

/** Interprète une adresse #/chronologie/<année>/<id> (tolère les adresses partielles ou erronées). */
export function resolveStop(year?: number, id?: string): Stop {
  const e = id ? exhibit(id) : undefined;
  if (e) return { year: e.year, id: e.id };
  if (year && Number.isInteger(year) && year >= YEAR_START && year <= YEAR_END) {
    const domain = WORLDS.find(w => w.id === id);
    return domain ? {year, world: domain.id} : STOPS_BY_YEAR[year][0];
  }
  return DEFAULT_STOP;
}

/**
 * Jalon lié à mettre en avant : on privilégie la suite dans le temps (le lien le plus proche après),
 * sinon le lien antérieur le plus récent.
 */
export function relatedOf(e: Exhibit): { c: Connection; other: Exhibit } | null {
  const all = connectionsOf(e.id)
    .map((c) => ({ c, other: exhibit(otherEnd(c, e.id))! }))
    .filter((x) => x.other);
  if (!all.length) return null;
  const later = all.filter((x) => x.other.year > e.year || (x.other.year === e.year && x.other.id !== e.id && EXHIBITS.indexOf(x.other) > EXHIBITS.indexOf(e)));
  if (later.length) return later.sort((a, b) => a.other.year - b.other.year)[0];
  return all.sort((a, b) => b.other.year - a.other.year)[0];
}

/* ——— mémoire du retour ——— */

let opened: { id: string; scrollY: number } | null = null;

/** Appelé au moment d'ouvrir une exposition depuis la frise. */
export function rememberOpen(id: string) {
  opened = { id, scrollY: window.scrollY };
}

/** Vrai si l'exposition affichée a été ouverte depuis la frise (le retour peut alors utiliser l'historique). */
export const openedFromTimeline = (id: string) => opened?.id === id;

/** Consommé par la frise à son retour : renvoie la position à restaurer si elle concerne ce jalon. */
export function takeReturn(id?: string): { scrollY: number } | null {
  const o = opened;
  opened = null;
  return o && o.id === id ? { scrollY: o.scrollY } : null;
}

/* ——— position dans l'Open Space : une année et un monde, avec ou sans objet épinglé ——— */

export interface Position {
  year: number;
  world: WorldId;
}

/** Où se tient le visiteur : le monde de l'objet épinglé, sinon celui de l'adresse. */
export function positionOf(s: Stop): Position {
  const e = s.id ? exhibit(s.id) : undefined;
  return { year: s.year, world: e?.world ?? s.world ?? 'inconnu' };
}

/** Salles présentes à cette année, dans ce monde. */
export const exhibitsAt = (p: Position) => byYear(p.year).filter((e) => e.world === p.world);

/** Jalons précédent et suivant sur le chemin d'un monde. */
export function laneNeighbours(p: Position): { prev?: Exhibit; next?: Exhibit } {
  const lane = EXHIBITS.filter((e) => e.world === p.world);
  return { prev: [...lane].reverse().find((e) => e.year < p.year), next: lane.find((e) => e.year > p.year) };
}

/** Déplacement d'une case : années le long du chemin, mondes en travers (mêmes bornes que le plan). */
export function step(p: Position, dYear: number, dWorld: number): Position {
  const i = WORLDS.findIndex((w) => w.id === p.world);
  return {
    year: Math.min(YEAR_END, Math.max(YEAR_START, p.year + dYear)),
    world: WORLDS[Math.min(WORLDS.length - 1, Math.max(0, i + dWorld))].id,
  };
}
