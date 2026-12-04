import { useEffect, useState } from 'react';
import { useAtlas } from './store';

/** Vrai si l'animation doit être réduite (réglage système ou préférence du musée). */
export function useReducedMotion(): boolean {
  const { prefs } = useAtlas();
  const [system, setSystem] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setSystem(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return system || prefs.motion === 'reduced' || prefs.accessible;
}

let webglCache: boolean | null = null;
export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    webglCache = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** Vrai quand la 3D temps réel peut et doit être affichée. */
export function use3D(): boolean {
  const { prefs } = useAtlas();
  return !prefs.accessible && hasWebGL();
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} — 2046, L’Atlas des possibles` : '2046 — L’Atlas des possibles';
  }, [title]);
}

/** Générateur pseudo-aléatoire déterministe (mulberry32) : mêmes graines, mêmes formes. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
