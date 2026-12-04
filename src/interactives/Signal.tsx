import { useMemo, useState } from 'react';
import { rng } from '../lib/hooks';

const BINS = 30;
const M0 = 100;
const M1 = 160;

/**
 * « Sortir du bruit » — simulation pédagogique.
 * Un fond qui décroît régulièrement, une petite bosse à 125 GeV, et un bruit statistique
 * dont l'importance relative diminue quand on accumule des données.
 * Ce ne sont PAS les données d'ATLAS ou de CMS.
 */
export function Signal({ onEngage }: { onEngage: () => void }) {
  const [lum, setLum] = useState(2);
  const z = useMemo(() => {
    const r = rng(125);
    // bruit gaussien figé par intervalle (Box-Muller) : la figure évolue sans sautiller
    return Array.from({ length: BINS }, () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()));
  }, []);

  const W = 600;
  const H = 320;
  const padL = 46;
  const padB = 38;
  const bw = (W - padL - 10) / BINS;
  const bg = (m: number) => 100 * Math.exp(-(m - M0) / 30);
  const sig = (m: number) => 10 * Math.exp(-0.5 * ((m - 125) / 2.2) ** 2);
  const yOf = (v: number) => H - padB - (v / 118) * (H - padB - 16);
  const xOf = (m: number) => padL + ((m - M0) / (M1 - M0)) * (W - padL - 10);

  const bars = z.map((n, i) => {
    const m = M0 + ((i + 0.5) / BINS) * (M1 - M0);
    const mean = lum * (bg(m) + sig(m));
    const value = Math.max(0, (mean + Math.sqrt(mean) * n * 1.5) / lum);
    return { m, value, err: (Math.sqrt(mean) * 1.5) / lum };
  });
  let curve = '';
  for (let m = M0; m <= M1; m += 1) curve += `${m === M0 ? 'M' : 'L'}${xOf(m).toFixed(1)} ${yOf(bg(m)).toFixed(1)} `;

  const stage = lum < 12 ? 0 : lum < 45 ? 1 : 2;
  const status = [
    'Avec peu de données, on ne distingue rien : les fluctuations sont aussi grandes que le signal cherché.',
    'Une bosse commence à dépasser du fond autour de 125 GeV. Est-ce une fluctuation ? Il faut encore plus de données.',
    'L’excès est net et ne disparaît plus : la particule est « sortie du bruit ». Il a fallu des millions de milliards de collisions réelles pour en arriver là.',
  ][stage];

  return (
    <div className="ix ix-signal">
      <div className="ix-stage">
        <svg viewBox={`0 0 ${W} ${H}`} className="sig-svg" role="img" aria-label={`Histogramme simulé du nombre d’événements selon la masse, de 100 à 160 GeV. ${status}`}>
          <line className="axis" x1={padL} y1={H - padB} x2={W - 10} y2={H - padB} />
          <line className="axis" x1={padL} y1={10} x2={padL} y2={H - padB} />
          {[100, 110, 120, 130, 140, 150, 160].map((m) => (
            <g key={m}>
              <line className="axis" x1={xOf(m)} y1={H - padB} x2={xOf(m)} y2={H - padB + 5} />
              <text className="lab" x={xOf(m)} y={H - padB + 19} textAnchor="middle">
                {m}
              </text>
            </g>
          ))}
          <text className="lab" x={W - 10} y={H - 4} textAnchor="end">
            masse reconstruite (GeV)
          </text>
          <text className="lab" x={12} y={18}>
            événements (échelle arbitraire)
          </text>
          <path className="sig-bg" d={curve} />
          {bars.map((b, i) => (
            <g key={i} className={stage === 2 && Math.abs(b.m - 125) < 4 ? 'sig-bar is-peak' : 'sig-bar'}>
              <rect x={padL + i * bw + 1.5} y={yOf(b.value)} width={bw - 3} height={Math.max(0, H - padB - yOf(b.value))} />
              <line x1={padL + (i + 0.5) * bw} x2={padL + (i + 0.5) * bw} y1={yOf(b.value + b.err)} y2={yOf(Math.max(0, b.value - b.err))} />
            </g>
          ))}
          {stage === 2 && (
            <g className="sig-mark">
              <line x1={xOf(125)} y1={yOf(60)} x2={xOf(125)} y2={yOf(86)} />
              <text className="lab lab-amber" x={xOf(125)} y={yOf(92)} textAnchor="middle">
                ≈ 125 GeV
              </text>
            </g>
          )}
        </svg>
      </div>
      <div className="ix-panel">
        <p className="ix-intro">Faites grandir la quantité de données et regardez le signal se détacher du bruit.</p>
        <label className="ix-range">
          <span>Quantité de collisions analysées</span>
          <input
            type="range"
            min={1}
            max={100}
            value={lum}
            onChange={(e) => {
              const v = Number(e.target.value);
              setLum(v);
              if (v > 45) onEngage();
            }}
            aria-valuetext={`${lum} sur 100, échelle arbitraire`}
          />
          <span className="ix-range-ends">
            <span>peu</span>
            <span>beaucoup</span>
          </span>
        </label>
        <div className="mech-text" aria-live="polite">
          <p>{status}</p>
        </div>
        <ul className="ix-legend-list">
          <li>
            <span className="sw sw-bar" aria-hidden="true" /> événements simulés, avec leur incertitude
          </li>
          <li>
            <span className="sw sw-dash" aria-hidden="true" /> fond attendu sans nouvelle particule
          </li>
        </ul>
        <p className="ix-note">Simulation pédagogique à échelle arbitraire. Ce ne sont pas les données d’ATLAS ou de CMS.</p>
      </div>
    </div>
  );
}
