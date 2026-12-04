import { useEffect } from 'react';
import { EXHIBITS, isFuture } from '../data';
import { HORIZONS, LAB_LIMITS, LEVERS, STATUS_LABEL, horizonTrend, scenarioStatus } from '../data/lab';
import { EvidenceTag, Locator } from '../components/Evidence';
import { useDocumentTitle } from '../lib/hooks';
import { href } from '../lib/router';
import { actions, useAtlas } from '../lib/store';

const W = 760;
const H = 430;

/**
 * LE LABORATOIRE DES POSSIBLES.
 * Six leviers, cinq horizons, des liens qualitatifs écrits en clair.
 * Rien ici n'est une prévision : on manipule des dépendances, pas des probabilités.
 */
export default function Lab() {
  useDocumentTitle('Laboratoire des possibles');
  const { lab } = useAtlas();
  useEffect(() => {
    actions.setLever('energie', lab.energie ?? 1); // marque la visite du laboratoire
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const lx = (i: number) => 60 + (i * (W - 120)) / (LEVERS.length - 1);
  const hx = (i: number) => 100 + (i * (W - 200)) / (HORIZONS.length - 1);
  const futures = EXHIBITS.filter(isFuture);

  return (
    <section className="lab">
      <header className="lab-head">
        <Locator items={[{ label: 'Chronologie', to: '/chronologie/2026' }, 'Laboratoire des possibles']} />
        <h1>
          Le Laboratoire <em>des possibles</em>
        </h1>
        <p className="lab-lede">
          Personne ne sait à quoi ressemblera 2046. Ce laboratoire ne le prédit pas : il montre de quoi dépendent les futurs que le musée évoque. Réglez les six leviers et observez quels horizons s’éloignent ou se rapprochent.
        </p>
        <p className="lab-flag">
          <strong>Modèle qualitatif.</strong> Aucune probabilité, aucune date. Les liens sont choisis à partir des expositions du musée et expliqués un par un.
        </p>
      </header>

      <div className="lab-body">
        <form className="lab-levers" onSubmit={(e) => e.preventDefault()}>
          <h2>Six leviers</h2>
          {LEVERS.map((l) => {
            const level = lab[l.id] ?? 1;
            return (
              <fieldset key={l.id}>
                <legend>{l.name}</legend>
                <p>{l.question}</p>
                <div className="seg" role="radiogroup" aria-label={l.name}>
                  {l.levels.map((text, i) => (
                    <label key={text} className={level === i ? 'is-on' : ''}>
                      <input type="radio" name={l.id} checked={level === i} onChange={() => actions.setLever(l.id, i)} />
                      <span className="seg-mark" aria-hidden="true">
                        {['−', '=', '+'][i]}
                      </span>
                      <span>{text}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}
          <button type="button" className="btn-line" onClick={() => actions.resetLab()}>
            Revenir à la tendance actuelle
          </button>
        </form>

        <div className="lab-view">
          <svg viewBox={`0 0 ${W} ${H}`} className="lab-svg" role="img" aria-label="Schéma des influences entre les six leviers et les cinq horizons. Le détail est donné en texte ci-dessous.">
            {HORIZONS.map((h, j) =>
              Object.entries(h.deps).map(([lever, weight]) => {
                const i = LEVERS.findIndex((l) => l.id === lever);
                const level = lab[lever] ?? 1;
                return (
                  <path
                    key={lever + h.id}
                    className={`lab-edge lv-${level}${weight === 2 ? ' is-strong' : ''}`}
                    d={`M ${lx(i)} 78 C ${lx(i)} 220, ${hx(j)} 200, ${hx(j)} 322`}
                  />
                );
              }),
            )}
            {LEVERS.map((l, i) => {
              const level = lab[l.id] ?? 1;
              return (
                <g key={l.id} className={`lab-lever lv-${level}`} transform={`translate(${lx(i)} 60)`}>
                  <circle r={10 + level * 5} />
                  <text y="-30" textAnchor="middle">
                    {l.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
            {HORIZONS.map((h, j) => {
              const trend = horizonTrend(h, lab);
              return (
                <g key={h.id} className={`lab-horizon tr-${trend + 1}`} transform={`translate(${hx(j)} 346)`}>
                  <circle r={18 + (trend + 1) * 9} className="lab-h-ring" />
                  <circle r={7 + (trend + 1) * 5} className="lab-h-core" />
                  <text y="66" textAnchor="middle">
                    {h.name.replace(/^(Un |Une |La |De )/, '')}
                  </text>
                </g>
              );
            })}
          </svg>

          <ul className="lab-horizons" aria-live="polite">
            {HORIZONS.map((h) => {
              const trend = horizonTrend(h, lab);
              return (
                <li key={h.id} className={`tr-${trend + 1}`}>
                  <h3>{h.name}</h3>
                  <p className="lab-state">
                    <span className="lab-arrow" aria-hidden="true">
                      {['↘', '→', '↗'][trend + 1]}
                    </span>
                    {h.states[trend + 1]}
                  </p>
                  <p className="lab-why">
                    <strong>Pourquoi ces liens ?</strong> {h.why}
                  </p>
                  <p className="lab-deps">
                    Dépend de :{' '}
                    {Object.entries(h.deps)
                      .map(([lever, weight]) => `${LEVERS.find((l) => l.id === lever)?.name}${weight === 2 ? ' (déterminant)' : ''}`)
                      .join(' · ')}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <section className="lab-scenarios" aria-labelledby="lab-sc">
        <h2 id="lab-sc">Les scénarios du musée, vus d’ici</h2>
        <p>Selon vos réglages, les hypothèses de chaque scénario sont plus ou moins soutenues. Cela ne dit pas s’il se réalisera.</p>
        <ul>
          {futures.map((e) => {
            const st = scenarioStatus(e.levers, lab);
            return (
              <li key={e.id} className={`st-${st + 1}`}>
                <a href={href(`/expo/${e.id}`)}>
                  <span className="ls-year">{e.year}</span>
                  <span className="ls-title">{e.title}</span>
                  <EvidenceTag evidence={e.evidence} compact />
                  <span className="ls-status">
                    <span aria-hidden="true">{['▽', '◇', '△'][st + 1]}</span> {STATUS_LABEL[String(st)]}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="lab-limits" aria-labelledby="lab-lim">
        <h2 id="lab-lim">Ce que ce modèle ne sait pas faire</h2>
        <ul>
          {LAB_LIMITS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="lab-moral">L’avenir de l’humanité dépend de choix, de connaissances, de circonstances et de coopération — pas d’un curseur.</p>
        <div className="lab-out">
          <a className="btn-primary" href={href('/chronologie/2027')}>
            Parcourir les futurs possibles
          </a>
          <a className="btn-line" href={href('/2046')}>
            Aller à la finale 2046
          </a>
        </div>
      </section>
    </section>
  );
}
