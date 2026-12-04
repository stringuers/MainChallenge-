import { useEffect, useMemo, useState } from 'react';
import { CONNECTIONS, EXHIBITS, WORLDS, WORLD_INDEX, connectionId, connectionsOf, exhibit, isFuture, otherEnd, worldOf } from '../data';
import { EvidenceTag, Locator } from '../components/Evidence';
import { useDocumentTitle } from '../lib/hooks';
import { href, replaceSilently } from '../lib/router';
import { actions, useAtlas } from '../lib/store';

const C = 400;
const R = 250;

/**
 * TOUT EST LIÉ — graphe de découverte.
 * Les relations se révèlent de proche en proche ; chacune est justifiée en toutes lettres.
 */
export default function Graph({ id }: { id?: string }) {
  useDocumentTitle('Tout est lié');
  const { links: explored } = useAtlas();
  const order = useMemo(() => [...EXHIBITS].sort((a, b) => WORLD_INDEX[a.world] - WORLD_INDEX[b.world] || a.year - b.year), []);
  const initial = id && exhibit(id) ? id : 'alphafold';
  const [sel, setSel] = useState(initial);
  const [revealed, setRevealed] = useState<string[]>([initial]);

  useEffect(() => {
    setRevealed((r) => {
      const add = [sel, ...connectionsOf(sel).map((c) => otherEnd(c, sel))].filter((x) => !r.includes(x));
      return add.length ? [...r, ...add] : r;
    });
    replaceSilently(`/liens/${sel}`);
  }, [sel]);

  const pos = useMemo(() => {
    const p: Record<string, { x: number; y: number; a: number }> = {};
    order.forEach((e, i) => {
      const a = (i / order.length) * Math.PI * 2 - Math.PI / 2;
      p[e.id] = { x: C + Math.cos(a) * R, y: C + Math.sin(a) * R, a };
    });
    return p;
  }, [order]);

  const current = exhibit(sel)!;
  const mine = connectionsOf(sel);
  const follow = (cId: string, to: string) => {
    actions.exploreLink(cId);
    setSel(to);
  };

  return (
    <section className="graph">
      <header className="graph-head">
        <Locator items={['Tout est lié']} />
        <h1>
          Tout <em>est lié</em>
        </h1>
        <p>
          Le progrès n’est pas une suite d’inventions isolées. Choisissez une réussite : ses liens apparaissent, et de proche en proche le réseau se révèle. {revealed.length} réussites révélées sur {EXHIBITS.length}.
        </p>
      </header>

      <div className="graph-body">
        <div className="graph-stage">
          <svg viewBox="30 60 740 680" className="graph-svg" role="img" aria-label={`Graphe des liens entre réussites. Sélection : ${current.title}, ${mine.length} liens. Le détail est donné en texte à côté.`}>
            {/* arcs des six mondes */}
            {WORLDS.map((w) => {
              const ids = order.filter((e) => e.world === w.id);
              const a0 = pos[ids[0].id].a - 0.1;
              const a1 = pos[ids[ids.length - 1].id].a + 0.1;
              const rr = R - 26;
              const mid = (a0 + a1) / 2;
              return (
                <g key={w.id} className="g-world">
                  <path d={`M ${C + Math.cos(a0) * rr} ${C + Math.sin(a0) * rr} A ${rr} ${rr} 0 0 1 ${C + Math.cos(a1) * rr} ${C + Math.sin(a1) * rr}`} />
                  <text x={C + Math.cos(mid) * (rr - 22)} y={C + Math.sin(mid) * (rr - 22) + 4} textAnchor="middle">
                    {w.n}
                  </text>
                </g>
              );
            })}
            {CONNECTIONS.map((c) => {
              const both = revealed.includes(c.a) && revealed.includes(c.b);
              if (!both) return null;
              const A = pos[c.a];
              const B = pos[c.b];
              const active = c.a === sel || c.b === sel;
              return <path key={c.a + c.b} className={`g-edge${active ? ' is-active' : ''}${explored.includes(connectionId(c)) ? ' is-explored' : ''}`} d={`M ${A.x} ${A.y} Q ${((A.x + B.x) / 2) * 0.35 + C * 0.65} ${((A.y + B.y) / 2) * 0.35 + C * 0.65} ${B.x} ${B.y}`} />;
            })}
            {order.map((e) => {
              const p = pos[e.id];
              const shown = revealed.includes(e.id);
              const deg = (p.a * 180) / Math.PI;
              const flip = Math.cos(p.a) < 0;
              return (
                <g
                  key={e.id}
                  className={`g-node${shown ? ' is-shown' : ''}${e.id === sel ? ' is-sel' : ''}${isFuture(e) ? ' is-future' : ''}`}
                  onClick={() => setSel(e.id)}
                >
                  <circle cx={p.x} cy={p.y} r={e.id === sel ? 11 : shown ? 7 : 3.5} />
                  {shown && (
                    <text transform={`translate(${C + Math.cos(p.a) * (R + 18)} ${C + Math.sin(p.a) * (R + 18)}) rotate(${flip ? deg + 180 : deg})`} textAnchor={flip ? 'end' : 'start'} dy="4">
                      {e.short}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="graph-legend">
            <span className="gl gl-node" aria-hidden="true" /> réussite documentée
            <span className="gl gl-future" aria-hidden="true" /> futur possible
            <span className="gl gl-dot" aria-hidden="true" /> pas encore révélée
          </p>
        </div>

        <div className="graph-panel" aria-live="polite">
          <p className="gp-kicker">
            {current.year} · {worldOf(current.world).name}
          </p>
          <h2>{current.title}</h2>
          <p className="gp-meta">
            <EvidenceTag evidence={current.evidence} />
          </p>
          <p className="gp-hook">{current.hook}</p>
          <a className="btn-line" href={href(`/expo/${current.id}`)}>
            Ouvrir l’exposition
          </a>

          <h3>
            {mine.length} {mine.length > 1 ? 'liens' : 'lien'}
          </h3>
          <ul className="gp-links">
            {mine.map((c) => {
              const o = exhibit(otherEnd(c, sel))!;
              const cid = connectionId(c);
              return (
                <li key={cid} className={explored.includes(cid) ? 'is-explored' : ''}>
                  <p className="link-kind">{c.kind}</p>
                  <p className="link-text">{c.text}</p>
                  <button type="button" className="gp-follow" onClick={() => follow(cid, o.id)}>
                    <span>
                      {o.year} · {o.title}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <details className="gp-all">
            <summary>Choisir une autre réussite dans la liste</summary>
            <ul>
              {order.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => setSel(e.id)} aria-current={e.id === sel ? 'true' : undefined}>
                    {e.year} · {e.short} <span>({worldOf(e.world).name})</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
          <p className="ix-note">Les liens sont choisis et justifiés par les auteurs du musée. La mention en capitales indique leur nature : un lien n’est pas toujours une cause.</p>
        </div>
      </div>
    </section>
  );
}
