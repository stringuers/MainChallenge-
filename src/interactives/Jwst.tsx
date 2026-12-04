import { Component, Suspense, lazy, useState } from 'react';
import type { ReactNode } from 'react';
import { use3D, useReducedMotion } from '../lib/hooks';

const Scene = lazy(() => import('./JwstScene'));

const PARTS = [
  {
    id: 'primary',
    name: 'Miroir primaire',
    text: 'Dix-huit segments hexagonaux en béryllium, recouverts d’une très fine couche d’or qui réfléchit particulièrement bien l’infrarouge. Assemblés, ils forment un miroir de 6,5 mètres.',
  },
  {
    id: 'secondary',
    name: 'Miroir secondaire',
    text: 'Porté par trois bras dépliés dans l’espace, il renvoie la lumière collectée vers les instruments, à travers l’ouverture au centre du miroir primaire.',
  },
  {
    id: 'shield',
    name: 'Bouclier thermique',
    text: 'Cinq couches d’un film plus fin qu’un cheveu, sur une surface comparable à un court de tennis. Côté Soleil, il fait chaud ; côté télescope, la température descend vers −230 °C.',
  },
  {
    id: 'isim',
    name: 'Module d’instruments',
    text: 'Derrière le miroir, quatre instruments scientifiques — NIRCam, NIRSpec, MIRI et FGS/NIRISS — réalisent images et spectres dans l’infrarouge.',
  },
  {
    id: 'bus',
    name: 'Plateforme et panneau solaire',
    text: 'Côté chaud, sous le bouclier : l’ordinateur de bord, la propulsion, les communications avec la Terre et le panneau solaire qui alimente l’ensemble.',
  },
];

/** Orientation de consultation [inclinaison, rotation] par composant. */
const VIEWS: Record<string, [number, number]> = {
  primary: [0.12, -0.35],
  secondary: [0.1, -1.2],
  shield: [0.75, -0.6],
  isim: [0.2, 2.5],
  bus: [-0.75, -0.7],
};

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Représentation SVG équivalente : mêmes composants, même sélection, sans WebGL. */
function Flat({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const s = 26;
  const hexes: [number, number][] = [];
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d >= 1 && d <= 2) hexes.push([s * Math.sqrt(3) * (q + r / 2), s * 1.5 * r]);
    }
  const hex = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 2;
      return `${(cx + Math.cos(a) * s * 0.94).toFixed(1)},${(cy + Math.sin(a) * s * 0.94).toFixed(1)}`;
    }).join(' ');
  const cls = (id: string) => `jw-part jw-${id}${selected && selected !== id ? ' is-dim' : ''}${selected === id ? ' is-on' : ''}`;
  return (
    <svg viewBox="0 0 600 420" className="jwst-flat" aria-hidden="true">
      <g className={cls('shield')} onClick={() => onSelect('shield')}>
        {[0, 1, 2, 3, 4].map((k) => (
          <path key={k} d={`M${70 + k * 9} ${318 + k * 7} L${190 + k * 5} ${276 + k * 7} L${430 - k * 5} ${276 + k * 7} L${530 - k * 9} ${318 + k * 7} L${420 - k * 5} ${346 + k * 7} L${180 + k * 5} ${346 + k * 7} Z`} />
        ))}
      </g>
      <g className={cls('bus')} onClick={() => onSelect('bus')}>
        <rect x="262" y="372" width="76" height="34" />
        <path d="M338 392 L470 410 L470 418 L338 404 Z" />
      </g>
      <g className={cls('isim')} onClick={() => onSelect('isim')}>
        <rect x="244" y="118" width="112" height="120" />
        <rect x="286" y="238" width="28" height="46" />
      </g>
      <g className={cls('primary')} transform="translate(300 160)" onClick={() => onSelect('primary')}>
        {hexes.map(([x, y], i) => (
          <polygon key={i} points={hex(x, y)} />
        ))}
      </g>
      <g className={cls('secondary')} onClick={() => onSelect('secondary')}>
        <line x1="300" y1="92" x2="424" y2="60" />
        <line x1="238" y1="210" x2="424" y2="60" />
        <line x1="362" y1="210" x2="424" y2="60" />
        <circle cx="424" cy="60" r="13" />
      </g>
    </svg>
  );
}

/** Archétype « L'objet scientifique » : on fait tourner le télescope et on inspecte ses composants. */
export function Jwst({ onEngage }: { onEngage: () => void }) {
  const three = use3D();
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const part = PARTS.find((p) => p.id === selected);

  const select = (id: string) => {
    setSelected((cur) => (cur === id ? null : id));
    setSeen((sn) => {
      const next = sn.includes(id) ? sn : [...sn, id];
      if (next.length >= 2) onEngage();
      return next;
    });
  };

  const flat = <Flat selected={selected} onSelect={select} />;
  return (
    <div className="ix ix-jwst">
      <div className="ix-stage ix-stage-tall" role="img" aria-label={`Modèle simplifié du télescope spatial James Webb. ${part ? `${part.name} : ${part.text}` : 'Aucun composant sélectionné.'}`}>
        {three ? (
          <Guard fallback={flat}>
            <Suspense fallback={<p className="obs-loading">Chargement du modèle…</p>}>
              <Scene selected={selected} onSelect={select} reduced={reduced} views={VIEWS} />
            </Suspense>
          </Guard>
        ) : (
          flat
        )}
      </div>
      <div className="ix-panel">
        <p className="ix-intro">{three ? 'Faites tourner le télescope en le faisant glisser, puis choisissez un composant.' : 'Choisissez un composant pour l’isoler sur le schéma.'}</p>
        <ul className="jwst-parts">
          {PARTS.map((p, i) => (
            <li key={p.id}>
              <button type="button" onClick={() => select(p.id)} aria-pressed={selected === p.id}>
                <span className="mech-n">{String(i + 1).padStart(2, '0')}</span>
                {p.name}
                {seen.includes(p.id) && <span className="jwst-seen" aria-label="déjà consulté">·</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="mech-text" aria-live="polite">
          {part ? (
            <>
              <h3>{part.name}</h3>
              <p>{part.text}</p>
            </>
          ) : (
            <p>Cinq grands ensembles composent l’observatoire. Sélectionnez-en un pour le mettre en évidence.</p>
          )}
        </div>
        {selected && (
          <button type="button" className="btn-line" onClick={() => setSelected(null)}>
            Voir l’observatoire entier
          </button>
        )}
        <p className="ix-note">Modèle procédural original, simplifié et non à l’échelle exacte.</p>
      </div>
    </div>
  );
}
