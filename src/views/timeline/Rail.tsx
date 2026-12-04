import { useEffect, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { EVIDENCE_LABEL, YEARS, YEAR_END, YEAR_PIVOT, YEAR_START, exhibit } from '../../data';
import type { Evidence, WorldId } from '../../data';
import { STOPS_BY_YEAR, stopKey } from '../../lib/timeline';
import type { Stop } from '../../lib/timeline';

const DASH: Record<Evidence, string | undefined> = {
  histoire: undefined,
  recherche: '3.2 1.6',
  plausible: '2.4 1.8',
  imagine: '0.8 1.9',
  question: '0.8 2.8',
};

/** Repère d'exposition : losange plein pour l'histoire, en tirets ou pointillés pour les possibles. */
function Mark({ ev }: { ev: Evidence }) {
  return (
    <svg viewBox="0 0 16 16" className={`tl-mark tl-mark-${ev}`} aria-hidden="true">
      <path d="M8 1.8 L14.2 8 L8 14.2 L1.8 8 Z" strokeDasharray={DASH[ev]} />
    </svg>
  );
}

const LABELLED = new Set([2006, 2010, 2015, 2020, 2026, 2030, 2035, 2040, 2046]);

interface Props {
  selected: Stop;
  shownKey: string;
  world: WorldId | 'tous';
  discovered: Record<string, number>;
  relatedYear?: number;
  onPreview: (s: Stop | null) => void;
  onSelect: (s: Stop) => void;
}

export function Rail({ selected, shownKey, world, discovered, relatedYear, onPreview, onSelect }: Props) {
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const scroller = useRef<HTMLDivElement>(null);
  const selKey = stopKey(selected);

  // garde la sélection visible dans la frise (au retour d'une exposition, sur téléphone…)
  useLayoutEffect(() => {
    const b = buttons.current.get(selKey);
    const sc = scroller.current;
    if (!b || !sc) return;
    const br = b.getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    if (br.left < sr.left + 24 || br.right > sr.right - 24) sc.scrollLeft += br.left - sr.left - sr.width / 2 + br.width / 2;
  }, [selKey]);

  const focusStop = (s: Stop) => buttons.current.get(stopKey(s))?.focus();

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const k = (e.target as HTMLElement).dataset.stop;
    if (!k) return;
    const [ys, id] = k.split('/');
    const y = Number(ys);
    const list = STOPS_BY_YEAR[y];
    const idx = Math.max(0, list.findIndex((s) => s.id === id));
    let next: Stop | undefined;
    if (e.key === 'ArrowRight') next = STOPS_BY_YEAR[Math.min(YEAR_END, y + 1)][0];
    else if (e.key === 'ArrowLeft') next = STOPS_BY_YEAR[Math.max(YEAR_START, y - 1)][0];
    else if (e.key === 'ArrowUp') next = list[Math.min(list.length - 1, idx + 1)];
    else if (e.key === 'ArrowDown') next = list[Math.max(0, idx - 1)];
    else if (e.key === 'Home') next = STOPS_BY_YEAR[YEAR_START][0];
    else if (e.key === 'End') next = STOPS_BY_YEAR[YEAR_END][0];
    else if (e.key === 'Escape') {
      onPreview(null);
      focusStop(selected);
      return;
    }
    if (!next) return;
    e.preventDefault();
    focusStop(next);
  };

  const hover = (s: Stop) => (e: PointerEvent) => {
    if (e.pointerType !== 'touch') onPreview(s);
  };

  // la ligne de relation entre la sélection et son jalon lié
  const i0 = selected.year - YEAR_START;
  const i1 = relatedYear !== undefined ? relatedYear - YEAR_START : null;

  useEffect(() => () => buttons.current.clear(), []);

  return (
    <div className="tl-rail" onPointerLeave={() => onPreview(null)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && onPreview(null)}>
      <p id="tl-keys" className="sr-only">
        Flèches gauche et droite : année précédente ou suivante. Flèches haut et bas : autre exposition de la même année. Entrée : épingler.
      </p>
      <div className="tl-scroll" ref={scroller}>
        <div className="tl-track">
          {i1 !== null && i1 !== i0 && (
            <svg key={`${selKey}-${relatedYear}`} className={`tl-arc ${i1 > i0 ? 'to-right' : 'to-left'}`} viewBox="0 0 41 10" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M${i0 + 0.5} 10 C ${i0 + 0.5} 1, ${i1 + 0.5} 1, ${i1 + 0.5} 10`} vectorEffect="non-scaling-stroke" />
              <circle cx={i1 + 0.5} cy="10" r="0.12" />
            </svg>
          )}
          <ol className="tl-years" aria-label="Frise de 2006 à 2046">
            {YEARS.map((y) => {
              const stops = STOPS_BY_YEAR[y];
              const era = y < YEAR_PIVOT ? 'past' : y === YEAR_PIVOT ? 'pivot' : y <= 2036 ? 'near' : 'far';
              const isSelYear = selected.year === y;
              const isShownYear = shownKey.split('/')[0] === String(y);
              const populated = !!stops[0].id;
              return (
                <li key={y} className={`tl-col is-${era}${populated ? ' has' : ''}${isSelYear ? ' is-sel' : ''}${isShownYear ? ' is-shown' : ''}`}>
                  <div className="tl-stack">
                    {stops.map((s, k) => {
                      const key = stopKey(s);
                      const e = s.id ? exhibit(s.id) : undefined;
                      const sel = key === selKey;
                      const dim = e && world !== 'tous' && e.world !== world;
                      const label = e
                        ? `${y}, ${e.title}. ${EVIDENCE_LABEL[e.evidence]}${stops.length > 1 ? ` (${k + 1} sur ${stops.length} cette année)` : ''}${discovered[e.id] ? '. Fragment restauré' : ''}`
                        : y === YEAR_PIVOT
                          ? '2026, le point de bascule'
                          : `${y}, aucune salle cette année`;
                      return (
                        <button
                          key={key}
                          type="button"
                          data-stop={key}
                          ref={(n) => {
                            if (n) buttons.current.set(key, n);
                            else buttons.current.delete(key);
                          }}
                          className={`tl-stop${e ? ' tl-mile' : y === YEAR_PIVOT ? ' tl-pivot' : ' tl-empty'}${sel ? ' is-sel' : ''}${key === shownKey ? ' is-shown' : ''}${dim ? ' is-dim' : ''}${e && discovered[e.id] ? ' is-restored' : ''}`}
                          tabIndex={sel ? 0 : -1}
                          aria-label={label}
                          aria-current={sel ? 'true' : undefined}
                          aria-describedby="tl-keys"
                          onPointerEnter={hover(s)}
                          onFocus={() => onPreview(s)}
                          onKeyDown={onKey}
                          onClick={() => onSelect(s)}
                        >
                          {e ? <Mark ev={e.evidence} /> : y === YEAR_PIVOT ? <span className="tl-pivot-mark" aria-hidden="true" /> : <span className="tl-tick" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                  <span className="tl-axis" aria-hidden="true" />
                  <span className={`tl-yr${LABELLED.has(y) || isSelYear || isShownYear ? ' is-on' : ''}`} aria-hidden="true">
                    {y}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="tl-eras" aria-hidden="true">
            <span className="tl-era-past">Histoire documentée</span>
            <span className="tl-era-pivot">Bascule</span>
            <span className="tl-era-near">Horizons possibles</span>
            <span className="tl-era-far">Futurs imaginés</span>
          </div>
        </div>
      </div>
    </div>
  );
}
