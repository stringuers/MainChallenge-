import { useId, useState } from 'react';

const STEPS = [
  { label: 'Une seule antenne', text: 'Avec un seul radiotélescope, M87* n’est qu’un point flou : l’objet est bien trop petit dans le ciel.' },
  { label: 'Quelques antennes proches', text: 'En combinant des antennes distantes, on obtient la finesse d’un télescope aussi grand que la distance qui les sépare.' },
  { label: 'Un réseau continental', text: 'Une forme apparaît, mais elle reste ambiguë : anneau, tache, croissant ?' },
  { label: 'Un réseau de la taille de la Terre', text: 'Huit radiotélescopes sur six sites, synchronisés par des horloges atomiques : l’ombre se détache au centre d’un anneau de lumière.' },
];

const NOTES = [
  { x: 200, y: 200, tx: 330, ty: 60, title: 'L’ombre', text: 'La lumière qui passe trop près est capturée.' },
  { x: 200, y: 292, tx: 318, ty: 340, title: 'Le côté brillant', text: 'La matière qui se dirige vers nous paraît plus lumineuse.' },
  { x: 120, y: 150, tx: 60, ty: 44, title: 'L’anneau', text: 'De la lumière déviée par la gravité du trou noir.' },
];

/**
 * « Révélation matérielle » : plus le télescope virtuel est grand, plus l'image est fine.
 * L'anneau est une ILLUSTRATION générée par le musée, pas l'image publiée par l'EHT.
 */
export function Ring({ onEngage }: { onEngage: () => void }) {
  const [res, setRes] = useState(0);
  const [notes, setNotes] = useState(false);
  const uid = useId().replace(/:/g, '');
  const blur = [34, 20, 10, 3.2][res];
  const step = STEPS[res];

  return (
    <div className="ix ix-ring">
      <div className="ix-stage">
        <svg viewBox="0 0 400 400" className="ring-svg" role="img" aria-label={`Illustration d’un anneau lumineux autour d’une ombre, plus ou moins floue. ${step.label} : ${step.text}`}>
          <defs>
            <filter id={`b-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
            <linearGradient id={`r-${uid}`} x1="0.2" y1="0" x2="0.6" y2="1">
              <stop offset="0" stopColor="#6b2f18" />
              <stop offset="0.5" stopColor="#c9703a" />
              <stop offset="1" stopColor="#ffe2b0" />
            </linearGradient>
          </defs>
          <g filter={`url(#b-${uid})`} className="ring-img">
            <circle cx="200" cy="200" r="96" fill="none" stroke={`url(#r-${uid})`} strokeWidth="50" />
            <path d="M118 250a96 96 0 0 0 164 0" fill="none" stroke="#fff1d0" strokeWidth="26" strokeLinecap="round" opacity="0.75" />
          </g>
          {notes && res === 3 && (
            <g className="ring-notes">
              {NOTES.map((n) => (
                <g key={n.title}>
                  <line x1={n.x} y1={n.y} x2={n.tx} y2={n.ty} />
                  <circle cx={n.x} cy={n.y} r="3.5" />
                  <text x={n.tx} y={n.ty - 6} textAnchor={n.tx < 200 ? 'start' : 'end'} className="lab lab-amber">
                    {n.title}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>
      <div className="ix-panel">
        <p className="ix-intro">Agrandissez le télescope virtuel pour faire apparaître l’ombre.</p>
        <label className="ix-range">
          <span>Taille du télescope virtuel</span>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={res}
            onChange={(e) => {
              const v = Number(e.target.value);
              setRes(v);
              if (v === 3) onEngage();
            }}
            aria-valuetext={step.label}
          />
          <span className="ix-range-ends">
            <span>une antenne</span>
            <span>la Terre entière</span>
          </span>
        </label>
        <div className="mech-text" aria-live="polite">
          <h3>{step.label}</h3>
          <p>{step.text}</p>
        </div>
        <label className="ix-check">
          <input type="checkbox" checked={notes} onChange={(e) => setNotes(e.target.checked)} disabled={res < 3} />
          <span>Afficher les annotations {res < 3 && '(disponibles à la résolution maximale)'}</span>
        </label>
        {notes && res === 3 && (
          <dl className="ring-dl">
            {NOTES.map((n) => (
              <div key={n.title}>
                <dt>{n.title}</dt>
                <dd>{n.text}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="ix-note">Illustration originale du principe. Ce n’est pas l’image publiée par la collaboration EHT.</p>
      </div>
    </div>
  );
}
