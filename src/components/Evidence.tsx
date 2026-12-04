import { EVIDENCE_HELP, EVIDENCE_LABEL } from '../data';
import type { Evidence as Ev, Exhibit } from '../data';
import { worldOf } from '../data';
import { href } from '../lib/router';
import { useAtlas } from '../lib/store';

const DASH: Record<Ev, string | undefined> = {
  histoire: undefined,
  recherche: '9 3',
  plausible: '5 4',
  imagine: '1.5 4',
  question: '1.5 7',
};

/**
 * Étiquette de classification de la preuve.
 * Le statut est porté par le texte ET par le motif du trait (plein, tirets, pointillés) — jamais par la seule couleur.
 */
export function EvidenceTag({ evidence, compact = false }: { evidence: Ev; compact?: boolean }) {
  return (
    <span className={`ev ev-${evidence}`} title={EVIDENCE_HELP[evidence]}>
      <svg width="26" height="8" viewBox="0 0 26 8" aria-hidden="true">
        <line x1="1" y1="4" x2="25" y2="4" stroke="currentColor" strokeWidth="2.5" strokeDasharray={DASH[evidence]} strokeLinecap={evidence === 'imagine' || evidence === 'question' ? 'round' : 'butt'} />
      </svg>
      <span>{EVIDENCE_LABEL[evidence]}</span>
      {!compact && evidence === 'question' && <span aria-hidden="true"> ?</span>}
    </span>
  );
}

/** Entrée typographique vers une exposition (jamais une « carte »). */
export function ExhibitEntry({ e, showWorld = true, className = '' }: { e: Exhibit; showWorld?: boolean; className?: string }) {
  const { discovered } = useAtlas();
  const w = worldOf(e.world);
  return (
    <a className={`entry ${className}`} href={href(`/expo/${e.id}`)}>
      <span className="entry-year">{e.year}</span>
      <span className="entry-body">
        <span className="entry-meta">
          <EvidenceTag evidence={e.evidence} compact />
          {showWorld && <span className="entry-world">{w.name}</span>}
          {discovered[e.id] && <span className="entry-restored">Fragment restauré</span>}
        </span>
        <span className="entry-title">{e.title}</span>
        <span className="entry-hook">{e.hook}</span>
      </span>
      <span className="entry-arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
}

/** Ligne « où suis-je » commune à toutes les vues. */
export function Locator({ items }: { items: (string | { label: string; to: string })[] }) {
  return (
    <nav className="locator" aria-label="Fil d’Ariane">
      <ol>
        {items.map((it, i) => (
          <li key={i} aria-current={i === items.length - 1 ? 'page' : undefined}>
            {typeof it === 'string' ? it : <a href={href(it.to)}>{it.label}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
