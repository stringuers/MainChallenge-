import { CONNECTIONS, EXHIBITS, OPEN_QUESTIONS, WORLDS, byWorld, exhibit, isFuture, worldOf } from '../data';
import { Locator } from '../components/Evidence';
import { Sculpture } from '../components/Sculpture';
import { useDocumentTitle } from '../lib/hooks';
import { href } from '../lib/router';
import { useAtlas } from '../lib/store';

/** 2046 — la conclusion. Accessible à tout moment, quel que soit l'avancement de la visite. */
export default function Finale() {
  useDocumentTitle('Finale 2046');
  const { discovered } = useAtlas();
  const found = EXHIBITS.filter((e) => discovered[e.id]);
  const futures = EXHIBITS.filter(isFuture);
  const unseenFuture = futures.find((e) => !discovered[e.id]) ?? futures[0];
  // liens entre mondes différents, parmi les fragments restaurés
  const bridges = CONNECTIONS.filter((c) => {
    const a = exhibit(c.a);
    const b = exhibit(c.b);
    return a && b && discovered[c.a] && discovered[c.b] && a.world !== b.world;
  });
  const inside = CONNECTIONS.filter((c) => discovered[c.a] && discovered[c.b]).length - bridges.length;

  return (
    <section className="finale">
      <header className="finale-head">
        <Locator items={['Finale', '2046']} />
        <p className="finale-year" aria-hidden="true">
          2046
        </p>
        <h1>
          Ce que vous avez <em>reconstruit</em>
        </h1>
        <p>
          {found.length === 0
            ? 'Votre sculpture est encore en fragments. Vous pouvez conclure dès maintenant ou revenir plus tard : la finale n’exige rien.'
            : `${found.length} fragment${found.length > 1 ? 's' : ''} sur ${EXHIBITS.length} ${found.length > 1 ? 'ont' : 'a'} retrouvé ${found.length > 1 ? 'leur' : 'sa'} place. Voici la mémoire telle que vous l’avez recomposée.`}
        </p>
      </header>

      <div className="finale-sculpture">
        <Sculpture />
      </div>

      {found.length > 0 && (
        <section className="finale-sec" aria-labelledby="f-contrib">
          <h2 id="f-contrib">Les découvertes qui la composent</h2>
          <ol className="finale-found">
            {found.map((e) => (
              <li key={e.id} className={isFuture(e) ? 'is-future' : ''}>
                <a href={href(`/expo/${e.id}`)}>
                  <span>{e.year}</span>
                  <strong>{e.short}</strong>
                  <em>{worldOf(e.world).name}</em>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="finale-sec" aria-labelledby="f-worlds">
        <h2 id="f-worlds">Entre les mondes</h2>
        <ul className="finale-worlds">
          {WORLDS.map((w) => {
            const n = byWorld(w.id).filter((e) => discovered[e.id]).length;
            return (
              <li key={w.id} className={n ? 'is-on' : ''}>
                <a href={href(`/mondes/${w.id}`)}>
                  <span>{w.n}</span>
                  <strong>{w.name}</strong>
                  <em>
                    {n} / {byWorld(w.id).length}
                  </em>
                </a>
              </li>
            );
          })}
        </ul>
        {bridges.length > 0 ? (
          <ul className="finale-bridges">
            {bridges.map((c) => {
              const a = exhibit(c.a)!;
              const b = exhibit(c.b)!;
              return (
                <li key={c.a + c.b}>
                  <p className="link-kind">
                    {worldOf(a.world).name} ↔ {worldOf(b.world).name}
                  </p>
                  <p>
                    <a href={href(`/expo/${a.id}`)}>{a.short}</a> et <a href={href(`/expo/${b.id}`)}>{b.short}</a>. {c.text}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="finale-hint">
            Restaurez deux fragments reliés appartenant à des mondes différents pour voir apparaître ici les ponts entre eux. <a href={href('/liens')}>Explorer « Tout est lié »</a>
          </p>
        )}
        {inside > 0 && <p className="finale-hint">S’y ajoutent {inside} lien{inside > 1 ? 's' : ''} à l’intérieur d’un même monde.</p>}
      </section>

      <section className="finale-sec finale-questions" aria-labelledby="f-q">
        <h2 id="f-q">Ce qui reste ouvert</h2>
        <ol>
          {OPEN_QUESTIONS.map((q) => (
            <li key={q.q}>
              <h3>{q.q}</h3>
              <p>{q.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <blockquote className="finale-close">
        <p>Le futur n’est pas encore une archive.</p>
        <p>
          <em>Il reste à écrire.</em>
        </p>
      </blockquote>

      <nav className="finale-actions" aria-label="Et maintenant">
        <a className="btn-primary" href={href('/chronologie')}>
          Continuer l’exploration
        </a>
        <a className="btn-ghost" href={href('/carnet')}>
          Revoir mes découvertes
        </a>
        <a className="btn-ghost" href={href(`/expo/${unseenFuture.id}`)}>
          Explorer un autre futur possible
        </a>
        <a className="btn-ghost" href={href('/observatoire')}>
          Retourner à l’Observatoire
        </a>
      </nav>
    </section>
  );
}
