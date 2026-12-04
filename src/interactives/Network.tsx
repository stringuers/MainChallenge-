import { useState } from 'react';

/**
 * Un réseau de neurones miniature dont on peut tout lire.
 * Entrée : quatre pixels (2 × 2). Couche cachée : quatre détecteurs de paires.
 * Sortie : « ligne horizontale » ou « ligne verticale ».
 * Les poids sont fixés à la main ; un vrai réseau les apprend à partir d'exemples.
 */
const HIDDEN: { label: string; from: number[] }[] = [
  { label: 'paire du haut', from: [0, 1] },
  { label: 'paire du bas', from: [2, 3] },
  { label: 'paire de gauche', from: [0, 2] },
  { label: 'paire de droite', from: [1, 3] },
];
const OUT = [
  { label: 'Ligne horizontale', from: [0, 1] },
  { label: 'Ligne verticale', from: [2, 3] },
];
const relu = (x: number) => Math.max(0, x);

export function Network({ onEngage }: { onEngage: () => void }) {
  const [px, setPx] = useState([1, 1, 0, 0]);
  const [touched, setTouched] = useState(0);

  const hidden = HIDDEN.map((h) => relu(px[h.from[0]] + px[h.from[1]] - 1));
  const out = OUT.map((o) => hidden[o.from[0]] + hidden[o.from[1]]);
  const verdict =
    out[0] === 0 && out[1] === 0
      ? 'Aucune ligne détectée : aucun détecteur de paire ne s’active.'
      : out[0] > 0 && out[1] > 0
        ? 'Le réseau hésite : il voit à la fois des lignes horizontales et verticales.'
        : out[0] > 0
          ? 'Le réseau reconnaît une ligne horizontale.'
          : 'Le réseau reconnaît une ligne verticale.';

  const toggle = (i: number) => {
    setPx((p) => p.map((v, j) => (j === i ? 1 - v : v)));
    setTouched((t) => {
      if (t + 1 >= 2) onEngage();
      return t + 1;
    });
  };

  const X = [70, 300, 530];
  const yIn = (i: number) => 50 + i * 80;
  const yHid = (i: number) => 50 + i * 80;
  const yOut = (i: number) => 130 + i * 80;

  return (
    <div className="ix ix-net">
      <div className="ix-stage">
        <svg viewBox="0 0 600 340" className="net-svg" role="img" aria-label={`Réseau de neurones miniature. ${verdict}`}>
          {HIDDEN.map((h, j) =>
            h.from.map((i) => (
              <line key={`${i}-${j}`} className={`net-edge${px[i] ? ' is-on' : ''}${hidden[j] ? ' is-strong' : ''}`} x1={X[0] + 16} y1={yIn(i)} x2={X[1] - 16} y2={yHid(j)} />
            )),
          )}
          {OUT.map((o, k) => o.from.map((j) => <line key={`${j}-${k}`} className={`net-edge${hidden[j] ? ' is-on is-strong' : ''}`} x1={X[1] + 16} y1={yHid(j)} x2={X[2] - 16} y2={yOut(k)} />))}
          {px.map((v, i) => (
            <g key={i} className={`net-node${v ? ' is-on' : ''}`}>
              <circle cx={X[0]} cy={yIn(i)} r="15" />
              <text x={X[0] - 26} y={yIn(i) + 4} textAnchor="end" className="lab">
                pixel {i + 1}
              </text>
            </g>
          ))}
          {hidden.map((v, j) => (
            <g key={j} className={`net-node${v ? ' is-on' : ''}`}>
              <circle cx={X[1]} cy={yHid(j)} r="15" />
              <text x={X[1]} y={yHid(j) + 33} textAnchor="middle" className="lab">
                {HIDDEN[j].label}
              </text>
            </g>
          ))}
          {out.map((v, k) => (
            <g key={k} className={`net-node${v ? ' is-on' : ''}`}>
              <circle cx={X[2]} cy={yOut(k)} r="18" />
              <text x={X[2]} y={yOut(k) + 38} textAnchor="middle" className="lab">
                {OUT[k].label}
              </text>
              <text x={X[2]} y={yOut(k) + 5} textAnchor="middle" className="net-val">
                {v}
              </text>
            </g>
          ))}
          <text className="lab" x={X[0]} y="332" textAnchor="middle">
            entrée
          </text>
          <text className="lab" x={X[1]} y="16" textAnchor="middle">
            couche cachée
          </text>
          <text className="lab" x={X[2]} y="332" textAnchor="middle">
            sortie
          </text>
        </svg>
      </div>
      <div className="ix-panel">
        <p className="ix-intro">Allumez ou éteignez les quatre pixels et suivez l’information à travers le réseau.</p>
        <div className="net-pixels" role="group" aria-label="Image d’entrée de deux pixels sur deux">
          {px.map((v, i) => (
            <button key={i} type="button" className={v ? 'is-on' : ''} onClick={() => toggle(i)} aria-pressed={!!v}>
              <span className="sr-only">
                Pixel {i + 1} ({['en haut à gauche', 'en haut à droite', 'en bas à gauche', 'en bas à droite'][i]}) : {v ? 'allumé' : 'éteint'}
              </span>
            </button>
          ))}
        </div>
        <div className="mech-text" aria-live="polite">
          <h3>Ce que le réseau conclut</h3>
          <p>{verdict}</p>
        </div>
        <p className="ix-explain">
          Chaque neurone caché ne s’active que si ses deux pixels sont allumés. La sortie additionne ce que voient ces détecteurs. Le réseau de 2012 fonctionne sur le même principe, avec 60 millions de poids appris au lieu de quelques-uns fixés à la main.
        </p>
        <p className="ix-note">Démonstration pédagogique : poids choisis à la main, aucun apprentissage.</p>
      </div>
    </div>
  );
}
