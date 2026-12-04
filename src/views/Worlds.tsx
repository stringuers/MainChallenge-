import { WORLDS, byWorld, connectionsOf, exhibit, isFuture, otherEnd, worldOf } from '../data';
import type { JSX } from 'react';
import type { Exhibit, World, WorldId } from '../data';
import { EvidenceTag, ExhibitEntry, Locator } from '../components/Evidence';
import { Motif } from '../components/Motif';
import { useDocumentTitle } from '../lib/hooks';
import { href } from '../lib/router';
import { useAtlas } from '../lib/store';

/** Les six mondes : six questions fondamentales. */
export function WorldsIndex() {
  useDocumentTitle('Les six mondes');
  const { discovered } = useAtlas();
  return (
    <section className="worlds">
      <header className="worlds-head">
        <Locator items={['Les six mondes']} />
        <h1>
          Six mondes,
          <br />
          <em>six questions</em>
        </h1>
        <p>Le musée n’est pas rangé par disciplines, mais par questions que l’humanité se pose. Chaque monde a sa propre manière de se laisser explorer.</p>
      </header>
      <ol className="worlds-list">
        {WORLDS.map((w) => {
          const list = byWorld(w.id);
          const done = list.filter((e) => discovered[e.id]).length;
          return (
            <li key={w.id} className={`wl wl-${w.id}`}>
              <a href={href(`/mondes/${w.id}`)}>
                <span className="wl-n">{w.n}</span>
                <span className="wl-main">
                  <span className="wl-name">{w.name}</span>
                  <span className="wl-q">{w.question}</span>
                </span>
                <span className="wl-meta">
                  <span>{w.signature}</span>
                  <span>
                    {done} / {list.length} fragments restaurés
                  </span>
                </span>
                <Motif world={w.id} className="wl-motif" />
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ——— Six compositions distinctes pour la liste des expositions ——— */

function Strata({ list }: { list: Exhibit[] }) {
  // Le Vivant : des couches que l'on traverse, de la plus ancienne à la plus récente
  return (
    <ol className="cmp-strata">
      {list.map((e, i) => (
        <li key={e.id} style={{ ['--i' as string]: i }}>
          <span className="st-depth">couche {String(i + 1).padStart(2, '0')}</span>
          <ExhibitEntry e={e} showWorld={false} />
        </li>
      ))}
    </ol>
  );
}

function Lattice({ list }: { list: Exhibit[] }) {
  // L'Intelligence : chaque salle affiche les nœuds auxquels elle est reliée
  return (
    <ul className="cmp-lattice">
      {list.map((e) => (
        <li key={e.id}>
          <ExhibitEntry e={e} showWorld={false} />
          <ul className="lt-links" aria-label={`Liens de ${e.short}`}>
            {connectionsOf(e.id).map((c) => {
              const o = exhibit(otherEnd(c, e.id));
              return o ? (
                <li key={c.a + c.b}>
                  <span className="lt-kind">{c.kind}</span>
                  <a href={href(`/expo/${o.id}`)}>
                    {o.short} <span>({worldOf(o.world).name})</span>
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function Bands({ list }: { list: Exhibit[] }) {
  // La Planète : de larges bandes, comme des strates géologiques
  return (
    <ol className="cmp-bands">
      {list.map((e, i) => (
        <li key={e.id} className={i % 2 ? 'is-alt' : ''}>
          <ExhibitEntry e={e} showWorld={false} />
        </li>
      ))}
    </ol>
  );
}

function Flow({ list }: { list: Exhibit[] }) {
  // La Transformation : un flux en escalier, d'une étape à la suivante
  return (
    <ol className="cmp-flow">
      {list.map((e, i) => (
        <li key={e.id} style={{ ['--i' as string]: i }}>
          <ExhibitEntry e={e} showWorld={false} />
          {i < list.length - 1 && (
            <span className="fl-arrow" aria-hidden="true">
              ↘
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function Orbits({ list }: { list: Exhibit[] }) {
  // L'Inconnu : les salles gravitent autour d'un centre vide
  return (
    <div className="cmp-orbits">
      <span className="or-centre" aria-hidden="true">
        ?
      </span>
      <ol>
        {list.map((e, i) => (
          <li key={e.id} style={{ ['--a' as string]: `${(i / list.length) * 360 - 90}deg` }}>
            <a href={href(`/expo/${e.id}`)}>
              <span className="or-year">{e.year}</span>
              <span className="or-title">{e.title}</span>
              <EvidenceTag evidence={e.evidence} compact />
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Editorial({ list }: { list: Exhibit[] }) {
  // L'Humanité : une mise en page de revue, l'accroche en grand
  return (
    <ul className="cmp-editorial">
      {list.map((e) => (
        <li key={e.id}>
          <a href={href(`/expo/${e.id}`)}>
            <span className="ed-year">{e.year}</span>
            <blockquote>{e.hook}</blockquote>
            <span className="ed-title">{e.title}</span>
            <span className="ed-meta">
              <EvidenceTag evidence={e.evidence} compact /> <span>{e.dateLabel}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const LAYOUT: Record<WorldId, (p: { list: Exhibit[] }) => JSX.Element> = {
  vivant: Strata,
  intelligence: Lattice,
  planete: Bands,
  transformation: Flow,
  inconnu: Orbits,
  humanite: Editorial,
};

export function WorldPage({ id }: { id: string }) {
  const w: World | undefined = WORLDS.find((x) => x.id === id);
  useDocumentTitle(w ? w.name : 'Monde introuvable');
  const { discovered } = useAtlas();
  if (!w) {
    return (
      <section className="page">
        <h1>Monde introuvable</h1>
        <p>
          <a href={href('/mondes')}>Voir les six mondes</a>
        </p>
      </section>
    );
  }
  const list = byWorld(w.id);
  const history = list.filter((e) => !isFuture(e));
  const futures = list.filter(isFuture);
  const i = WORLDS.indexOf(w);
  const prev = WORLDS[(i + 5) % 6];
  const next = WORLDS[(i + 1) % 6];
  const Layout = LAYOUT[w.id];
  const done = list.filter((e) => discovered[e.id]).length;

  return (
    <article className={`world world-${w.id}`}>
      <header className="world-head">
        <Motif world={w.id} className="world-motif" />
        <Locator items={[{ label: 'Les six mondes', to: '/mondes' }, w.name]} />
        <p className="world-n" aria-hidden="true">
          {w.n}
        </p>
        <div className="world-title">
          <p className="world-kicker">Monde {w.n}</p>
          <h1>{w.name}</h1>
          <p className="world-q">{w.question}</p>
        </div>
        <ul className="world-subjects" aria-label="Sujets abordés">
          {w.subjects.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="world-sign">
          <span>Manière d’explorer</span> {w.signature}
          <br />
          <span>Mémoire</span> {done} / {list.length} fragments restaurés
        </p>
      </header>

      <section className="world-section" aria-labelledby="w-hist">
        <h2 id="w-hist">
          <span className="ws-line ws-solid" aria-hidden="true" />
          Histoire documentée
        </h2>
        <Layout list={history} />
      </section>

      {futures.length > 0 && (
        <section className="world-section world-futures" aria-labelledby="w-fut">
          <h2 id="w-fut">
            <span className="ws-line ws-dash" aria-hidden="true" />
            Futurs possibles
          </h2>
          <p className="world-caution">Ces salles ne décrivent pas des faits. Chacune indique sur quoi elle s’appuie et ce qu’elle suppose.</p>
          <ul className="world-future-list">
            {futures.map((e) => (
              <li key={e.id}>
                <ExhibitEntry e={e} showWorld={false} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="world-nav" aria-label="Autres mondes">
        <a href={href(`/mondes/${prev.id}`)}>
          <span>← Monde {prev.n}</span>
          <strong>{prev.name}</strong>
        </a>
        <a href={href('/observatoire')}>
          <span>Retour</span>
          <strong>Observatoire</strong>
        </a>
        <a href={href(`/mondes/${next.id}`)}>
          <span>Monde {next.n} →</span>
          <strong>{next.name}</strong>
        </a>
      </nav>
    </article>
  );
}
