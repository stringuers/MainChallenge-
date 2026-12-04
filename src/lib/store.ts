import { useSyncExternalStore } from 'react';
import { DEFAULT_LAB } from '../data/lab';

/**
 * État local du visiteur. Rien n'est envoyé à un serveur :
 * tout reste dans le stockage du navigateur, sans compte ni donnée personnelle.
 */
export interface Prefs {
  /** Version accessible : pas de WebGL, compositions SVG/HTML équivalentes. */
  accessible: boolean;
  /** 'auto' suit le réglage du système. */
  motion: 'auto' | 'reduced';
  /** Surface de lecture des textes longs. */
  reading: 'paper' | 'night';
  sound: boolean;
  volume: number;
}

export interface AtlasState {
  /** id d'exposition → date de la découverte. */
  discovered: Record<string, number>;
  saved: string[];
  /** Connexions explorées dans « Tout est lié » (ids a~b). */
  links: string[];
  reflection: string;
  lab: Record<string, number>;
  labVisited: boolean;
  openingSeen: boolean;
  prefs: Prefs;
}

const KEY = 'atlas-2046:v1';

const initial: AtlasState = {
  discovered: {},
  saved: [],
  links: [],
  reflection: '',
  lab: { ...DEFAULT_LAB },
  labVisited: false,
  openingSeen: false,
  prefs: { accessible: false, motion: 'auto', reading: 'paper', sound: false, volume: 0.5 },
};

function load(): AtlasState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<AtlasState>;
    return { ...initial, ...parsed, lab: { ...initial.lab, ...parsed.lab }, prefs: { ...initial.prefs, ...parsed.prefs } };
  } catch {
    return initial;
  }
}

let state: AtlasState = typeof window === 'undefined' ? initial : load();
const listeners = new Set<() => void>();

function set(next: AtlasState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* stockage indisponible : la visite continue sans persistance */
  }
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export function useAtlas(): AtlasState {
  return useSyncExternalStore(subscribe, () => state);
}

export const getAtlas = () => state;

/* ——— Événements ponctuels (toast « fragment restauré ») ——— */
type Notice = { id: string; text: string };
const noticeListeners = new Set<(n: Notice) => void>();
export function onNotice(cb: (n: Notice) => void) {
  noticeListeners.add(cb);
  return () => {
    noticeListeners.delete(cb);
  };
}
export const notify = (text: string) => noticeListeners.forEach((l) => l({ id: `${Date.now()}`, text }));

/* ——— Actions ——— */
export const actions = {
  /** Renvoie true si le fragment vient d'être restauré. */
  discover(id: string): boolean {
    if (state.discovered[id]) return false;
    set({ ...state, discovered: { ...state.discovered, [id]: Date.now() } });
    return true;
  },
  toggleSaved(id: string) {
    const saved = state.saved.includes(id) ? state.saved.filter((s) => s !== id) : [...state.saved, id];
    set({ ...state, saved });
  },
  exploreLink(id: string) {
    if (state.links.includes(id)) return;
    set({ ...state, links: [...state.links, id] });
  },
  setReflection(reflection: string) {
    set({ ...state, reflection });
  },
  setLever(lever: string, level: number) {
    set({ ...state, lab: { ...state.lab, [lever]: level }, labVisited: true });
  },
  resetLab() {
    set({ ...state, lab: { ...DEFAULT_LAB } });
  },
  markOpening() {
    if (!state.openingSeen) set({ ...state, openingSeen: true });
  },
  setPrefs(patch: Partial<Prefs>) {
    set({ ...state, prefs: { ...state.prefs, ...patch } });
  },
  /** Efface la progression ; conserve les préférences d'accessibilité. */
  reset() {
    set({ ...initial, prefs: state.prefs, openingSeen: true });
  },
};
