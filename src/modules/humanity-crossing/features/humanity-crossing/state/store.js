import { useSyncExternalStore } from "react";
import { dbDelete, dbGet, dbSet } from "../../../lib/offline/db";

// One small external store with separate slices. Only the slices in PERSISTED are
// written to IndexedDB; network state and UI overlays are transient.
const STORAGE_KEY = "crossing-state-v1";
const PERSISTED = ["lang", "theme", "prefs", "journey", "games"];

export const initialState = {
  lang: "fr",
  theme: "light",
  prefs: { sound: false, motion: "system", view: "auto", camera: "cab", cabFrame: true }, // motion: system|reduce|full · view: auto|3d|2d · camera: cab|track|side
  journey: { status: "idle", screen: "intro", mode: "demo", progress: 0, fired: [] },
  games: {
    found: [],
    quiz: { best: {}, played: 0 },
    build: { completed: [] },
    memory: { best: {} },
    escape: { completed: false, inProgress: false, bestMistakes: null, step: 0, mistakes: 0 },
    dispatch: { completed: false, inProgress: false, bestMistakes: null, step: 0, mistakes: 0 },
    explore: { visited: [] },
  },
  // transient
  net: "online",
  savedAt: null,
  storage: "pending", // pending | indexeddb | unavailable
  ui: { family: null, inspecting: null, toasts: [], shakeAt: 0, settings: false, cardFor: null, offlineEntry: false },
};

let state = initialState;
const listeners = new Set();
let saveTimer;

export const getState = () => state;

export function setState(patch) {
  const next = typeof patch === "function" ? patch(state) : patch;
  if (!next) return;
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
  if (PERSISTED.some((key) => key in next)) scheduleSave();
}

/** Shallow-merge into one slice: update("ui", { settings: true }). */
export function update(slice, patch) {
  setState((s) => ({ [slice]: { ...s[slice], ...(typeof patch === "function" ? patch(s[slice]) : patch) } }));
}

export function useStore(selector) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => selector(state),
  );
}

// Throttle (not debounce): journey progress changes several times a second, so a
// debounce would never fire; this writes at most once every 800 ms.
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(saveNow, 800);
}

export async function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  const snapshot = Object.fromEntries(PERSISTED.map((key) => [key, state[key]]));
  try {
    await dbSet(STORAGE_KEY, snapshot);
    setState({ savedAt: Date.now(), storage: "indexeddb" });
  } catch {
    setState({ storage: "unavailable" });
  }
}

// IndexedDB can stay blocked (another tab holding a connection during an upgrade or a
// delete). Never let that keep the app from starting: give up after a short wait.
const HYDRATE_TIMEOUT = 2500;

export async function hydrate() {
  try {
    const saved = await Promise.race([
      dbGet(STORAGE_KEY),
      new Promise((_, reject) => setTimeout(() => reject(new Error("IndexedDB timeout")), HYDRATE_TIMEOUT)),
    ]);
    if (saved) {
      const merged = {};
      for (const key of PERSISTED) {
        if (saved[key] && typeof saved[key] === "object" && !Array.isArray(saved[key])) {
          merged[key] = { ...initialState[key], ...saved[key] };
        } else if (saved[key] !== undefined) {
          merged[key] = saved[key];
        }
      }
      if (merged.games) {
        merged.games = { ...initialState.games, ...merged.games };
        for (const key of ["escape", "dispatch", "explore"]) {
          merged.games[key] = { ...initialState.games[key], ...(merged.games[key] ?? {}) };
        }
      }
      state = { ...state, ...merged, storage: "indexeddb" };
    } else {
      state = { ...state, storage: "indexeddb" };
    }
  } catch {
    state = { ...state, storage: "unavailable" };
  }
}

export async function resetAll() {
  try {
    await dbDelete(STORAGE_KEY);
  } catch {
    /* nothing stored */
  }
  state = { ...initialState, net: state.net, storage: state.storage };
  listeners.forEach((listener) => listener());
}
