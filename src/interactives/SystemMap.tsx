import { useEffect, useState } from 'react';
import { useReducedMotion } from '../lib/hooks';

interface Node {
  id: string;
  label: string;
  text: string;
  x: number;
  y: number;
  kind?: 'brake';
}
interface Sys {
  label: string;
  intro: string;
  nodes: Node[];
  /** [de, vers, type] — 'brake' : freine au lieu d'alimenter. */
  edges: [string, string, ('flow' | 'brake' | 'loop')?][];
  order: string[];
  note: string;
}

const DATA: Record<string, Sys> = {
  seedvault: {
    label: 'Le circuit de sauvegarde des semences',
    intro: 'Suivez une graine, de sa banque de gènes d’origine jusqu’à la montagne — et son retour en cas de crise.',
    nodes: [
      { id: 'banques', label: 'Banques de gènes', x: 90, y: 80, text: 'Des collections réparties dans le monde entier conservent la diversité des plantes cultivées : blés, riz, haricots, sorghos…' },
      { id: 'doubles', label: 'Doubles scellés', x: 300, y: 80, text: 'Chaque banque prépare des doubles de ses semences, scellés dans des boîtes dont elle reste propriétaire.' },
      { id: 'svalbard', label: 'Réserve du Svalbard', x: 510, y: 80, text: 'Les boîtes sont entreposées à −18 °C, au cœur de la montagne. Seul le déposant peut les récupérer.' },
      { id: 'crise', label: 'Crise', x: 90, y: 270, text: 'Guerre, catastrophe, panne, manque de moyens : une collection d’origine devient inaccessible ou disparaît.' },
      { id: 'retrait', label: 'Retrait', x: 300, y: 270, text: 'Le déposant récupère ses doubles et les remet en culture pour reconstituer sa collection — comme l’ICARDA à partir de 2015.' },
      { id: 'retour', label: 'Nouveau dépôt', x: 510, y: 270, text: 'Une fois multipliées, les semences sont renvoyées au Svalbard. Le cycle peut recommencer.' },
    ],
    edges: [
      ['banques', 'doubles'],
      ['doubles', 'svalbard'],
      ['banques', 'crise', 'brake'],
      ['crise', 'retrait'],
      ['svalbard', 'retrait'],
      ['retrait', 'retour'],
      ['retour', 'svalbard', 'loop'],
    ],
    order: ['banques', 'doubles', 'svalbard', 'crise', 'retrait', 'retour'],
    note: 'Schéma de principe. Le retrait de 2015 est documenté par la Réserve et le Crop Trust.',
  },
  paris: {
    label: 'Le cycle de l’Accord de Paris',
    intro: 'L’accord ne fixe pas les efforts de chacun : il installe une boucle qui doit, tour après tour, relever l’ambition.',
    nodes: [
      { id: 'cdn', label: 'Contributions nationales', x: 300, y: 56, text: 'Chaque pays fixe ses propres objectifs : sa « contribution déterminée au niveau national ».' },
      { id: 'action', label: 'Mise en œuvre', x: 510, y: 150, text: 'Lois, investissements, changements concrets. L’accord ne dit pas comment faire : chaque pays choisit.' },
      { id: 'transparence', label: 'Transparence', x: 430, y: 290, text: 'Les pays rendent compte de leurs émissions et de leurs progrès selon des règles communes.' },
      { id: 'bilan', label: 'Bilan mondial', x: 170, y: 290, text: 'Tous les cinq ans, on mesure l’écart entre l’effort collectif et les objectifs. Le premier bilan s’est conclu en 2023.' },
      { id: 'ambition', label: 'Ambition relevée', x: 90, y: 150, text: 'Chaque nouvelle contribution doit aller plus loin que la précédente. Rien ne l’y contraint, sinon le regard des autres.' },
    ],
    edges: [
      ['cdn', 'action'],
      ['action', 'transparence'],
      ['transparence', 'bilan'],
      ['bilan', 'ambition'],
      ['ambition', 'cdn', 'loop'],
    ],
    order: ['cdn', 'action', 'transparence', 'bilan', 'ambition'],
    note: 'Schéma du mécanisme prévu par l’accord. Il décrit une procédure, pas des résultats.',
  },
  ozone: {
    label: 'De l’aérosol au trou d’ozone, et le frein du Protocole',
    intro: 'Une chaîne de causes, et l’endroit précis où un traité est venu la freiner.',
    nodes: [
      { id: 'cfc', label: 'CFC émis', x: 90, y: 90, text: 'Des gaz utilisés dans les réfrigérateurs et les aérosols, très stables, s’accumulent dans l’atmosphère.' },
      { id: 'strato', label: 'Stratosphère', x: 300, y: 90, text: 'En altitude, les ultraviolets décomposent ces gaz et libèrent du chlore.' },
      { id: 'chlore', label: 'Chlore actif', x: 510, y: 90, text: 'Un seul atome de chlore peut détruire de très nombreuses molécules d’ozone avant d’être neutralisé.' },
      { id: 'ozone', label: 'Ozone aminci', x: 510, y: 270, text: 'La couche d’ozone s’amincit ; un trou saisonnier s’ouvre au-dessus de l’Antarctique.' },
      { id: 'uv', label: 'UV au sol', x: 300, y: 270, text: 'Davantage d’ultraviolets nocifs atteignent la surface.' },
      { id: 'protocole', label: 'Protocole de Montréal', x: 90, y: 270, kind: 'brake', text: '1987 : les États s’engagent à éliminer ces gaz. Les émissions chutent ; le chlore diminue lentement, car ces gaz persistent des décennies.' },
    ],
    edges: [
      ['cfc', 'strato'],
      ['strato', 'chlore'],
      ['chlore', 'ozone'],
      ['ozone', 'uv'],
      ['protocole', 'cfc', 'brake'],
    ],
    order: ['cfc', 'strato', 'chlore', 'ozone', 'uv', 'protocole'],
    note: 'Schéma qualitatif de la chaîne chimique. Les délais réels se comptent en décennies.',
  },
};

/** Archétype « Le système » : des composants, leurs relations, et un flux que l'on suit. */
export function SystemMap({ id, onEngage }: { id: string; onEngage: () => void }) {
  const data = DATA[id];
  const reduced = useReducedMotion();
  const [sel, setSel] = useState<string>(data?.order[0] ?? '');
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);

  useEffect(() => {
    if (!playing || !data) return;
    const t = window.setTimeout(() => {
      const i = data.order.indexOf(sel);
      if (i >= data.order.length - 1) setPlaying(false);
      else pick(data.order[i + 1]);
    }, 2400);
    return () => window.clearTimeout(t);
  }, [playing, sel]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return null;
  const byId = Object.fromEntries(data.nodes.map((n) => [n.id, n]));
  const current = byId[sel];

  function pick(nid: string) {
    setSel(nid);
    setSeen((s) => {
      const next = s.includes(nid) ? s : [...s, nid];
      if (next.length >= 3) onEngage();
      return next;
    });
  }

  return (
    <div className="ix ix-system">
      <div className="ix-stage">
        <svg viewBox="0 0 600 340" className="sys-svg" aria-hidden="true">
          <defs>
            <marker id={`arr-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="currentColor" />
            </marker>
          </defs>
          {data.edges.map(([a, b, type]) => {
            const A = byId[a];
            const B = byId[b];
            const dx = B.x - A.x;
            const dy = B.y - A.y;
            const len = Math.hypot(dx, dy);
            const pad = 52;
            const x1 = A.x + (dx / len) * pad;
            const y1 = A.y + (dy / len) * (pad * 0.6);
            const x2 = B.x - (dx / len) * pad;
            const y2 = B.y - (dy / len) * (pad * 0.6);
            const active = sel === a || sel === b;
            return (
              <line
                key={a + b}
                className={`sys-edge${type === 'brake' ? ' is-brake' : ''}${active ? ' is-active' : ''}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                markerEnd={type === 'brake' ? undefined : `url(#arr-${id})`}
              />
            );
          })}
          {data.nodes.map((n) => (
            <g key={n.id} className={`sys-node${sel === n.id ? ' is-on' : ''}${seen.includes(n.id) ? ' is-seen' : ''}${n.kind === 'brake' ? ' is-brake' : ''}`} transform={`translate(${n.x} ${n.y})`} onClick={() => pick(n.id)}>
              <rect x="-78" y="-24" width="156" height="48" />
              <text textAnchor="middle" y="5">
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className="ix-panel">
        <p className="ix-intro">{data.intro}</p>
        <ol className="sys-list" aria-label={data.label}>
          {data.order.map((nid, i) => (
            <li key={nid}>
              <button type="button" onClick={() => { setPlaying(false); pick(nid); }} aria-current={sel === nid ? 'step' : undefined}>
                <span className="mech-n">{String(i + 1).padStart(2, '0')}</span>
                {byId[nid].label}
                {byId[nid].kind === 'brake' && <span className="sys-tag">frein</span>}
              </button>
            </li>
          ))}
        </ol>
        <div className="mech-text" aria-live="polite">
          <h3>{current.label}</h3>
          <p>{current.text}</p>
        </div>
        <div className="ix-controls">
          {!reduced && (
            <button type="button" className="btn-primary" onClick={() => { if (!playing) pick(data.order[0]); setPlaying((p) => !p); }} aria-pressed={playing}>
              {playing ? 'Arrêter' : 'Suivre le flux'}
            </button>
          )}
          <span className="ix-legend">
            <span className="lg-arrow" aria-hidden="true">→</span> alimente
            <span className="lg-brake" aria-hidden="true">┄</span> freine
          </span>
        </div>
        <p className="ix-note">{data.note}</p>
      </div>
    </div>
  );
}
