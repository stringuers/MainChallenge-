import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { EXHIBITS, WORLDS, YEAR_END, YEAR_PIVOT, YEAR_START, worldOf } from '../../data';
import type { WorldId } from '../../data';
import type { Position } from '../../lib/timeline';
import { step } from '../../lib/timeline';

const W = 300;
const ROW = 15;
const PAD = 8;
const H = PAD * 2 + ROW * (WORLDS.length - 1);
const xOf = (y: number) => PAD + ((y - YEAR_START) / (YEAR_END - YEAR_START)) * (W - PAD * 2);
const yOf = (i: number) => PAD + i * ROW;

/**
 * Minimap : les six chemins, la bascule de 2026, la position courante, l'objet épinglé et l'aperçu.
 * Un clic sur un chemin y conduit directement (même année ou autre année, autre monde) ;
 * « Agrandir » ouvre le plan complet, navigable au clavier. Au toucher, la minimap ouvre le plan :
 * ses cibles y sont plus grandes.
 */
export function Minimap({
  pos,
  pinned,
  preview,
  open,
  onToggle,
  onMove,
}: {
  pos: Position;
  pinned?: string;
  preview?: string;
  open: boolean;
  onToggle: () => void;
  onMove: (p: Position) => void;
}) {
  const wi = WORLDS.findIndex((w) => w.id === pos.world);
  const svg = useRef<SVGSVGElement>(null);
  const [aim, setAim] = useState<Position | null>(null);
  const at = (e: ReactPointerEvent<SVGSVGElement>): Position | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    const year = Math.round(YEAR_START + ((x - PAD) / (W - PAD * 2)) * (YEAR_END - YEAR_START));
    const row = Math.round((y - PAD) / ROW);
    return { year: Math.min(YEAR_END, Math.max(YEAR_START, year)), world: WORLDS[Math.min(WORLDS.length - 1, Math.max(0, row))].id as WorldId };
  };
  return (
    <div className={`tl-minimap${open ? ' is-open' : ''}`}>
      <div className="tl-mm-head">
        <span className="tl-mm-label" aria-hidden="true">
          {aim ? `Aller à ${worldOf(aim.world).name} · ${aim.year}` : 'Plan · cliquer pour y aller'}
        </span>
        <button type="button" className="tl-mm-open" onClick={onToggle} aria-expanded={open} aria-controls="tl-plan">
          {open ? 'Fermer le plan' : 'Agrandir le plan'}
        </button>
      </div>
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        onPointerMove={(e) => e.pointerType !== 'touch' && setAim(at(e))}
        onPointerLeave={() => setAim(null)}
        onClick={(e) => {
          // au toucher, la minimap est trop petite pour viser une année : elle ouvre le plan complet
          if ((e.nativeEvent as PointerEvent).pointerType === 'touch') {
            onToggle();
            return;
          }
          const p = at(e as unknown as ReactPointerEvent<SVGSVGElement>);
          if (p) onMove(p);
        }}
      >
        <rect className="tl-mm-view" x={xOf(pos.year - 2.5)} y={yOf(wi) - ROW / 2} width={xOf(YEAR_START + 5) - xOf(YEAR_START)} height={ROW} />
        {WORLDS.map((w, i) => (
          <g key={w.id} style={{ color: w.accent }}>
            <line className="tl-mm-lane" x1={xOf(YEAR_START)} x2={xOf(YEAR_PIVOT)} y1={yOf(i)} y2={yOf(i)} />
            <line className="tl-mm-lane is-future" x1={xOf(YEAR_PIVOT)} x2={xOf(YEAR_END)} y1={yOf(i)} y2={yOf(i)} />
          </g>
        ))}
        <line className="tl-mm-pivot" x1={xOf(YEAR_PIVOT)} x2={xOf(YEAR_PIVOT)} y1={2} y2={H - 2} />
        {EXHIBITS.map((e) => {
          const i = WORLDS.findIndex((w) => w.id === e.world);
          const x = xOf(e.year);
          const y = yOf(i);
          const cls = `tl-mm-ex${e.id === pinned ? ' is-pinned' : ''}${e.id === preview ? ' is-preview' : ''}`;
          return e.evidence === 'histoire' ? (
            <circle key={e.id} className={cls} cx={x} cy={y} r={2.6} style={{ color: worldOf(e.world).accent }} />
          ) : (
            <rect key={e.id} className={`${cls} is-future`} x={x - 2.4} y={y - 2.4} width={4.8} height={4.8} transform={`rotate(45 ${x} ${y})`} style={{ color: worldOf(e.world).accent }} />
          );
        })}
        {aim && <circle className="tl-mm-aim" cx={xOf(aim.year)} cy={yOf(WORLDS.findIndex((w) => w.id === aim.world))} r={5} />}
        <circle className="tl-mm-here" cx={xOf(pos.year)} cy={yOf(wi)} r={5.5} />
      </svg>
    </div>
  );
}

/** Commandes de déplacement à l'écran : mêmes effets que les flèches du clavier. */
export function MovePad({ pos, onMove }: { pos: Position; onMove: (p: Position) => void }) {
  const wi = WORLDS.findIndex((w) => w.id === pos.world);
  const up = wi > 0 ? WORLDS[wi - 1] : undefined;
  const down = wi < WORLDS.length - 1 ? WORLDS[wi + 1] : undefined;
  return (
    <nav className="tl-pad" aria-label="Se déplacer dans l’Open Space">
      <button type="button" className="tl-pad-up" disabled={!up} onClick={() => onMove(step(pos, 0, -1))} aria-label={up ? `Traverser vers ${up.name}, en ${pos.year}` : 'Premier chemin'}>
        <span aria-hidden="true">↑</span>
        <span className="tl-pad-label">{up?.name ?? '—'}</span>
      </button>
      <button type="button" className="tl-pad-left" disabled={pos.year === YEAR_START} onClick={() => onMove(step(pos, -1, 0))} aria-label={`Reculer en ${pos.year - 1}`}>
        <span aria-hidden="true">←</span>
        <span className="tl-pad-label">{pos.year > YEAR_START ? pos.year - 1 : ''}</span>
      </button>
      <button type="button" className="tl-pad-right" disabled={pos.year === YEAR_END} onClick={() => onMove(step(pos, 1, 0))} aria-label={`Avancer en ${pos.year + 1}`}>
        <span className="tl-pad-label">{pos.year < YEAR_END ? pos.year + 1 : ''}</span>
        <span aria-hidden="true">→</span>
      </button>
      <button type="button" className="tl-pad-down" disabled={!down} onClick={() => onMove(step(pos, 0, 1))} aria-label={down ? `Traverser vers ${down.name}, en ${pos.year}` : 'Dernier chemin'}>
        <span aria-hidden="true">↓</span>
        <span className="tl-pad-label">{down?.name ?? '—'}</span>
      </button>
      <p className="tl-pad-hint" id="tl-keys">
        Flèches : se déplacer · Maj + flèche : jalon suivant · Entrée : épingler · Échap : reprendre la visite
      </p>
    </nav>
  );
}
