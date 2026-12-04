import { useEffect, useMemo, useRef, useState } from 'react';
import { N, T_MERGE, chirpModel, chirpPhase } from '../../interactives/Chirp';
import { JWST_PARTS, unfoldStep } from '../../interactives/jwstData';
import { Spectrum } from '../../interactives/Spectrum';
import { sound } from '../../lib/sound';
import type { BhParams, GwParams, JwstParams } from './TimelineScene';

/* Les « instruments » pilotent l'objet de la scène. Ils restent lisibles et utilisables sans la 3D. */

/** Onde gravitationnelle : une forme d'onde annotée que l'on parcourt. */
export function GwInstrument({ p, set, reduced, onEngage }: { p: GwParams; set: (p: GwParams) => void; reduced: boolean; onEngage: () => void }) {
  const m = useMemo(chirpModel, []);
  const [playing, setPlaying] = useState(false);
  const tRef = useRef(p.t);
  tRef.current = p.t;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const next = Math.min(1, tRef.current + (now - last) / 1000 / 7);
      last = now;
      set({ t: next });
      if (next >= 1) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  const W = 640;
  const H = 96;
  const mid = 50;
  const x = (k: number) => 8 + (k / (N - 1)) * (W - 16);
  const full = useMemo(() => {
    let d = '';
    for (let k = 0; k < N; k += 1) d += `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${(mid - m.h[k] * 34).toFixed(1)} `;
    return d;
  }, [m]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = Math.min(N - 1, Math.round(p.t * (N - 1)));
  const live = useMemo(() => {
    let d = '';
    for (let k = 0; k <= i; k += 1) d += `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${(mid - m.h[k] * 34).toFixed(1)} `;
    return d;
  }, [i, m]); // eslint-disable-line react-hooks/exhaustive-deps
  const phase = chirpPhase(p.t);
  const notes = [
    { t: 0.28, label: 'spirale' },
    { t: 0.7, label: 'accélération' },
    { t: T_MERGE, label: 'fusion' },
    { t: 0.93, label: 'calme' },
  ];

  return (
    <div className="ins ins-gw">
      <div className="ins-wave-wrap" aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} className="ins-wave" preserveAspectRatio="none">
          <line className="axis" x1="8" x2={W - 8} y1={mid} y2={mid} vectorEffect="non-scaling-stroke" />
          <path className="chirp-ghost" d={full} vectorEffect="non-scaling-stroke" />
          <path className="chirp-live" d={live} vectorEffect="non-scaling-stroke" />
          {notes.map((n) => (
            <line key={n.label} className="ins-note-line" x1={x(n.t * (N - 1))} x2={x(n.t * (N - 1))} y1="4" y2="14" vectorEffect="non-scaling-stroke" />
          ))}
          <line className="chirp-head" x1={x(i)} x2={x(i)} y1="4" y2={H - 4} vectorEffect="non-scaling-stroke" />
        </svg>
        {notes.map((n) => (
          <span key={n.label} className={`ins-wave-note${p.t >= n.t ? ' is-past' : ''}`} style={{ left: `${(x(n.t * (N - 1)) / W) * 100}%` }}>
            {n.label}
          </span>
        ))}
      </div>
      <div className="ins-row">
        <label className="ix-range ins-grow">
          <span>Temps — {phase.label}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.002}
            value={p.t}
            onChange={(e) => {
              setPlaying(false);
              const v = Number(e.target.value);
              set({ t: v });
              if (v > 0.7) onEngage();
            }}
            aria-valuetext={phase.label}
          />
        </label>
        <div className="ins-buttons">
          {!reduced && (
            <button
              type="button"
              className="btn-line"
              aria-pressed={playing}
              onClick={() => {
                if (p.t >= 1) set({ t: 0 });
                setPlaying((v) => !v);
                onEngage();
              }}
            >
              {playing ? 'Pause' : p.t >= 1 ? 'Rejouer' : 'Lire'}
            </button>
          )}
          <button
            type="button"
            className="btn-line"
            onClick={() => {
              sound.chirp();
              onEngage();
            }}
          >
            Écouter
          </button>
        </div>
      </div>
      <p className="ins-text" aria-live="polite">
        {phase.text}
      </p>
      <p className="ins-note">Modèle pédagogique simplifié, son de synthèse : ce n’est pas le signal enregistré par LIGO.</p>
    </div>
  );
}

const BH_TEXT = {
  idle: 'Faites tourner le trou noir, puis mettez en évidence ce que l’image de 2019 a révélé.',
  shadow: 'L’ombre centrale : la lumière qui passe trop près est capturée. Sa taille a confirmé les prédictions de la relativité générale.',
  ring: 'L’anneau de lumière : des rayons déviés par la gravité, qui contournent le trou noir avant de nous parvenir.',
  earth: 'Depuis la Terre, on voit M87* presque de face : c’est pourquoi l’image publiée ressemble à un anneau.',
};

/** Trou noir : mettre en évidence l'anneau et l'ombre, et changer de point de vue. */
export function BhInstrument({ p, set, onEngage }: { p: BhParams; set: (p: BhParams) => void; onEngage: () => void }) {
  const seen = useRef(new Set<string>());
  const [last, setLast] = useState<keyof typeof BH_TEXT>('idle');
  const toggle = (k: 'ring' | 'shadow' | 'earth') => {
    const on = !p[k];
    set({ ...p, [k]: on });
    setLast(on ? k : 'idle');
    if (on) seen.current.add(k);
    if (seen.current.has('ring') && seen.current.has('shadow')) onEngage();
  };
  return (
    <div className="ins ins-bh">
      <div className="ins-buttons" role="group" aria-label="Mettre en évidence">
        <button type="button" className="btn-line" aria-pressed={p.shadow} onClick={() => toggle('shadow')}>
          Ombre centrale
        </button>
        <button type="button" className="btn-line" aria-pressed={p.ring} onClick={() => toggle('ring')}>
          Anneau de lumière
        </button>
        <button type="button" className="btn-line" aria-pressed={p.earth} onClick={() => toggle('earth')}>
          Vue depuis la Terre
        </button>
      </div>
      <p className="ins-text" aria-live="polite">
        {BH_TEXT[last]}
      </p>
      <p className="ins-note">Illustration stylisée du principe — ce n’est pas l’image publiée par la collaboration EHT.</p>
    </div>
  );
}

/** Webb : déplier l'observatoire et inspecter ses composants. */
export function JwstInstrument({ p, set, reduced, onEngage }: { p: JwstParams; set: (p: JwstParams) => void; reduced: boolean; onEngage: () => void }) {
  const seen = useRef(new Set<string>());
  const [playing, setPlaying] = useState(false);
  const live = useRef(p);
  live.current = p;
  const step = unfoldStep(p.unfold);
  const part = JWST_PARTS.find((x) => x.id === p.part);

  // déploiement joué : environ trois secondes, interrompu dès que le visiteur reprend le curseur
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, live.current.unfold + (now - last) / 1000 / 3);
      last = now;
      set({ ...live.current, unfold: u });
      if (u >= 1) {
        setPlaying(false);
        onEngage();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  const deploy = () => {
    if (reduced) {
      set({ ...p, unfold: p.unfold >= 1 ? 0 : 1 });
      if (p.unfold < 1) onEngage();
      return;
    }
    if (p.unfold >= 1) set({ ...p, unfold: 0 });
    setPlaying((v) => !v);
  };

  return (
    <div className="ins ins-jwst">
      <div className="ins-row">
        <button type="button" className="btn-primary ins-deploy" onClick={deploy} aria-pressed={playing}>
          {playing ? 'Pause' : p.unfold >= 1 ? (reduced ? 'Replier' : 'Rejouer le déploiement') : 'Déployer le télescope'}
        </button>
        <label className="ix-range ins-grow">
          <span>Déploiement — {step.label}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={p.unfold}
            onChange={(e) => {
              setPlaying(false);
              const v = Number(e.target.value);
              set({ ...p, unfold: v });
              if (v >= 1) onEngage();
            }}
            aria-valuetext={step.label}
          />
        </label>
      </div>
      <div className="ins-chips" role="group" aria-label="Composants du télescope">
        {JWST_PARTS.map((x) => (
          <button
            key={x.id}
            type="button"
            className="ins-chip"
            aria-pressed={p.part === x.id}
            onClick={() => {
              const next = p.part === x.id ? null : x.id;
              set({ ...p, part: next });
              if (next) seen.current.add(next);
              if (seen.current.size >= 2) onEngage();
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <p className="ins-text" aria-live="polite">
        {part ? `${part.name} : ${part.text}` : step.text}
      </p>
      <p className="ins-note">Modèle procédural original, simplifié et non à l’échelle. Vous pouvez aussi toucher un composant sur le télescope.</p>
    </div>
  );
}

/** Signes de vie : choisir une cible et lire ce que montrerait son spectre. */
export function BioInstrument({ target, onTarget, onEngage }: { target: string; onTarget: (t: string) => void; onEngage: () => void }) {
  return <Spectrum variant="strip" initial={target} onEngage={onEngage} onChange={(t) => onTarget(t)} />;
}
