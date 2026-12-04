import { useEffect, useState } from 'react';
import { Sculpture } from '../components/Sculpture';
import { hash, rng, useDocumentTitle, useReducedMotion } from '../lib/hooks';
import { go } from '../lib/router';
import { actions } from '../lib/store';

/** Chaque caractère du titre est un fragment d'archive qui retrouve sa place. */
function Shards({ text, seed, className }: { text: string; seed: string; className: string }) {
  const r = rng(hash(seed));
  return (
    <span className={`shards ${className}`} aria-hidden="true">
      {Array.from(text).map((ch, i) => {
        const dx = (r() - 0.5) * 2.4;
        const dy = (r() - 0.5) * 1.8;
        const rot = (r() - 0.5) * 50;
        const delay = 0.15 + r() * 1.5;
        return (
          <span
            key={i}
            className={ch === ' ' ? 'shard shard-space' : 'shard'}
            style={{ ['--dx' as string]: `${dx}em`, ['--dy' as string]: `${dy}em`, ['--rot' as string]: `${rot}deg`, ['--delay' as string]: `${delay}s` }}
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        );
      })}
    </span>
  );
}

/** L'ÉVEIL — ouverture plein écran, courte et que l'on peut passer. */
export default function Opening() {
  useDocumentTitle('');
  const reduced = useReducedMotion();
  const [settled, setSettled] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setSettled(true);
      return;
    }
    const t = window.setTimeout(() => setSettled(true), 5200);
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') setSettled(true);
    };
    window.addEventListener('keydown', skip);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', skip);
    };
  }, [reduced]);

  const enter = (path: string, accessible = false) => {
    actions.markOpening();
    if (accessible) actions.setPrefs({ accessible: true });
    go(path);
  };

  return (
    <section className={`opening${settled ? ' is-settled' : ''}`} aria-labelledby="opening-title">
      <div className="opening-sculpture" aria-hidden="true">
        <Sculpture labels={false} />
      </div>

      <p className="opening-edition">
        <span>Nuit de l’Info 2026</span>
        <span>Musée des réussites de l’Humanité</span>
        <span>2006 — 2046</span>
      </p>

      <div className="opening-main">
        <h1 id="opening-title">
          <span className="sr-only">2046 — L’Atlas des possibles</span>
          <Shards text="2046" seed="2046" className="opening-year" />
          <Shards text="L’ATLAS DES POSSIBLES" seed="atlas" className="opening-name" />
        </h1>
        <p className="opening-headline">Le futur se souvient de nous.</p>
        <p className="opening-story">
          Vous revenez de 2046. Vous avez vu ce que l’humanité pourrait accomplir. Mais vos souvenirs s’effacent. Il reste des fragments de découvertes, d’histoires et de futurs possibles. À vous de reconstruire cette mémoire.
        </p>
        <div className="opening-actions">
          <button type="button" className="btn-primary" onClick={() => enter('/chronologie/2006')}>
            Commencer le voyage
          </button>
          <button type="button" className="btn-ghost" onClick={() => enter('/observatoire')}>
            Explorer directement
          </button>
          <button type="button" className="btn-ghost" onClick={() => enter('/observatoire', true)}>
            Version accessible
          </button>
        </div>
      </div>

      {!settled && (
        <button type="button" className="opening-skip" onClick={() => setSettled(true)}>
          Passer l’introduction
        </button>
      )}

      <p className="opening-note">
        <span>Histoire documentée jusqu’en 2026.</span>
        <span>Au-delà, des possibles — jamais des certitudes.</span>
      </p>
    </section>
  );
}
