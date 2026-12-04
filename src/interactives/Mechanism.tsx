import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

interface Step {
  title: string;
  text: string;
}
interface Mech {
  label: string;
  steps: Step[];
  scene: (step: number) => ReactNode;
}

const show = (step: number, from: number, to = 99): CSSProperties => ({ opacity: step >= from && step <= to ? 1 : 0 });
const move = (x: number, y: number, extra = ''): CSSProperties => ({ transform: `translate(${x}px, ${y}px) ${extra}` });

function helix(x0: number, x1: number, phase: number, y = 205, amp = 17) {
  let d = '';
  for (let x = x0; x <= x1; x += 5) d += `${x === x0 ? 'M' : 'L'}${x} ${(y + Math.sin(x / 40 + phase) * amp).toFixed(1)} `;
  return d;
}
function rungs(x0: number, x1: number, y = 205, amp = 17) {
  const out: ReactNode[] = [];
  for (let x = x0 + 6; x < x1; x += 13) {
    const s = Math.sin(x / 40) * amp;
    out.push(<line key={x} x1={x} x2={x} y1={y + s} y2={y - s} />);
  }
  return out;
}

/* ——— CRISPR-Cas9 ——— */
function crispr(step: number) {
  const cut = step === 3 ? 13 : 0;
  return (
    <svg viewBox="0 0 640 340" className="mech-svg" aria-hidden="true">
      <g className="fx dna" style={move(-cut, 0)}>
        <path d={helix(30, 320, 0)} />
        <path d={helix(30, 320, Math.PI)} />
        <g className="rungs">{rungs(30, 320)}</g>
      </g>
      <g className="fx dna" style={move(cut, 0)}>
        <path d={helix(320, 610, 0)} />
        <path d={helix(320, 610, Math.PI)} />
        <g className="rungs">{rungs(320, 610)}</g>
      </g>
      <rect className="fx target" x="262" y="180" width="116" height="50" style={show(step, 0, 2)} />
      <text className="fx lab" x="320" y="258" textAnchor="middle" style={show(step, 0, 1)}>
        séquence cible
      </text>
      <path className="fx cas9" d="M225 190c0-52 42-86 95-86s98 30 98 82-40 92-96 92-97-36-97-88z" style={show(step, 2, 3)} />
      <text className="fx lab" x="320" y="92" textAnchor="middle" style={show(step, 2, 3)}>
        protéine Cas9
      </text>
      <g className="fx" style={{ ...show(step, 1, 3), ...move(0, step === 1 ? -74 : 0) }}>
        <path className="guide" d="M266 172h108c16 0 24-12 24-26s-12-24-26-18c-10 4-12 18-2 24" />
        <text className="lab lab-amber" x="420" y="128">
          ARN guide
        </text>
      </g>
      <text className="fx lab" x="392" y="246" style={show(step, 2, 2)}>
        PAM
      </text>
      <g className="fx cutmark" style={show(step, 3, 3)}>
        <line x1="320" y1="160" x2="320" y2="250" />
        <text className="lab lab-red" x="320" y="286" textAnchor="middle">
          coupure double brin
        </text>
      </g>
      <g className="fx" style={show(step, 4)}>
        <rect className="insert" x="300" y="184" width="40" height="42" />
        <text className="lab lab-amber" x="320" y="258" textAnchor="middle">
          séquence réparée ou réécrite
        </text>
      </g>
    </svg>
  );
}

/* ——— Vaccin à ARN messager ——— */
function mrna(step: number) {
  const inCell = step >= 2;
  const lipids = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return <circle key={i} cx={Math.cos(a) * 46} cy={Math.sin(a) * 46} r="6" />;
  });
  const spikes = [-0.95, -0.6, -0.25].map((a, i) => {
    const x = 440 + Math.cos(a) * 150;
    const y = 190 + Math.sin(a) * 150;
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`}>
        <path d="M0 0v-20M0-20l-8-9M0-20l8-9M0-20v-11" />
      </g>
    );
  });
  const antibodies = [
    [560, 52, 200],
    [610, 108, 235],
    [520, 16, 170],
  ].map(([x, y, r], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M0 0v-18M0-18l-10-12M0-18l10-12" />
    </g>
  ));
  return (
    <svg viewBox="0 0 640 340" className="mech-svg" aria-hidden="true">
      <g className="fx" style={show(step, 2)}>
        <circle className="cell" cx="440" cy="190" r="150" />
        <circle className="nucleus" cx="500" cy="240" r="46" />
        <text className="lab" x="500" y="244" textAnchor="middle">
          noyau
        </text>
        <text className="lab" x="330" y="322">
          cellule
        </text>
      </g>
      <g className="fx" style={move(inCell ? 380 : 150, inCell ? 150 : 170)}>
        <g className="fx lipids" style={show(step, 1, 1)}>
          {lipids}
        </g>
        <path className="fx guide" d="M-30 0c8-16 14 16 22 0s14 16 22 0 14 16 22 0" style={{ opacity: step >= 4 ? 0.18 : 1 }} />
        <g className="fx ribo" style={show(step, 2, 3)}>
          <ellipse cx="2" cy="-9" rx="22" ry="13" />
          <ellipse cx="2" cy="10" rx="15" ry="9" />
        </g>
        <text className="fx lab lab-amber" x="0" y="-70" textAnchor="middle" style={show(step, 0, 1)}>
          ARN messager
        </text>
        <text className="fx lab" x="0" y="80" textAnchor="middle" style={show(step, 1, 1)}>
          nanoparticule de lipides
        </text>
        <text className="fx lab" x="0" y="46" textAnchor="middle" style={show(step, 2, 3)}>
          ribosome
        </text>
        <text className="fx lab" x="0" y="34" textAnchor="middle" style={show(step, 4)}>
          ARNm dégradé
        </text>
      </g>
      <g className="fx spike" style={show(step, 3)}>
        {spikes}
        <text className="lab lab-red" x="560" y="150">
          protéine Spike
        </text>
      </g>
      <g className="fx antibody" style={show(step, 4)}>
        {antibodies}
        <text className="lab lab-amber" x="540" y="14" textAnchor="middle">
          anticorps
        </text>
      </g>
    </svg>
  );
}

/* ——— Cellules iPS ——— */
function ips(step: number) {
  const round = step >= 2;
  const factors = ['Oct3/4', 'Sox2', 'Klf4', 'c-Myc'];
  return (
    <svg viewBox="0 0 640 340" className="mech-svg" aria-hidden="true">
      <g style={move(step >= 3 ? 170 : 320, 170)} className="fx">
        <ellipse className="fx cell" rx="130" ry="36" style={{ transform: round ? 'scale(0.55, 1.9)' : 'scale(1, 1)' }} />
        <circle className="nucleus" r="24" />
        {factors.map((f, i) => {
          const a = (i / 4) * Math.PI * 2 + 0.6;
          const far = step < 1;
          const inside = step >= 1;
          return (
            <g key={f} className="fx" style={{ ...show(step, 1, 2), ...move(inside ? Math.cos(a) * 11 : Math.cos(a) * 150, inside ? Math.sin(a) * 11 : Math.sin(a) * 110) }}>
              <circle className="factor" r="6" />
              {!far && step === 1 && (
                <text className="lab lab-amber" x={Math.cos(a) * 70} y={Math.sin(a) * 62 + 4} textAnchor="middle">
                  {f}
                </text>
              )}
            </g>
          );
        })}
        <text className="fx lab" y="96" textAnchor="middle" style={show(step, 0, 0)}>
          fibroblaste (cellule de peau)
        </text>
        <text className="fx lab lab-amber" y="96" textAnchor="middle" style={show(step, 2)}>
          cellule iPS
        </text>
      </g>
      <g className="fx" style={show(step, 3)}>
        {[
          [90, 'neurone'],
          [170, 'cellule du cœur'],
          [250, 'cellule sanguine'],
        ].map(([y, label], i) => (
          <g key={i}>
            <path className="arrow" d={`M262 170 C 340 170, 360 ${y}, 430 ${y}`} />
            {i === 0 && <path className="dna" d="M470 90m-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0M484 90h46M530 90l14-12M530 90l14 12M456 90l-16-10M456 90l-16 10" />}
            {i === 1 && <rect className="cell" x="452" y="150" width="62" height="40" rx="10" />}
            {i === 2 && <circle className="cell" cx="482" cy="250" r="22" />}
            <text className="lab" x="556" y={(y as number) + 4}>
              {label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

const DATA: Record<string, Mech> = {
  crispr: {
    label: 'Mécanisme de CRISPR-Cas9 en cinq étapes',
    scene: crispr,
    steps: [
      { title: 'L’ADN cible', text: 'Une séquence d’une vingtaine de lettres à modifier, quelque part parmi les milliards que compte un génome.' },
      { title: 'L’ARN guide', text: 'On synthétise un court ARN dont la séquence est complémentaire de la cible : c’est l’adresse.' },
      { title: 'Cas9 se fixe', text: 'La protéine Cas9, chargée de son guide, parcourt l’ADN et s’arrête là où le guide s’apparie, à côté d’un court motif appelé PAM.' },
      { title: 'La coupure', text: 'Cas9 coupe les deux brins de l’ADN à cet endroit précis.' },
      { title: 'La réparation', text: 'La cellule répare la cassure. Selon le mécanisme mobilisé, le gène est inactivé ou réécrit à partir d’un modèle fourni.' },
    ],
  },
  mrna: {
    label: 'Fonctionnement d’un vaccin à ARN messager en cinq étapes',
    scene: mrna,
    steps: [
      { title: 'Le message', text: 'Un ARN messager : la recette d’une seule protéine du virus, la protéine Spike. Il ne contient pas le virus.' },
      { title: 'L’enveloppe', text: 'L’ARNm est fragile. Une nanoparticule de lipides le protège et l’aide à entrer dans les cellules.' },
      { title: 'La lecture', text: 'Dans la cellule, les ribosomes lisent le message et assemblent la protéine. L’ARNm n’entre pas dans le noyau et ne modifie pas l’ADN.' },
      { title: 'La présentation', text: 'La protéine Spike est exposée à la surface de la cellule, où le système immunitaire la repère.' },
      { title: 'La mémoire', text: 'L’organisme produit des anticorps et des cellules mémoire. L’ARNm, lui, est dégradé en quelques jours.' },
    ],
  },
  ips: {
    label: 'Reprogrammation d’une cellule en quatre étapes',
    scene: ips,
    steps: [
      { title: 'Une cellule adulte', text: 'Un fibroblaste, cellule de la peau : spécialisée, elle le reste normalement toute sa vie.' },
      { title: 'Quatre facteurs', text: 'On y introduit quatre gènes : Oct3/4, Sox2, Klf4 et c-Myc.' },
      { title: 'La reprogrammation', text: 'En quelques semaines, une petite fraction des cellules perd son identité d’origine.' },
      { title: 'La pluripotence', text: 'La cellule iPS peut de nouveau donner naissance à tous les types cellulaires : neurone, cellule du cœur, cellule sanguine…' },
    ],
  },
};

/** Archétype « couches scientifiques » : on dévoile un mécanisme étape par étape. */
export function Mechanism({ id, onEngage }: { id: string; onEngage: () => void }) {
  const data = DATA[id];
  const [step, setStep] = useState(0);
  if (!data) return null;
  const last = data.steps.length - 1;
  const to = (n: number) => {
    const next = Math.max(0, Math.min(last, n));
    setStep(next);
    if (next >= 2) onEngage();
  };
  return (
    <div className="ix ix-mech">
      <div className="ix-stage" role="img" aria-label={`${data.label}. Étape ${step + 1} : ${data.steps[step].title}. ${data.steps[step].text}`}>
        {data.scene(step)}
      </div>
      <div className="ix-panel">
        <ol className="mech-steps">
          {data.steps.map((s, i) => (
            <li key={s.title}>
              <button type="button" onClick={() => to(i)} aria-current={i === step ? 'step' : undefined}>
                <span className="mech-n">{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
        <div className="mech-text" aria-live="polite">
          <h3>{data.steps[step].title}</h3>
          <p>{data.steps[step].text}</p>
        </div>
        <div className="ix-controls">
          <button type="button" className="btn-line" onClick={() => to(step - 1)} disabled={step === 0}>
            ← Étape précédente
          </button>
          <button type="button" className="btn-primary" onClick={() => to(step + 1)} disabled={step === last}>
            Étape suivante →
          </button>
        </div>
        <p className="ix-note">Schéma de principe, simplifié et non à l’échelle.</p>
      </div>
    </div>
  );
}
