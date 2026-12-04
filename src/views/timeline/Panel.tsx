import { useState } from 'react';
import { EVIDENCE_HELP, EXHIBITS, YEAR_PIVOT, byYear, connectionsOf, otherEnd, exhibit, isFuture, worldOf } from '../../data';
import type { Exhibit } from '../../data';
import { EvidenceTag } from '../../components/Evidence';
import { href } from '../../lib/router';
import { exhibitsAt, laneNeighbours, rememberOpen } from '../../lib/timeline';
import type { Position, Stop } from '../../lib/timeline';

interface Props {
  selected: Stop;
  pos: Position;
  discovered: Record<string, number>;
  /** Épingler un objet. */
  onSelect: (s: Stop) => void;
  /** Suivre un lien du catalogue (le point de reprise du parcours est conservé). */
  onDetour: (s: Stop) => void;
  /** Fermer l'inspection et reprendre l'exploration. */
  onClose: () => void;
}

function Jump({ e, dir, onSelect }: { e: { id: string; year: number; short: string }; dir: 'prev' | 'next' | 'none'; onSelect: (s: Stop) => void }) {
  return (
    <button type="button" className="tl-jump" onClick={() => onSelect({ year: e.year, id: e.id })}>
      {dir === 'prev' && <span aria-hidden="true">← </span>}
      <span className="tl-jump-year">{e.year}</span> {e.short}
      {dir === 'next' && <span aria-hidden="true"> →</span>}
    </button>
  );
}

function Foot({ discovered }: { discovered: Record<string, number> }) {
  const n = EXHIBITS.filter((e) => discovered[e.id]).length;
  return (
    <nav className="tl-foot" aria-label="Autres espaces">
      <a href={href('/observatoire')}>Observatoire</a>
      <a href={href('/carnet')}>
        Carnet <span className="tl-count">{n}/{EXHIBITS.length}</span>
      </a>
      <a href={href('/2046')}>Finale 2046</a>
      <a href="./conservateur/">Le Conservateur ↗</a>
    </nav>
  );
}

/**
 * L'inspecteur suit l'objet épinglé — jamais le simple survol, pour rester stable sous le pointeur.
 * Sans objet épinglé, il dit où l'on se trouve et ce qu'il y a autour.
 */
export function Panel({ selected, pos, discovered, onSelect, onDetour, onClose }: Props) {
  const e = selected.id ? exhibit(selected.id) : undefined;
  return e ? <Pinned e={e} discovered={discovered} onSelect={onSelect} onDetour={onDetour} onClose={onClose} /> : <Here pos={pos} discovered={discovered} onSelect={onSelect} />;
}

/** Sur téléphone, l'inspecteur est une feuille compacte : on la déplie à la demande. */
function SheetToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="tl-sheet-toggle" aria-expanded={open} onClick={onToggle}>
      {open ? 'Réduire' : 'Détails'}
    </button>
  );
}

function Pinned({ e, discovered, onSelect, onDetour, onClose }: { e: Exhibit; discovered: Record<string, number>; onSelect: (s: Stop) => void; onDetour: (s: Stop) => void; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const w = worldOf(e.world);
  const siblings = byYear(e.year).filter((x) => x.id !== e.id);
  const links = connectionsOf(e.id);
  const restored = !!discovered[e.id];
  const more = e.sources.length + siblings.length + links.length;

  return (
    <aside className={`tl-panel is-pinned${isFuture(e) ? ' is-future' : ''}${open ? ' is-expanded' : ''}`} aria-labelledby="tl-panel-title">
      <div className="tl-panel-top">
        <p className="tl-kicker">
          <span className="tl-pin-state">Épinglé</span>
          <span>{e.dateLabel}</span>
          <span style={{ color: w.accent }}>{w.name}</span>
        </p>
        <SheetToggle open={open} onToggle={() => setOpen((v) => !v)} />
      </div>
      <h2 id="tl-panel-title">{e.title}</h2>
      <p className="tl-ev">
        <EvidenceTag evidence={e.evidence} />
      </p>
      <p className="tl-hook">{e.hook}</p>
      {isFuture(e) && (
        <p className="tl-warn">
          <strong>Ceci n’est pas un fait.</strong> {EVIDENCE_HELP[e.evidence]}
        </p>
      )}
      <div className="tl-actions">
        <a className="btn-primary" href={href(`/expo/${e.id}`)} onClick={() => rememberOpen(e.id)}>
          Ouvrir l’exposition <span aria-hidden="true">→</span>
        </a>
        <button type="button" className="btn-line tl-resume" onClick={onClose} title="Échap">
          Reprendre la visite
        </button>
      </div>
      <p className={`tl-frag${restored ? ' is-restored' : ''}`}>
        <span className="tl-frag-mark" aria-hidden="true" />
        {restored ? 'Fragment restauré' : 'Fragment encore effacé : manipulez l’objet ou ouvrez l’exposition'}
      </p>

      {more > 0 && (
        <details className="tl-more">
          <summary>
            Sources et liens <span className="tl-count">{more}</span>
          </summary>
          <div className="tl-more-body">
            <div className="tl-sources">
              <p className="tl-label-sm">{isFuture(e) ? 'Sur quoi s’appuie ce scénario' : 'Sources'}</p>
              <ul>
                {e.sources.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noreferrer noopener">
                      {src.label}
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {siblings.length > 0 && (
              <div className="tl-siblings">
                <p className="tl-label-sm">Aussi en {e.year}</p>
                {siblings.map((s) => (
                  <Jump key={s.id} e={s} dir="none" onSelect={onSelect} />
                ))}
              </div>
            )}
            {links.map((connection) => {
              const other = exhibit(otherEnd(connection, e.id));
              if (!other) return null;
              const ow = worldOf(other.world);
              return (
                <div className="tl-rel" key={other.id}>
                  <p className="tl-label-sm">Lien · {connection.kind}</p>
                  <button type="button" className="tl-rel-go" onClick={() => onDetour({ year: other.year, id: other.id })}>
                    <span className="tl-rel-title">{other.title}</span>
                    <span className="tl-rel-meta">
                      {other.year} · <span style={{ color: ow.accent }}>{ow.name}</span>
                      <span className="tl-rel-arrow" aria-hidden="true">
                        {' '}
                        → s’y rendre
                      </span>
                    </span>
                  </button>
                  <p className="tl-rel-text">{connection.text}</p>
                </div>
              );
            })}
          </div>
        </details>
      )}
      <Foot discovered={discovered} />
    </aside>
  );
}

function Here({ pos, discovered, onSelect }: { pos: Position; discovered: Record<string, number>; onSelect: (s: Stop) => void }) {
  const [open, setOpen] = useState(false);
  const w = worldOf(pos.world);
  const here = exhibitsAt(pos);
  const { prev, next } = laneNeighbours(pos);
  const elsewhere = byYear(pos.year).filter((x) => x.world !== pos.world);
  const past = pos.year < YEAR_PIVOT;

  return (
    <aside className={`tl-panel is-here${open ? ' is-expanded' : ''}`} aria-labelledby="tl-panel-title">
      <div className="tl-panel-top">
        <p className="tl-kicker">
          <span>Vous êtes ici</span>
        </p>
        <SheetToggle open={open} onToggle={() => setOpen((v) => !v)} />
      </div>
      <h2 id="tl-panel-title">
        <span style={{ color: w.accent }}>{w.name}</span> · {pos.year}
      </h2>

      {pos.year === YEAR_PIVOT && (
        <>
          <p className="tl-hook">L’allée de 2026 traverse les six mondes. Jusqu’ici, tout a eu lieu ; au-delà, la frise ne décrit plus des faits mais des futurs possibles.</p>
          <div className="tl-actions">
            <a className="btn-line" href={href('/laboratoire')}>
              Laboratoire des possibles
            </a>
          </div>
        </>
      )}

      {here.length > 0 ? (
        <ul className="tl-here-list">
          {here.map((x) => (
            <li key={x.id}>
              <button type="button" className="tl-here-item" onClick={() => onSelect({ year: x.year, id: x.id })}>
                <span className="tl-here-title">{x.title}</span>
                <EvidenceTag evidence={x.evidence} compact />
                <span className="tl-here-cta">
                  Épingler et manipuler <span aria-hidden="true">↵</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        pos.year !== YEAR_PIVOT && (
          <p className="tl-help">
            <strong>Aucune salle ici en {pos.year}.</strong> {past ? 'Ce domaine ne présente pas de réussite documentée à cette date.' : 'Aucun scénario n’est daté ici. Le futur reste ouvert.'}
          </p>
        )
      )}

      {(prev || next) && (
        <div className="tl-near">
          <p className="tl-label-sm">Sur ce chemin</p>
          {prev && <Jump e={prev} dir="prev" onSelect={onSelect} />}
          {next && <Jump e={next} dir="next" onSelect={onSelect} />}
        </div>
      )}
      {elsewhere.length > 0 && (
        <div className="tl-siblings">
          <p className="tl-label-sm">Ailleurs en {pos.year}</p>
          {elsewhere.map((x) => (
            <button key={x.id} type="button" className="tl-jump" onClick={() => onSelect({ year: x.year, id: x.id })}>
              <span className="tl-jump-year" style={{ color: worldOf(x.world).accent }}>
                {worldOf(x.world).name}
              </span>{' '}
              {x.short}
            </button>
          ))}
        </div>
      )}
      <Foot discovered={discovered} />
    </aside>
  );
}
