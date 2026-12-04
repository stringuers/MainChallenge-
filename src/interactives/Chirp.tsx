import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '../lib/hooks';
import { sound } from '../lib/sound';

export const N = 480;
export const T_MERGE = 0.8;

/**
 * Modèle pédagogique d'une fusion de trous noirs.
 * Pendant la spirale, la fréquence croît comme (temps restant)^(-3/8) et la distance
 * entre les deux astres décroît comme (temps restant)^(1/4) — les lois de la phase de spirale.
 * La fusion et le retour au calme sont stylisés. Ce n'est pas le signal mesuré par LIGO.
 */
export function chirpModel() {
  const h: number[] = [];
  const amp: number[] = [];
  const orbit: number[] = [];
  const sep: number[] = [];
  const freq: number[] = [];
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    let f: number;
    let a: number;
    if (t < T_MERGE) {
      const tau = Math.max(0.004, (T_MERGE - t) / T_MERGE);
      f = Math.min(60, 7 * Math.pow(tau, -3 / 8));
      a = Math.min(1, 0.24 * Math.pow(tau, -1 / 4));
      sep.push(Math.max(0.16, Math.pow(tau, 1 / 4)));
    } else {
      f = 60;
      a = Math.exp(-(t - T_MERGE) / 0.022);
      sep.push(0);
    }
    phase += f / (N - 1);
    h.push(a * Math.sin(2 * Math.PI * phase));
    amp.push(a);
    orbit.push(Math.PI * phase);
    freq.push(f);
  }
  return { h, amp, orbit, sep, freq };
}

/** Étape et texte de la séquence à l'instant t (0 → 1). */
export function chirpPhase(t: number): { label: string; text: string } {
  const merged = t >= T_MERGE;
  const label = t < 0.55 ? 'Spirale lente' : !merged ? 'Spirale finale : la fréquence s’emballe' : t < T_MERGE + 0.06 ? 'Fusion' : 'Retour au calme : un seul trou noir';
  const text =
    t < 0.55
      ? 'Deux trous noirs, d’environ 36 et 29 fois la masse du Soleil, tournent l’un autour de l’autre. Ils perdent de l’énergie sous forme d’ondes gravitationnelles et se rapprochent.'
      : !merged
        ? 'Plus ils sont proches, plus ils tournent vite, plus l’onde est aiguë et intense. Dans le signal réel, la fréquence passe de 35 à 250 hertz en deux dixièmes de seconde.'
        : 'Les deux astres fusionnent en un trou noir d’environ 62 masses solaires. Les trois masses solaires manquantes sont parties en ondes gravitationnelles.';
  return { label, text };
}

export function Chirp({ onEngage }: { onEngage: () => void }) {
  const reduced = useReducedMotion();
  const m = useMemo(chirpModel, []);
  const [t, setT] = useState(0.12);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => {
        const next = v + dt / 7;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  const i = Math.min(N - 1, Math.round(t * (N - 1)));
  const W = 600;
  const mid = 250;
  const amp = 54;
  const x = (k: number) => 20 + (k / (N - 1)) * (W - 40);
  const pathTo = (end: number) => {
    let d = '';
    for (let k = 0; k <= end; k++) d += `${k === 0 ? 'M' : 'L'}${x(k).toFixed(1)} ${(mid - m.h[k] * amp).toFixed(1)} `;
    return d;
  };
  const full = useMemo(() => pathTo(N - 1), []); // eslint-disable-line react-hooks/exhaustive-deps
  const merged = t >= T_MERGE;
  const R = 62 * m.sep[i];
  const a = m.orbit[i];
  const { label: phaseLabel, text } = chirpPhase(t);

  const engage = () => onEngage();

  return (
    <div className="ix ix-chirp">
      <div className="ix-stage">
        <svg viewBox={`0 0 ${W} 330`} className="chirp-svg" role="img" aria-label={`Deux trous noirs en orbite et l’onde gravitationnelle correspondante. ${phaseLabel}. ${text}`}>
          <g transform="translate(300 100)">
            {[0, 1, 2].map((k) => (
              <circle key={k} className="gw-ripple" r={30 + k * 36 + ((a * 6) % 36)} style={{ opacity: Math.max(0, 0.34 - k * 0.1) * (merged ? Math.exp(-(t - T_MERGE) / 0.05) : Math.min(1, m.freq[i] / 40 + 0.25)) }} />
            ))}
            {!merged ? (
              <>
                <circle className="bh" cx={Math.cos(a) * R * 0.45} cy={Math.sin(a) * R * 0.45 * 0.55} r="13" />
                <circle className="bh" cx={-Math.cos(a) * R * 0.55} cy={-Math.sin(a) * R * 0.55 * 0.55} r="11.5" />
              </>
            ) : (
              <circle className="bh" r="18" />
            )}
          </g>
          <line className="axis" x1="20" y1={mid} x2={W - 20} y2={mid} />
          <path className="chirp-ghost" d={full} />
          <path className="chirp-live" d={pathTo(i)} />
          <line className="chirp-head" x1={x(i)} x2={x(i)} y1={mid - 70} y2={mid + 70} />
          <text className="lab" x="20" y="326">
            temps →
          </text>
          <text className="lab" x={W - 20} y="326" textAnchor="end">
            déformation de l’espace-temps (échelle arbitraire)
          </text>
        </svg>
      </div>
      <div className="ix-panel">
        <p className="ix-intro">Faites défiler le temps : le « gazouillis » monte en fréquence jusqu’à la fusion.</p>
        <label className="ix-range">
          <span>Temps</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.002}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              const v = Number(e.target.value);
              setT(v);
              if (v > 0.7) engage();
            }}
            aria-valuetext={phaseLabel}
          />
        </label>
        <div className="mech-text" aria-live="polite">
          <h3>{phaseLabel}</h3>
          <p>{text}</p>
        </div>
        <div className="ix-controls">
          {!reduced && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (t >= 1) setT(0);
                setPlaying((p) => !p);
                engage();
              }}
              aria-pressed={playing}
            >
              {playing ? 'Pause' : t >= 1 ? 'Rejouer' : 'Lire la séquence'}
            </button>
          )}
          <button
            type="button"
            className="btn-line"
            onClick={() => {
              sound.chirp();
              engage();
            }}
          >
            Écouter le gazouillis
          </button>
        </div>
        <p className="ix-note">Modèle pédagogique simplifié et son de synthèse — pas le signal enregistré par LIGO.</p>
      </div>
    </div>
  );
}
