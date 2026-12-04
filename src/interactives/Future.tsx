import { useState } from 'react';
import type { Exhibit } from '../data';
import { EVIDENCE_HELP, EVIDENCE_LABEL } from '../data';
import { LEVERS, STATUS_LABEL, scenarioStatus } from '../data/lab';
import { href } from '../lib/router';
import { useAtlas } from '../lib/store';

/**
 * Archétype « Le futur possible ».
 * Le visiteur met chaque hypothèse à l'épreuve. La figure se défait à mesure que les hypothèses tombent :
 * elle montre une dépendance, jamais une probabilité.
 */
export function Future({ e, onEngage }: { e: Exhibit; onEngage: () => void }) {
  const assumptions = e.assumptions ?? [];
  const [holds, setHolds] = useState<boolean[]>(() => assumptions.map(() => true));
  const { lab } = useAtlas();
  const n = assumptions.length;
  const ok = holds.filter(Boolean).length;
  const verdict =
    ok === n
      ? 'Toutes les hypothèses tiennent : dans ce cas seulement, le scénario devient envisageable. Ce n’est toujours pas une certitude.'
      : ok === 0
        ? 'Aucune hypothèse ne tient : le scénario se défait entièrement.'
        : `${n - ok} hypothèse${n - ok > 1 ? 's' : ''} sur ${n} ne ${n - ok > 1 ? 'tiennent' : 'tient'} plus : le scénario est fragilisé.`;
  const status = scenarioStatus(e.levers, lab);

  const toggle = (i: number) => {
    setHolds((h) => h.map((v, j) => (j === i ? !v : v)));
    onEngage();
  };

  const C = 170;
  const seg = (Math.PI * 2) / Math.max(1, n);
  return (
    <div className="ix ix-future">
      <div className="ix-stage">
        <svg viewBox="0 0 340 340" className="fut-svg" role="img" aria-label={`Figure du scénario : ${ok} hypothèses sur ${n} tiennent. ${verdict}`}>
          {[150, 112, 74].map((r, k) => (
            <circle key={r} cx={C} cy={C} r={r} className="fut-guide" style={{ opacity: 0.25 - k * 0.05 }} />
          ))}
          {assumptions.map((_, i) => {
            const a0 = -Math.PI / 2 + i * seg + 0.06;
            const a1 = a0 + seg - 0.12;
            const arc = (r: number) =>
              `M ${C + Math.cos(a0) * r} ${C + Math.sin(a0) * r} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${C + Math.cos(a1) * r} ${C + Math.sin(a1) * r}`;
            const mid = (a0 + a1) / 2;
            return (
              <g key={i} className={`fut-arc${holds[i] ? '' : ' is-off'}`} style={{ transform: holds[i] ? 'none' : `translate(${Math.cos(mid) * 16}px, ${Math.sin(mid) * 16}px)` }}>
                <path d={arc(150)} />
                <path d={arc(112)} />
                <path d={arc(74)} />
                <text x={C + Math.cos(mid) * 131} y={C + Math.sin(mid) * 131 + 4} textAnchor="middle">
                  {i + 1}
                </text>
              </g>
            );
          })}
          <circle cx={C} cy={C} r={10 + (ok / Math.max(1, n)) * 26} className="fut-core" />
          <text x={C} y={C + 5} textAnchor="middle" className="fut-count">
            {ok}/{n}
          </text>
        </svg>
      </div>
      <div className="ix-panel">
        <p className="fut-flag">
          <strong>{EVIDENCE_LABEL[e.evidence]}.</strong> {EVIDENCE_HELP[e.evidence]}
        </p>
        <fieldset className="fut-assume">
          <legend>Ce scénario suppose que…</legend>
          {assumptions.map((a, i) => (
            <label key={a} className={holds[i] ? '' : 'is-off'}>
              <input type="checkbox" checked={holds[i]} onChange={() => toggle(i)} />
              <span className="fut-n">{i + 1}</span>
              <span>{a}</span>
            </label>
          ))}
        </fieldset>
        <div className="mech-text" aria-live="polite">
          <p>{verdict}</p>
        </div>
        {e.obstacles && (
          <div className="fut-obstacles">
            <h3>Obstacles identifiés</h3>
            <ul>
              {e.obstacles.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        )}
        {e.levers && (
          <p className="fut-lab">
            Leviers concernés : {e.levers.map((l) => LEVERS.find((x) => x.id === l)?.name).join(', ')}. Avec vos réglages actuels du Laboratoire : <strong>{STATUS_LABEL[String(status)].toLowerCase()}</strong>.{' '}
            <a href={href('/laboratoire')}>Ouvrir le Laboratoire des possibles</a>
          </p>
        )}
        <p className="ix-note">Décochez une hypothèse pour voir ce qui en dépend. Cette figure ne calcule aucune probabilité.</p>
      </div>
    </div>
  );
}
