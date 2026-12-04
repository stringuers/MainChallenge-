import { Suspense, useCallback, useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { ARCHETYPE_LABEL, EVIDENCE_HELP, connectionsOf, exhibit, isFuture, neighbours, otherEnd, worldOf } from '../data';
import { CHALLENGE_MODULES } from '../data/modules';
import { EvidenceTag, ExhibitEntry, Locator } from '../components/Evidence';
import { ExhibitInteractive } from '../interactives';
import { useDocumentTitle } from '../lib/hooks';
import { href } from '../lib/router';
import { openedFromTimeline, timelinePath } from '../lib/timeline';
import { sound } from '../lib/sound';
import { actions, notify, useAtlas } from '../lib/store';

export default function ExhibitView({ id }: { id: string }) {
  const e = exhibit(id);
  const { discovered, saved } = useAtlas();
  useDocumentTitle(e ? e.title : 'Exposition introuvable');
  const proofRef = useRef<HTMLElement>(null);

  const engage = useCallback(() => {
    if (!e) return;
    if (actions.discover(e.id)) {
      notify(`Fragment restauré : ${e.short}, ${e.year}.`);
      sound.discovery();
    }
  }, [e]);

  // Lire l'exposition jusqu'aux preuves compte aussi comme une exploration.
  useEffect(() => {
    const node = proofRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) engage();
      },
      { threshold: 0.4 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [engage]);

  if (!e) {
    return (
      <section className="page">
        <h1>Exposition introuvable</h1>
        <p>
          Ce fragment n’existe pas dans le catalogue. <a href={href('/observatoire')}>Retourner à l’Observatoire</a>
        </p>
      </section>
    );
  }

  const w = worldOf(e.world);
  const future = isFuture(e);
  const { prev, next } = neighbours(e);
  const links = connectionsOf(e.id);
  const restored = !!discovered[e.id];
  const isSaved = saved.includes(e.id);
  const mods = CHALLENGE_MODULES.filter((m) => m.slot === 'exhibit');
  const tlPath = timelinePath({ year: e.year, id: e.id });
  // ouverte depuis la frise : le retour reprend l'entrée d'historique (même jalon, même position)
  const backToTimeline = (ev: MouseEvent) => {
    if (!openedFromTimeline(e.id) || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    history.back();
  };

  const sections = [
    { k: 'defi', h: 'Quel était le défi ?', t: e.challenge },
    { k: 'decouverte', h: future ? 'Que sait-on aujourd’hui ?' : 'Qu’a-t-on découvert ou accompli ?', t: e.discovery },
    { k: 'importance', h: future ? 'Qu’est-ce que cela changerait ?' : 'Pourquoi est-ce important ?', t: e.impact },
    { k: 'qui', h: future ? 'Qui y travaille ?' : 'Qui y a contribué ?', t: e.contributors },
    { k: 'limites', h: 'Quelles limites demeurent ?', t: e.limits },
    { k: 'ensuite', h: 'Et ensuite ?', t: e.next },
  ];

  return (
    <article className={`expo expo-${e.world}${future ? ' is-future' : ''}`} key={e.id}>
      <header className="expo-head">
        <div className="expo-topline">
          <a className="expo-back" href={href(tlPath)} onClick={backToTimeline}>
            <span aria-hidden="true">←</span> Frise du temps · {e.year}
          </a>
          <Locator items={[{ label: 'Chronologie', to: tlPath }, { label: w.name, to: `/mondes/${w.id}` }, e.short]} />
        </div>
        <p className="expo-year" aria-hidden="true">
          {e.year}
        </p>
        <div className="expo-title">
          <p className="expo-kicker">
            <span>{ARCHETYPE_LABEL[e.archetype]}</span>
            <span>{e.dateLabel}</span>
            <span>
              Monde {w.n} — {w.name}
            </span>
          </p>
          <h1>{e.title}</h1>
          <p className="expo-hook">{e.hook}</p>
          <div className="expo-status">
            <EvidenceTag evidence={e.evidence} />
            <span className={`expo-frag${restored ? ' is-restored' : ''}`}>{restored ? 'Fragment restauré' : 'Fragment encore effacé — explorez pour le restaurer'}</span>
            <button type="button" className="btn-line" onClick={() => actions.toggleSaved(e.id)} aria-pressed={isSaved}>
              {isSaved ? 'Retirer du carnet' : 'Garder dans le carnet'}
            </button>
          </div>
        </div>
        {future && (
          <p className="expo-warning" role="note">
            <strong>Ceci n’est pas un fait.</strong> {EVIDENCE_HELP[e.evidence]} Cette salle distingue ce qui est documenté aujourd’hui de ce qui relève de l’hypothèse.
          </p>
        )}
      </header>

      <section className="expo-stage" aria-label="Exploration interactive">
        <ExhibitInteractive e={e} onEngage={engage} />
      </section>

      <div className="expo-read">
        <aside className="expo-aside" aria-hidden="true">
          <span>{w.name}</span>
          <span>{e.year}</span>
          <span>{future ? 'Possible' : 'Documenté'}</span>
        </aside>
        <div className="expo-text">
          {sections.map((s, i) => (
            <section key={s.k} className="expo-q">
              <h2>
                <span className="expo-qn">{String(i + 1).padStart(2, '0')}</span>
                {s.h}
              </h2>
              <p>{s.t}</p>
            </section>
          ))}

          <section className="expo-q expo-proof" ref={proofRef}>
            <h2>
              <span className="expo-qn">07</span>
              {future ? 'Sur quoi s’appuie ce scénario ?' : 'Quelles preuves ?'}
            </h2>
            <p className="proof-class">
              <EvidenceTag evidence={e.evidence} /> <span>{EVIDENCE_HELP[e.evidence]}</span>
            </p>
            <ol className="proof-list">
              {e.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer noopener">
                    {s.label}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                  <span>{s.detail}</span>
                </li>
              ))}
            </ol>
            <p className="proof-asset">
              <strong>Éléments visuels.</strong> {e.asset}
            </p>
          </section>
        </div>
      </div>

      {links.length > 0 && (
        <section className="expo-links" aria-labelledby="links-h">
          <h2 id="links-h">Tout est lié</h2>
          <ul>
            {links.map((c) => {
              const o = exhibit(otherEnd(c, e.id));
              if (!o) return null;
              return (
                <li key={c.a + c.b}>
                  <p className="link-kind">{c.kind}</p>
                  <p className="link-text">{c.text}</p>
                  <ExhibitEntry e={o} />
                </li>
              );
            })}
          </ul>
          <a className="btn-line" href={href(`/liens/${e.id}`)}>
            Voir ces liens dans le graphe
          </a>
        </section>
      )}

      {mods.length > 0 && (
        <section className="expo-modules" aria-label="Modules complémentaires">
          {mods.map((m) => (
            <Suspense key={m.id} fallback={null}>
              <m.component exhibitId={e.id} />
            </Suspense>
          ))}
        </section>
      )}

      <nav className="expo-next" aria-label="Poursuivre la visite">
        {prev ? (
          <a href={href(`/expo/${prev.id}`)} className="nx nx-prev">
            <span>← Précédent dans le temps</span>
            <strong>
              {prev.year} · {prev.short}
            </strong>
          </a>
        ) : (
          <span />
        )}
        <a href={href(tlPath)} className="nx nx-mid" onClick={backToTimeline}>
          <span>Replacer dans la frise du temps</span>
          <strong>{e.year}</strong>
        </a>
        {next ? (
          <a href={href(`/expo/${next.id}`)} className="nx nx-next">
            <span>Suivant dans le temps →</span>
            <strong>
              {next.year} · {next.short}
            </strong>
          </a>
        ) : (
          <a href={href('/2046')} className="nx nx-next">
            <span>Conclure la visite →</span>
            <strong>Finale 2046</strong>
          </a>
        )}
      </nav>
    </article>
  );
}
