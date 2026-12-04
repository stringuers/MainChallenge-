import { Suspense, lazy } from 'react';
import { Shell } from './components/Shell';
import { CHALLENGE_MODULES } from './data/modules';
import { href, useRoute } from './lib/router';
import Opening from './views/Opening';

// Chaque espace du musée est chargé à la demande : l'ouverture s'affiche sans attendre le reste.
const Observatory = lazy(() => import('./views/Observatory'));
const Timeline = lazy(() => import('./views/Timeline'));
const WorldsIndex = lazy(() => import('./views/Worlds').then((m) => ({ default: m.WorldsIndex })));
const WorldPage = lazy(() => import('./views/Worlds').then((m) => ({ default: m.WorldPage })));
const ExhibitView = lazy(() => import('./views/Exhibit'));
const Lab = lazy(() => import('./views/Lab'));
const Graph = lazy(() => import('./views/Graph'));
const Journal = lazy(() => import('./views/Journal'));
const Finale = lazy(() => import('./views/Finale'));
const Sources = lazy(() => import('./views/Pages').then((m) => ({ default: m.Sources })));
const Accessibility = lazy(() => import('./views/Pages').then((m) => ({ default: m.Accessibility })));
const About = lazy(() => import('./views/Pages').then((m) => ({ default: m.About })));

function NotFound() {
  return (
    <section className="page">
      <h1>
        Cette salle <em>n’existe pas</em>
      </h1>
      <p className="page-lede">L’adresse demandée ne correspond à aucun espace du musée.</p>
      <p>
        <a className="btn-primary" href={href('/observatoire')}>
          Retourner à l’Observatoire
        </a>
      </p>
    </section>
  );
}

function view(parts: string[]) {
  const [a, b] = parts;
  switch (a) {
    case 'observatoire':
      return <Observatory />;
    case 'chronologie':
      return <Timeline year={b ? Number(b) : undefined} id={parts[2]} />;
    case 'mondes':
      return b ? <WorldPage id={b} key={b} /> : <WorldsIndex />;
    case 'expo':
      return <ExhibitView id={b ?? ''} key={b} />;
    case 'laboratoire':
      return <Lab />;
    case 'liens':
      return <Graph id={b} />;
    case 'carnet':
      return <Journal />;
    case '2046':
      return <Finale />;
    case 'sources':
      return <Sources />;
    case 'accessibilite':
      return <Accessibility />;
    case 'a-propos':
      return <About />;
    case 'modules': {
      const m = CHALLENGE_MODULES.find((x) => x.id === b && x.slot === 'page');
      return m ? <m.component /> : <NotFound />;
    }
    default:
      return <NotFound />;
  }
}

export default function App() {
  const { parts } = useRoute();
  if (parts.length === 0) {
    return (
      <Shell bare>
        <Opening />
      </Shell>
    );
  }
  return (
    <Shell>
      <Suspense fallback={<p className="loading">Ouverture de la salle…</p>}>{view(parts)}</Suspense>
    </Shell>
  );
}
