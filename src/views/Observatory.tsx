import { Component, Suspense, lazy, useState } from 'react';
import type { ReactNode } from 'react';
import { EXHIBITS, WORLDS, byWorld } from '../data';
import { EvidenceTag, Locator } from '../components/Evidence';
import { Sculpture } from '../components/Sculpture';
import { use3D, useDocumentTitle, useReducedMotion } from '../lib/hooks';
import { href } from '../lib/router';
import { actions, useAtlas } from '../lib/store';

const Scene = lazy(() => import('./ObservatoryScene'));

/** Si la 3D échoue en cours de route, on bascule sur la composition SVG — sans écran d'erreur. */
class Fallback3D extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FlatObservatory() {
  return (
    <div className="obs-flat">
      <Sculpture mode="explore" />
    </div>
  );
}

export default function Observatory() {
  useDocumentTitle('Observatoire');
  const three = use3D();
  const reduced = useReducedMotion();
  const { discovered, prefs } = useAtlas();
  const [index, setIndex] = useState(false);
  const count = EXHIBITS.filter((e) => discovered[e.id]).length;

  return (
    <section className="obs" aria-labelledby="obs-title">
      <div className="obs-intro">
        <Locator items={['Observatoire']} />
        <h1 id="obs-title">
          L’Observatoire
          <br />
          <em>de la mémoire</em>
        </h1>
        <p className="obs-lede">
          Chaque éclat est une réussite de l’humanité entre 2006 et 2046. L’angle indique l’année, l’anneau indique le monde. Explorez une exposition pour restaurer son fragment.
        </p>
        <p className="obs-count">
          <strong>{String(count).padStart(2, '0')}</strong>
          <span>/ {EXHIBITS.length} fragments restaurés</span>
        </p>
        <ul className="obs-legend" aria-label="Légende de la sculpture">
          <li>
            <span className="lg lg-full" aria-hidden="true" /> Restauré
          </li>
          <li>
            <span className="lg lg-ghost" aria-hidden="true" /> Encore effacé
          </li>
          <li>
            <span className="lg lg-dash" aria-hidden="true" /> Futur possible
          </li>
        </ul>
        <p className="obs-hint">
          {three ? 'Glissez pour faire tourner l’Observatoire. Sélectionnez un éclat ou un monde.' : 'Sélectionnez un éclat de la sculpture ou un monde ci-dessous.'}
        </p>
      </div>

      <div className="obs-stage">
        {three ? (
          <Fallback3D fallback={<FlatObservatory />}>
            <Suspense fallback={<p className="obs-loading">Ouverture de l’Observatoire…</p>}>
              <Scene discovered={discovered} reduced={reduced} />
            </Suspense>
          </Fallback3D>
        ) : (
          <FlatObservatory />
        )}
      </div>

      <nav className="obs-worlds" aria-label="Les six mondes">
        {WORLDS.map((w) => (
          <a key={w.id} href={href(`/mondes/${w.id}`)}>
            <span className="ow-n">{w.n}</span>
            <span className="ow-name">{w.name}</span>
            <span className="ow-q">{w.question}</span>
            <span className="ow-c">
              {byWorld(w.id).filter((e) => discovered[e.id]).length}/{byWorld(w.id).length}
            </span>
          </a>
        ))}
      </nav>

      <div className="obs-foot">
        <button type="button" className="btn-line" onClick={() => setIndex((v) => !v)} aria-expanded={index} aria-controls="obs-index">
          {index ? 'Masquer la liste des fragments' : 'Liste des fragments'}
        </button>
        <a className="btn-line" href={href('/chronologie')}>
          Remonter le fleuve du temps
        </a>
        <a className="btn-line" href={href('/laboratoire')}>
          Laboratoire des possibles
        </a>
        <a className="btn-line" href={href('/liens')}>
          Tout est lié
        </a>
        <a className="btn-line" href={href('/2046')}>
          Finale 2046
        </a>
        {hasToggle(prefs.accessible) && (
          <button type="button" className="btn-line" onClick={() => actions.setPrefs({ accessible: !prefs.accessible })} aria-pressed={prefs.accessible}>
            {prefs.accessible ? 'Revenir à la version immersive' : 'Version accessible (sans 3D)'}
          </button>
        )}
      </div>

      {index && (
        <div className="obs-index" id="obs-index">
          <h2>Tous les fragments</h2>
          <ol>
            {EXHIBITS.map((e) => (
              <li key={e.id}>
                <a href={href(`/expo/${e.id}`)}>
                  <span className="oi-year">{e.year}</span>
                  <span className="oi-title">{e.title}</span>
                  <EvidenceTag evidence={e.evidence} compact />
                  <span className="oi-state">{discovered[e.id] ? 'Restauré' : 'Effacé'}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

// Le bouton reste disponible dans les deux sens : on peut toujours quitter ou rejoindre la version accessible.
function hasToggle(_accessible: boolean) {
  return true;
}
