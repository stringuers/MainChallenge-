import { useCallback, useEffect, useRef, useState } from 'react';
import { ERA_LABEL, EXHIBITS, WORLDS, YEARS, YEAR_END, YEAR_PIVOT, YEAR_START, byYear, eraOf, nearest } from '../data';
import type { WorldId } from '../data';
import { ExhibitEntry, Locator } from '../components/Evidence';
import { useDocumentTitle, useReducedMotion } from '../lib/hooks';
import { href, replaceSilently } from '../lib/router';
import { useAtlas } from '../lib/store';

const MILESTONES = [2006, 2012, 2015, 2020, 2026, 2030, 2040, 2046];

/**
 * LE FLEUVE DU TEMPS — 41 années, de 2006 à 2046.
 * Trait plein et papier d'archive pour l'histoire documentée ; tirets et surfaces sombres pour les possibles.
 * On y navigue en défilant, au clavier (← →), par année, par jalon ou par monde.
 */
export default function Timeline({ year }: { year?: number }) {
  useDocumentTitle('Chronologie');
  const reduced = useReducedMotion();
  const { discovered } = useAtlas();
  const start = year && year >= YEAR_START && year <= YEAR_END ? year : YEAR_START;
  const [current, setCurrent] = useState(start);
  const [world, setWorld] = useState<WorldId | 'tous'>('tous');
  const refs = useRef<Record<number, HTMLElement | null>>({});
  const lock = useRef(0);

  const jump = useCallback(
    (y: number, focus = false) => {
      const clamped = Math.max(YEAR_START, Math.min(YEAR_END, y));
      const node = refs.current[clamped];
      if (!node) return;
      lock.current = Date.now() + 900;
      setCurrent(clamped);
      replaceSilently(`/chronologie/${clamped}`);
      node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      if (focus) node.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    },
    [reduced],
  );

  // position initiale
  useEffect(() => {
    const node = refs.current[start];
    if (node && start !== YEAR_START) node.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // l'année courante suit le défilement
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lock.current) return;
        for (const en of entries) {
          if (en.isIntersecting) {
            const y = Number((en.target as HTMLElement).dataset.year);
            setCurrent(y);
            replaceSilently(`/chronologie/${y}`);
          }
        }
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    Object.values(refs.current).forEach((n) => n && io.observe(n));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        jump(current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jump(current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        jump(YEAR_START);
      } else if (e.key === 'End') {
        e.preventDefault();
        jump(YEAR_END);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, jump]);

  const era = eraOf(current);
  const past = current < YEAR_PIVOT;
  const hasContent = (y: number) => EXHIBITS.some((e) => e.year === y && (world === 'tous' || e.world === world));

  return (
    <div className={`river era-${era}`}>
      <aside className="rail" aria-label="Navigation dans le temps">
        <Locator items={['Chronologie', String(current)]} />
        <p className="rail-year" aria-live="polite" aria-atomic="true">
          <span className="sr-only">Année affichée : </span>
          {current}
        </p>
        <p className="rail-era">
          <span className={`rail-line rail-line-${era}`} aria-hidden="true" />
          {ERA_LABEL[era]}
        </p>
        <p className="rail-status">{current === YEAR_PIVOT ? 'Aujourd’hui : la frontière entre l’archive et le possible.' : past ? 'Faits établis, sources citées.' : 'Possibilités incertaines — pas des faits.'}</p>

        <div className="rail-controls">
          <button type="button" className="btn-line" onClick={() => jump(current - 1)} disabled={current === YEAR_START}>
            ← {current > YEAR_START ? current - 1 : ''}
          </button>
          <button type="button" className="btn-line" onClick={() => jump(current + 1)} disabled={current === YEAR_END}>
            {current < YEAR_END ? current + 1 : ''} →
          </button>
        </div>

        <label className="rail-field">
          <span>Aller à l’année</span>
          <select value={current} onChange={(e) => jump(Number(e.target.value), true)}>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
                {y === YEAR_PIVOT ? ' — point de bascule' : y > YEAR_PIVOT ? ' — possible' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="rail-field">
          <span>Filtrer par monde</span>
          <select value={world} onChange={(e) => setWorld(e.target.value as WorldId | 'tous')}>
            <option value="tous">Les six mondes</option>
            {WORLDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.n} — {w.name}
              </option>
            ))}
          </select>
        </label>

        <div className="rail-miles">
          <span>Jalons</span>
          <div>
            {MILESTONES.map((y) => (
              <button key={y} type="button" onClick={() => jump(y, true)} aria-current={current === y ? 'true' : undefined} className={y === YEAR_PIVOT ? 'is-pivot' : ''}>
                {y}
              </button>
            ))}
          </div>
        </div>

        {/* le fleuve : 41 graduations */}
        <ol className="rail-river" aria-label="Les 41 années">
          {YEARS.map((y) => {
            const n = byYear(y).filter((e) => world === 'tous' || e.world === world).length;
            return (
              <li key={y} className={`${y > YEAR_PIVOT ? 'is-future' : y === YEAR_PIVOT ? 'is-pivot' : 'is-past'}${n ? ' has' : ''}${y === current ? ' is-current' : ''}`}>
                <button type="button" onClick={() => jump(y, true)} aria-label={`${y}${n ? `, ${n} ${n > 1 ? 'expositions' : 'exposition'}` : ''}`} aria-current={y === current ? 'true' : undefined} tabIndex={-1}>
                  {(y === YEAR_START || y === YEAR_PIVOT || y === YEAR_END) && <span>{y}</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      <div className="flow">
        <header className="flow-head">
          <h1>
            Le fleuve <em>du temps</em>
          </h1>
          <p>
            Quarante et une années, de 2006 à 2046. Jusqu’en 2026, des réussites documentées. Au-delà, des possibles. Faites défiler, utilisez les flèches ← → du clavier, ou choisissez un jalon.
          </p>
        </header>

        {YEARS.map((y) => {
          const list = byYear(y).filter((e) => world === 'tous' || e.world === world);
          const yEra = eraOf(y);
          const near = nearest(y);
          const firstOfEra = y === YEAR_START || y === 2027 || y === 2037;
          return (
            <div key={y}>
              {firstOfEra && (
                <div className={`era-head era-head-${yEra}`}>
                  <span className="era-range">{y === YEAR_START ? '2006 — 2026' : y === 2027 ? '2027 — 2036' : '2037 — 2046'}</span>
                  <h2>{ERA_LABEL[yEra]}</h2>
                  <p>
                    {yEra === 'histoire' && 'Des faits datés, des personnes nommées, des publications vérifiables. Trait plein.'}
                    {yEra === 'horizons' && 'Des engagements adoptés et des recherches en cours. Rien n’est acquis : chaque scénario énonce ses hypothèses. Trait en tirets.'}
                    {yEra === 'imagines' && 'Plus on s’éloigne, moins on sait. Ces compositions sont des hypothèses d’anticipation ; leur beauté ne les rend pas plus probables. Trait en pointillés.'}
                  </p>
                </div>
              )}

              {y === YEAR_PIVOT ? (
                <section
                  className="year year-pivot"
                  data-year={y}
                  ref={(n) => {
                    refs.current[y] = n;
                  }}
                  aria-labelledby={`an-${y}`}
                >
                  <p className="pivot-kicker">2026 — Le point de bascule</p>
                  <h2 id={`an-${y}`} tabIndex={-1}>
                    Le futur est-il écrit ?
                  </h2>
                  <svg viewBox="0 0 800 80" className="pivot-line" aria-hidden="true" preserveAspectRatio="none">
                    <line x1="0" y1="40" x2="400" y2="40" className="pl-past" />
                    <line x1="400" y1="40" x2="640" y2="40" className="pl-dash" />
                    <line x1="640" y1="40" x2="800" y2="40" className="pl-dot" />
                    <line x1="400" y1="8" x2="400" y2="72" className="pl-now" />
                  </svg>
                  <div className="pivot-text">
                    <p>
                      Jusqu’ici, tout ce que vous avez vu a eu lieu. Chaque salle cite ses sources. À partir d’ici, le fleuve se divise : la suite de la chronologie ne décrit plus des faits, mais des <strong>futurs possibles</strong>.
                    </p>
                    <p>
                      Certains reposent sur des engagements déjà adoptés, d’autres sur des recherches en cours, d’autres encore sont de pures hypothèses. Le musée vous dira toujours lesquels. Aucun n’est une prévision.
                    </p>
                  </div>
                  <div className="pivot-actions">
                    <a className="btn-primary" href={href('/laboratoire')}>
                      Entrer dans le Laboratoire des possibles
                    </a>
                    <button type="button" className="btn-line" onClick={() => jump(2027)}>
                      Continuer vers 2027 →
                    </button>
                  </div>
                </section>
              ) : (
                <section
                  className={`year year-${yEra}${list.length ? ' has-content' : ' is-quiet'}${world !== 'tous' && !hasContent(y) ? ' is-dim' : ''}`}
                  data-year={y}
                  ref={(n) => {
                    refs.current[y] = n;
                  }}
                  aria-labelledby={`an-${y}`}
                >
                  <h2 id={`an-${y}`} tabIndex={-1} className="year-num">
                    {y}
                  </h2>
                  <div className="year-body">
                    {list.length > 0 ? (
                      <ul className="year-list">
                        {list.map((e) => (
                          <li key={e.id} className={discovered[e.id] ? 'is-restored' : ''}>
                            <ExhibitEntry e={e} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="year-quiet">
                        {y < YEAR_PIVOT ? 'Pas de salle dédiée à cette année dans le catalogue vérifié.' : 'Aucun scénario daté ici. Le futur reste ouvert.'}{' '}
                        {near.before && (
                          <a href={href(`/expo/${near.before.id}`)}>
                            ← {near.before.year}, {near.before.short}
                          </a>
                        )}
                        {near.before && near.after && ' · '}
                        {near.after && (
                          <a href={href(`/expo/${near.after.id}`)}>
                            {near.after.year}, {near.after.short} →
                          </a>
                        )}
                      </p>
                    )}
                  </div>
                </section>
              )}
            </div>
          );
        })}

        <footer className="flow-end">
          <p>Le fleuve s’arrête ici, en 2046. La suite n’est écrite nulle part.</p>
          <a className="btn-primary" href={href('/2046')}>
            Entrer dans la finale 2046
          </a>
        </footer>
      </div>
    </div>
  );
}
