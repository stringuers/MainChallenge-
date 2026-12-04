import { useId, useMemo, useState } from 'react';
import { EvidenceTag } from '../components/Evidence';

/**
 * « Que pourrait montrer un spectre ? » — archétype de la question ouverte.
 * Le visiteur choisit une cible et accumule des transits : le bruit diminue comme 1/√n,
 * les bandes moléculaires émergent… ou pas. Le verdict reste toujours prudent.
 *
 * Spectres SIMULÉS, cibles IMAGINAIRES inspirées de grandes familles de planètes étudiées.
 * Positions approximatives des bandes : O₂ 0,76 µm ; H₂O 1,4 / 1,9 / 2,7 µm ; CH₄ 1,7 / 2,3 / 3,3 µm ; CO₂ 4,3 µm.
 */

type Mol = 'H2O' | 'CO2' | 'CH4' | 'O2';
interface Feature {
  mol: Mol;
  at: number;
  amp: number;
  w: number;
}
export interface Target {
  id: string;
  name: string;
  blurb: string;
  features: Feature[];
  haze: number;
  verdict: string;
}

export const MOL_LABEL: Record<Mol, string> = { H2O: 'H₂O', CO2: 'CO₂', CH4: 'CH₄', O2: 'O₂' };
const MOL_NAME: Record<Mol, string> = { H2O: 'eau', CO2: 'dioxyde de carbone', CH4: 'méthane', O2: 'dioxygène' };

export const TARGETS: Target[] = [
  {
    id: 'nu',
    name: 'Monde rocheux nu',
    blurb: 'Une planète rocheuse qui aurait perdu son atmosphère.',
    features: [],
    haze: 0,
    verdict: 'Spectre plat : aucune atmosphère détectée. Ou bien des nuages élevés la cachent. Rien à interpréter ici, et l’absence de signal ne dit rien de définitif.',
  },
  {
    id: 'tempere',
    name: 'Monde tempéré',
    blurb: 'Une planète rocheuse qui pourrait abriter un océan.',
    features: [
      { mol: 'O2', at: 0.76, amp: 0.36, w: 0.05 },
      { mol: 'H2O', at: 1.4, amp: 0.85, w: 0.1 },
      { mol: 'H2O', at: 1.9, amp: 0.8, w: 0.11 },
      { mol: 'CH4', at: 2.3, amp: 0.5, w: 0.1 },
      { mol: 'H2O', at: 2.7, amp: 1.0, w: 0.13 },
      { mol: 'CH4', at: 3.3, amp: 0.65, w: 0.12 },
      { mol: 'CO2', at: 4.3, amp: 1.4, w: 0.13 },
    ],
    haze: 0,
    verdict:
      'Eau, dioxyde de carbone et méthane ensemble : la vie pourrait produire ce mélange, mais des volcans ou la chimie des roches aussi. Le dioxygène reste incertain. C’est un indice à discuter, pas une preuve.',
  },
  {
    id: 'brume',
    name: 'Mini-Neptune brumeuse',
    blurb: 'Plus grosse que la Terre, enveloppée d’hydrogène et de brumes.',
    features: [
      { mol: 'H2O', at: 1.4, amp: 0.55, w: 0.1 },
      { mol: 'CH4', at: 1.7, amp: 0.9, w: 0.1 },
      { mol: 'CH4', at: 2.3, amp: 1.3, w: 0.12 },
      { mol: 'CH4', at: 3.3, amp: 1.8, w: 0.15 },
      { mol: 'CO2', at: 4.3, amp: 0.75, w: 0.13 },
    ],
    haze: 1.1,
    verdict:
      'Méthane et eau très nets. Mais dans une atmosphère riche en hydrogène, la chimie seule peut les produire : un signal fort n’est pas forcément biologique.',
  },
];

export const TRANSITS = [1, 3, 10, 30];
const SIGMA0 = 0.9;
const L0 = 0.6;
const L1 = 5.0;
const BINS = 45;

function gauss(seed: number) {
  // Box–Muller déterministe : mêmes tirages à chaque visite, le bruit se resserre sans « sauter »
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
}

function modelAt(t: Target, l: number) {
  let v = t.haze * Math.exp(-(l - L0) / 0.7);
  for (const f of t.features) v += f.amp * Math.exp(-((l - f.at) ** 2) / (2 * f.w * f.w));
  return v;
}

export type Detection = 'net' | 'possible' | 'bruit';
export function detections(t: Target, sigma: number): { mol: Mol; status: Detection; at: number }[] {
  const out: { mol: Mol; status: Detection; at: number }[] = [];
  for (const mol of ['H2O', 'CO2', 'CH4', 'O2'] as Mol[]) {
    const fs = t.features.filter((f) => f.mol === mol);
    if (!fs.length) continue;
    const best = fs.reduce((a, b) => (b.amp > a.amp ? b : a));
    const snr = best.amp / sigma;
    out.push({ mol, at: best.at, status: snr >= 3 ? 'net' : snr >= 1.5 ? 'possible' : 'bruit' });
  }
  return out;
}

const STATUS_TEXT: Record<Detection, string> = { net: 'net', possible: 'possible', bruit: 'noyé dans le bruit' };

export function Spectrum({
  onEngage,
  onChange,
  variant = 'panel',
  initial = 'tempere',
}: {
  initial?: string;
  onEngage: () => void;
  onChange?: (target: string, transits: number) => void;
  variant?: 'panel' | 'strip';
}) {
  const uid = useId().replace(/:/g, '');
  const [tid, setTid] = useState(initial);
  const [step, setStep] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const target = TARGETS.find((t) => t.id === tid)!;
  const n = TRANSITS[step];
  const sigma = SIGMA0 / Math.sqrt(n);

  const z = useMemo(() => {
    const g = gauss(tid.length * 7919 + tid.charCodeAt(0));
    return Array.from({ length: BINS }, () => g());
  }, [tid]);

  const W = 600;
  const H = 210;
  const x = (l: number) => 44 + ((l - L0) / (L1 - L0)) * (W - 60);
  const yMin = -1.6;
  const yMax = 3.0;
  const y = (v: number) => 14 + (1 - (Math.max(yMin, Math.min(yMax, v)) - yMin) / (yMax - yMin)) * (H - 50);
  const pts = z.map((zz, i) => {
    const l = L0 + ((i + 0.5) / BINS) * (L1 - L0);
    return { l, v: modelAt(target, l) + zz * sigma };
  });
  let modelPath = '';
  for (let i = 0; i <= 200; i++) {
    const l = L0 + (i / 200) * (L1 - L0);
    modelPath += `${i ? 'L' : 'M'}${x(l).toFixed(1)} ${y(modelAt(target, l)).toFixed(1)} `;
  }
  const det = detections(target, sigma);
  const noisy = sigma > 0.45;
  const verdict = noisy ? 'Avec si peu de transits, le bruit domine : impossible de conclure quoi que ce soit.' : target.verdict;
  const sr = `Spectre simulé de « ${target.name} » après ${n} transit${n > 1 ? 's' : ''}. ${det.length ? det.map((d) => `${MOL_NAME[d.mol]} : ${STATUS_TEXT[d.status]}`).join(' ; ') : 'Aucune bande moléculaire attendue'}. ${verdict}`;

  const update = (t: string, s: number) => {
    onChange?.(t, TRANSITS[s]);
    if (s === TRANSITS.length - 1) onEngage();
  };

  const chart = (
    <svg viewBox={`0 0 ${W} ${H}`} className="spec-svg" role="img" aria-label={sr}>
      <line className="axis" x1="44" x2={W - 16} y1={y(0)} y2={y(0)} />
      {[1, 2, 3, 4, 5].map((l) => (
        <g key={l}>
          <line className="spec-tick" x1={x(l)} x2={x(l)} y1={H - 36} y2={H - 31} />
          <text className="lab" x={x(l)} y={H - 18} textAnchor="middle">
            {l} µm
          </text>
        </g>
      ))}
      <text className="lab" x="44" y={H - 2}>
        longueur d’onde →
      </text>
      <text className="lab" x={W - 16} y={H - 2} textAnchor="end">
        absorption par l’atmosphère (échelle arbitraire)
      </text>
      {showModel && <path className="spec-model" d={modelPath} />}
      {pts.map((p, i) => (
        <g key={i} className="spec-pt">
          <line x1={x(p.l)} x2={x(p.l)} y1={y(p.v - sigma)} y2={y(p.v + sigma)} />
          <circle cx={x(p.l)} cy={y(p.v)} r="2.6" />
        </g>
      ))}
      {det
        .filter((d) => d.status !== 'bruit')
        .map((d) => (
          <text key={d.mol} className={`spec-mol is-${d.status}`} x={x(d.at)} y={Math.max(16, y(modelAt(target, d.at) + sigma) - 8)} textAnchor="middle">
            {MOL_LABEL[d.mol]}
            {d.status === 'possible' ? ' ?' : ''}
          </text>
        ))}
    </svg>
  );

  const controls = (
    <>
      <fieldset className="spec-targets">
        <legend>Cible observée</legend>
        {TARGETS.map((t) => (
          <label key={t.id} className={t.id === tid ? 'is-on' : ''}>
            <input
              type="radio"
              name={`cible-${uid}`}
              value={t.id}
              checked={t.id === tid}
              onChange={() => {
                setTid(t.id);
                update(t.id, step);
              }}
            />
            <span className="spec-tname">{t.name}</span>
            <span className="spec-tblurb">{t.blurb}</span>
          </label>
        ))}
      </fieldset>
      <label className="ix-range">
        <span>
          Transits observés : <strong>{n}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={TRANSITS.length - 1}
          step={1}
          value={step}
          onChange={(e) => {
            const s = Number(e.target.value);
            setStep(s);
            update(tid, s);
          }}
          aria-valuetext={`${n} transit${n > 1 ? 's' : ''}`}
        />
        <span className="ix-range-ends">
          <span>1 passage</span>
          <span>30 passages</span>
        </span>
      </label>
      <ul className="spec-dets" aria-label="Bandes moléculaires">
        {det.length === 0 && <li>Aucune bande attendue</li>}
        {det.map((d) => (
          <li key={d.mol} className={`is-${d.status}`}>
            <strong>{MOL_LABEL[d.mol]}</strong> {STATUS_TEXT[d.status]}
          </li>
        ))}
      </ul>
      <div className="mech-text spec-verdict" aria-live="polite">
        <p>{verdict}</p>
      </div>
      <label className="ix-check">
        <input type="checkbox" checked={showModel} onChange={(e) => setShowModel(e.target.checked)} />
        <span>Superposer le spectre modèle (en vrai, personne ne le connaît)</span>
      </label>
    </>
  );

  const note = (
    <p className="ix-note">
      <EvidenceTag evidence="question" compact /> Spectres simulés, cibles imaginaires. Aucune trace de vie n’a été confirmée à ce jour.
    </p>
  );

  if (variant === 'strip') {
    return (
      <div className="spec spec-strip">
        <div className="spec-chart">{chart}</div>
        <div className="spec-controls">
          {controls}
          {note}
        </div>
      </div>
    );
  }
  return (
    <div className="ix ix-spectrum">
      <div className="ix-stage">{chart}</div>
      <div className="ix-panel">
        <p className="ix-intro">Choisissez une cible, puis accumulez les passages devant son étoile : que reste-t-il quand le bruit baisse ?</p>
        {controls}
        {note}
      </div>
    </div>
  );
}
