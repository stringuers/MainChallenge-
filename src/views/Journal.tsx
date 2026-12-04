import { useState } from 'react';
import { CONNECTIONS, EXHIBITS, WORLDS, byWorld, connectionId, exhibit, isFuture } from '../data';
import { ExhibitEntry, Locator } from '../components/Evidence';
import { Sculpture } from '../components/Sculpture';
import { useDocumentTitle } from '../lib/hooks';
import { href } from '../lib/router';
import { actions, useAtlas } from '../lib/store';

/** CARNET DE MÉMOIRE — l'archive personnelle du visiteur, conservée uniquement sur son appareil. */
export default function Journal() {
  useDocumentTitle('Carnet de mémoire');
  const { discovered, saved, links, reflection, labVisited } = useAtlas();
  const [confirming, setConfirming] = useState(false);
  const [draft, setDraft] = useState(reflection);
  const [savedNote, setSavedNote] = useState(false);

  const found = EXHIBITS.filter((e) => discovered[e.id]);
  const history = found.filter((e) => !isFuture(e));
  const futures = found.filter(isFuture);
  const years = [...new Set(found.map((e) => e.year))].sort();
  const kept = saved.map((id) => exhibit(id)).filter((e): e is NonNullable<typeof e> => !!e);
  const seenLinks = CONNECTIONS.filter((c) => links.includes(connectionId(c)));
  const empty = found.length === 0;

  return (
    <section className="journal">
      <header className="journal-head">
        <Locator items={['Carnet de mémoire']} />
        <h1>
          Carnet <em>de mémoire</em>
        </h1>
        <p>Ce que vous avez retrouvé de votre voyage. Tout reste sur cet appareil : aucun compte, aucun envoi.</p>
      </header>

      <div className="journal-top">
        <div className="journal-sculpture">
          <Sculpture />
          <p className="journal-caption">
            Votre sculpture. Angle : l’année (2006 en haut). Anneau : le monde, du Vivant au centre à l’Humanité au bord. Plein : histoire. Hachuré : futur possible. Sélectionnez un éclat restauré pour rouvrir sa salle.
          </p>
        </div>
        <dl className="journal-stats">
          <div>
            <dt>Fragments restaurés</dt>
            <dd>
              {found.length}
              <span> / {EXHIBITS.length}</span>
            </dd>
          </div>
          <div>
            <dt>Réussites documentées</dt>
            <dd>{history.length}</dd>
          </div>
          <div>
            <dt>Futurs possibles explorés</dt>
            <dd>{futures.length}</dd>
          </div>
          <div>
            <dt>Liens suivis</dt>
            <dd>{seenLinks.length}</dd>
          </div>
          <div>
            <dt>Laboratoire des possibles</dt>
            <dd className="js-text">{labVisited ? 'Visité' : 'Pas encore visité'}</dd>
          </div>
        </dl>
      </div>

      {empty ? (
        <div className="journal-empty">
          <h2>Les pages sont encore blanches</h2>
          <p>Entrez dans une exposition et manipulez-la : son fragment viendra se replacer ici.</p>
          <div>
            <a className="btn-primary" href={href('/chronologie/2006')}>
              Commencer par 2006
            </a>
            <a className="btn-line" href={href('/observatoire')}>
              Aller à l’Observatoire
            </a>
          </div>
        </div>
      ) : (
        <>
          <section className="journal-sec" aria-labelledby="j-years">
            <h2 id="j-years">Années retrouvées</h2>
            <ul className="journal-years">
              {years.map((y) => (
                <li key={y} className={y > 2026 ? 'is-future' : ''}>
                  <a href={href(`/chronologie/${y}`)}>{y}</a>
                </li>
              ))}
            </ul>
          </section>

          <section className="journal-sec" aria-labelledby="j-worlds">
            <h2 id="j-worlds">Mondes explorés</h2>
            <ul className="journal-worlds">
              {WORLDS.map((w) => {
                const n = byWorld(w.id).filter((e) => discovered[e.id]).length;
                const t = byWorld(w.id).length;
                return (
                  <li key={w.id} className={n ? '' : 'is-none'}>
                    <a href={href(`/mondes/${w.id}`)}>
                      <span>{w.n}</span>
                      <strong>{w.name}</strong>
                      <span className="jw-bar" aria-hidden="true">
                        <span style={{ width: `${(n / t) * 100}%` }} />
                      </span>
                      <span>
                        {n} / {t}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="journal-sec" aria-labelledby="j-found">
            <h2 id="j-found">Découvertes</h2>
            <ul className="journal-list">
              {found.map((e) => (
                <li key={e.id}>
                  <ExhibitEntry e={e} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {kept.length > 0 && (
        <section className="journal-sec" aria-labelledby="j-kept">
          <h2 id="j-kept">Salles gardées</h2>
          <ul className="journal-list">
            {kept.map((e) => (
              <li key={e.id}>
                <ExhibitEntry e={e} />
                <button type="button" className="btn-text" onClick={() => actions.toggleSaved(e.id)}>
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {seenLinks.length > 0 && (
        <section className="journal-sec" aria-labelledby="j-links">
          <h2 id="j-links">Liens qui vous ont intéressé</h2>
          <ul className="journal-links">
            {seenLinks.map((c) => (
              <li key={connectionId(c)}>
                <p className="link-kind">{c.kind}</p>
                <p>
                  <a href={href(`/expo/${c.a}`)}>{exhibit(c.a)?.short}</a> ↔ <a href={href(`/expo/${c.b}`)}>{exhibit(c.b)?.short}</a>
                </p>
                <p className="link-text">{c.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="journal-sec journal-reflect" aria-labelledby="j-ref">
        <h2 id="j-ref">Quelle découverte vous donne le plus d’espoir pour l’avenir ?</h2>
        <label>
          <span className="sr-only">Votre réflexion (privée, enregistrée uniquement sur cet appareil)</span>
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setSavedNote(false);
            }}
            rows={5}
            placeholder="Écrivez quelques lignes pour vous-même…"
          />
        </label>
        <div className="reflect-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              actions.setReflection(draft);
              setSavedNote(true);
            }}
          >
            Conserver dans le carnet
          </button>
          <span role="status">{savedNote ? 'Réflexion conservée sur cet appareil.' : 'Privé : rien n’est envoyé.'}</span>
        </div>
      </section>

      <section className="journal-sec journal-reset" aria-labelledby="j-reset">
        <h2 id="j-reset">Effacer la mémoire</h2>
        <p>Remet la sculpture à l’état de fragments et vide le carnet. Vos réglages d’accessibilité sont conservés.</p>
        {!confirming ? (
          <button type="button" className="btn-line" onClick={() => setConfirming(true)}>
            Réinitialiser ma progression
          </button>
        ) : (
          <div className="reset-confirm" role="alert">
            <span>Effacer définitivement {found.length} fragments et votre réflexion ?</span>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                actions.reset();
                setDraft('');
                setConfirming(false);
              }}
            >
              Oui, tout effacer
            </button>
            <button type="button" className="btn-line" onClick={() => setConfirming(false)}>
              Annuler
            </button>
          </div>
        )}
      </section>

      <p className="journal-out">
        <a className="btn-primary" href={href('/2046')}>
          Voir la finale 2046
        </a>
      </p>
    </section>
  );
}
