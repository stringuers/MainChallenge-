import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { WORLDS, YEAR_START, YEAR_END, YEAR_PIVOT, EVIDENCE_LABEL, byWorld, byYear, worldOf } from '../../data';
import type { WorldId } from '../../data';
import type { Stop } from '../../lib/timeline';
import { stopKey } from '../../lib/timeline';

interface Props {
  selected: Stop;
  world: WorldId;
  flat: boolean;
  onSelect: (s: Stop) => void;
  onPreview: (s: Stop | null) => void;
  /** Se déplacer sans épingler (flèches, clic sur un chemin). */
  onMove: (s: { year: number; world: WorldId }) => void;
  discovered?: Record<string, number>;
}
const percent = (year: number) => ((year - YEAR_START) / (YEAR_END - YEAR_START)) * 100 + '%';

export function SpacePlan({selected, world, flat, onSelect, onPreview, onMove, discovered = {}}: Props) {
  const index = WORLDS.findIndex(w => w.id === world);
  const scroll = useRef<HTMLDivElement>(null);
  const position = useRef<HTMLDivElement>(null);
  const go = (year: number, domain: WorldId) => onMove({ year, world: domain });
  const move = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let domain = index;
    let year = selected.year;
    switch (event.key.toLowerCase()) {
      case 'arrowleft': case 'q': case 'a': year--; break;
      case 'arrowright': case 'd': year++; break;
      case 'arrowup': case 'z': case 'w': domain--; break;
      case 'arrowdown': case 's': domain++; break;
      case 'home': year = YEAR_START; break;
      case 'end': year = YEAR_END; break;
      default: return;
    }
    event.preventDefault();
    position.current?.focus({preventScroll:true});
    go(Math.min(YEAR_END, Math.max(YEAR_START,year)), WORLDS[Math.min(WORLDS.length-1, Math.max(0,domain))].id);
  };
  useLayoutEffect(() => {
    const viewport = scroll.current;
    const pin = viewport?.querySelector<HTMLElement>('.space-here');
    if (!pin || !viewport) return;
    const x = pin.getBoundingClientRect().left - viewport.getBoundingClientRect().left;
    if (x < 125 || x > viewport.clientWidth - 24) viewport.scrollLeft += x - viewport.clientWidth * .6;
  }, [selected.year, world]);
  const neighbours = byYear(selected.year).filter(e => e.world !== world);
  return <section className={'space-plan' + (flat ? ' flat' : '')} aria-label="Plan des six domaines" onKeyDown={move}>
    <div className="space-toolbar" tabIndex={0} ref={position} aria-label="Déplacement sur le plan, flèches pour changer d’année et de domaine">
      <strong aria-live="polite">{worldOf(world).name} · {selected.year}</strong>
      <button aria-label="Année précédente" disabled={selected.year === YEAR_START} onClick={() => go(selected.year-1, world)}>←</button>
      <button aria-label="Année suivante" disabled={selected.year === YEAR_END} onClick={() => go(selected.year+1, world)}>→</button>
      <span>Flèches pour circuler · touchez un domaine pour traverser</span>
    </div>
    <div className="space-scroll" ref={scroll}><div className="space-board">
      <div className="space-scale">{[2006,2016,YEAR_PIVOT,2036,2046].map(y => <span key={y} style={{left:percent(y)}}>{y}</span>)}</div>
      {WORLDS.map(w => <div className="space-row" key={w.id} style={{'--lane':w.accent} as CSSProperties}>
        <button className="space-name" aria-pressed={world===w.id} onClick={() => go(selected.year,w.id)}>{w.name}</button>
        <div className="space-lane" onClick={event => {
          if(event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          go(Math.round(YEAR_START + Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width))*(YEAR_END-YEAR_START)),w.id);
        }}>
          <i aria-hidden="true" className={world === w.id ? 'space-here' : 'space-ghost'} style={{left:percent(selected.year)}} />
          {byWorld(w.id).map(e => {
            const peers = byYear(e.year).filter(p => p.world===w.id);
            const stop = {year:e.year,id:e.id};
            return <button key={e.id} className={'space-marker '+(e.evidence==='histoire'?'past':'future')+(discovered[e.id]?' is-restored':'')} style={{left:percent(e.year), top:'calc(50% + '+((peers.indexOf(e)-(peers.length-1)/2)*16)+'px)'}}
              aria-label={[e.dateLabel,e.title,EVIDENCE_LABEL[e.evidence],...(discovered[e.id]?['fragment restauré']:[])].join(' · ')} aria-pressed={selected.id===e.id} data-stop={stopKey(stop)}
              title={e.short} onFocus={() => onPreview(stop)} onBlur={() => onPreview(null)}
              onPointerEnter={ev => ev.pointerType !== 'touch' && onPreview(stop)} onPointerLeave={() => onPreview(null)}
              onClick={() => onSelect(stop)}><i /></button>;
          })}
        </div>
      </div>)}
    </div></div>
    <div className="space-legend"><span>● Histoire documentée</span><span>◇ Futurs possibles</span><span className="space-cross">2026 · Allée transversale</span></div>
    {neighbours.length > 0 && <div className="space-neighbours"><span>Ailleurs en {selected.year}</span>{neighbours.map(e => <button key={e.id} onClick={() => onSelect({year:e.year,id:e.id})}>{worldOf(e.world).name} · {e.short} ↗</button>)}</div>}
  </section>;
}
