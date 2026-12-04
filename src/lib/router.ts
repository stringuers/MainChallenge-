import { useSyncExternalStore } from 'react';

/** Routeur minimal par fragment d'URL (#/…) : fonctionne sur n'importe quel hébergement statique. */
const listeners = new Set<() => void>();
const read = () => window.location.hash.replace(/^#/, '') || '/';

// Le chemin courant n'est mis à jour que par une vraie navigation (hashchange).
// Les mises à jour silencieuses de l'adresse (défilement de la chronologie) ne redessinent rien.
let current = typeof window !== 'undefined' ? read() : '/';

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    current = read();
    listeners.forEach((l) => l());
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

const snapshot = () => current;

export function useRoute(): { path: string; parts: string[] } {
  const path = useSyncExternalStore(subscribe, snapshot);
  return { path, parts: path.split('/').filter(Boolean) };
}

export const href = (path: string) => `#${path}`;

export function go(path: string) {
  if (read() === path) return;
  window.location.hash = path;
}

/**
 * Met à jour l'adresse sans créer d'entrée d'historique ni redessiner (sélection dans la frise).
 * Le chemin mémorisé suit, pour qu'un lien vers l'ancienne adresse redevienne une vraie navigation.
 */
export function replaceSilently(path: string) {
  history.replaceState(history.state, '', `#${path}`);
  current = path;
}
