import { useId } from 'react';
import { CONNECTIONS, YEAR_END, YEAR_PIVOT, YEAR_START, YEARS, EVIDENCE_LABEL } from '../data';
import { useAtlas } from '../lib/store';
import { href } from '../lib/router';
import { FRAGMENTS, arcPath, fragmentCentre, fragmentOf, fragmentPath, ringRadius, RING_THICK, yearAngle, yearEdge } from '../lib/sculpture';

interface Props {
  /** 'progress' : seuls les éclats restaurés sont des liens. 'explore' : tous le sont (version sans 3D de l'Observatoire). */
  mode?: 'progress' | 'explore';
  labels?: boolean;
  className?: string;
  title?: string;
}

const C = 500;
const R = 400;

/**
 * La sculpture de mémoire vivante, en SVG.
 * Angle = année (2006 en haut, sens horaire) · anneau = monde · éclat = exposition.
 * Plein = restauré · contour dérivant = encore effacé · hachuré = futur possible.
 */
export function Sculpture({ mode = 'progress', labels = true, className = '', title }: Props) {
  const { discovered } = useAtlas();
  const uid = useId().replace(/:/g, '');
  const count = FRAGMENTS.filter((f) => discovered[f.id]).length;
  const progress = count / FRAGMENTS.length;
  const links = CONNECTIONS.filter((c) => discovered[c.a] && discovered[c.b]);

  return (
    <svg
      className={`sculpture ${className}`}
      viewBox="0 0 1000 1000"
      role="group"
      aria-label={title ?? `Sculpture de mémoire : ${count} fragments restaurés sur ${FRAGMENTS.length}.`}
    >
      <defs>
        <pattern id={`h-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="7" height="7" fill="var(--amber)" opacity="0.16" />
          <line x1="0" y1="0" x2="0" y2="7" stroke="var(--amber)" strokeWidth="2.2" />
        </pattern>
        <radialGradient id={`g-${uid}`}>
          <stop offset="0" stopColor="var(--amber)" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="var(--amber)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* anneaux des six mondes */}
      <g className="sc-guides" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={C} cy={C} r={(ringRadius(i) + RING_THICK / 2) * R} />
        ))}
      </g>

      {/* anneau chronologique : trait plein = histoire, tirets = futur */}
      <g className="sc-chrono" aria-hidden="true">
        <path className="sc-past" d={arcPath(1.03, yearEdge(YEAR_START), yearEdge(YEAR_PIVOT), C, C, R)} />
        <path className="sc-future" d={arcPath(1.03, yearEdge(YEAR_PIVOT), yearEdge(YEAR_END + 1) - 0.02, C, C, R)} />
        {YEARS.map((y) => {
          const a = yearEdge(y);
          const major = y === YEAR_START || y === YEAR_PIVOT || y === YEAR_END;
          const r0 = major ? 0.985 : 1.015;
          const r1 = major ? 1.075 : 1.045;
          return (
            <line
              key={y}
              className={y === YEAR_PIVOT ? 'sc-pivot' : ''}
              x1={C + Math.cos(a) * r0 * R}
              y1={C + Math.sin(a) * r0 * R}
              x2={C + Math.cos(a) * r1 * R}
              y2={C + Math.sin(a) * r1 * R}
            />
          );
        })}
        {labels &&
          [YEAR_START, YEAR_PIVOT, YEAR_END].map((y) => {
            const a = yearAngle(y);
            return (
              <text
                key={y}
                x={C + Math.cos(a) * 1.15 * R + (y === YEAR_START ? 4 : y === YEAR_END ? -4 : 0)}
                y={C + Math.sin(a) * 1.15 * R + 8}
                textAnchor={y === YEAR_START ? 'start' : y === YEAR_END ? 'end' : 'middle'}
                className={y === YEAR_PIVOT ? 'sc-year sc-year-pivot' : 'sc-year'}
              >
                {y}
              </text>
            );
          })}
      </g>

      {/* liens entre fragments restaurés */}
      <g className="sc-links" aria-hidden="true">
        {links.map((c) => {
          const fa = fragmentOf(c.a);
          const fb = fragmentOf(c.b);
          if (!fa || !fb) return null;
          const [x1, y1] = fragmentCentre(fa, C, C, R);
          const [x2, y2] = fragmentCentre(fb, C, C, R);
          return <path key={c.a + c.b} d={`M ${x1} ${y1} Q ${C} ${C} ${x2} ${y2}`} />;
        })}
      </g>

      {/* cœur lumineux : grandit avec la mémoire */}
      <circle cx={C} cy={C} r={50 + progress * 60} fill={`url(#g-${uid})`} aria-hidden="true" className="sc-glow" />
      <circle cx={C} cy={C} r={7 + progress * 9} className="sc-core" aria-hidden="true" />

      {/* éclats */}
      <g className="sc-fragments">
        {FRAGMENTS.map((f) => {
          const restored = !!discovered[f.id];
          const mid = (f.a0 + f.a1) / 2;
          const style = restored
            ? undefined
            : {
                transform: `translate(${(Math.cos(mid) * f.drift.out * R).toFixed(1)}px, ${(Math.sin(mid) * f.drift.out * R).toFixed(1)}px) rotate(${(f.drift.turn * 22).toFixed(1)}deg)`,
              };
          const cls = `frag${restored ? ' is-restored' : ''}${f.future ? ' is-future' : ''}`;
          const path = (
            <path
              className={cls}
              d={fragmentPath(f, C, C, R)}
              style={{ ...style, fill: restored && f.future ? `url(#h-${uid})` : undefined }}
            />
          );
          const label = `${f.exhibit.year} — ${f.exhibit.title} (${EVIDENCE_LABEL[f.exhibit.evidence]}${restored ? ', fragment restauré' : ', fragment effacé'})`;
          if (restored || mode === 'explore') {
            return (
              <a key={f.id} href={href(`/expo/${f.id}`)} aria-label={label} className="frag-link">
                <title>{label}</title>
                {path}
              </a>
            );
          }
          return (
            <g key={f.id} aria-hidden="true">
              {path}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
