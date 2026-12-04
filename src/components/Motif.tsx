import type { ReactNode } from 'react';
import type { WorldId } from '../data';
import { rng } from '../lib/hooks';

/** Courbe fermée organique autour d'un centre (rayon perturbé par quelques harmoniques). */
function blob(cx: number, cy: number, r: number, seed: number, wobble = 0.18, pts = 72): string {
  const rand = rng(seed);
  const h = [2, 3, 5].map((k) => ({ k, a: (rand() - 0.5) * wobble, p: rand() * Math.PI * 2 }));
  let d = '';
  for (let i = 0; i <= pts; i++) {
    const t = (i / pts) * Math.PI * 2;
    const rr = r * (1 + h.reduce((s, x) => s + x.a * Math.sin(x.k * t + x.p), 0));
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(t) * rr).toFixed(1)} ${(cy + Math.sin(t) * rr).toFixed(1)} `;
  }
  return d + 'Z';
}

const MOTIFS: Record<WorldId, () => ReactNode> = {
  // membranes superposées et petites molécules
  vivant: () => (
    <>
      {[210, 170, 132, 96, 60].map((r, i) => (
        <path key={r} d={blob(300, 300, r, 11 + i * 7, 0.2)} className={i === 2 ? 'm-accent' : 'm-line'} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = i * 0.9 + 0.3;
        const x = 300 + Math.cos(a) * (70 + i * 22);
        const y = 300 + Math.sin(a) * (70 + i * 22);
        return (
          <g key={i} className="m-dot">
            <circle cx={x} cy={y} r="5" />
            <line x1={x} y1={y} x2={x + 16} y2={y - 12} />
            <circle cx={x + 16} cy={y - 12} r="3" />
          </g>
        );
      })}
    </>
  ),
  // treillis précis, quelques liaisons actives
  intelligence: () => {
    const rand = rng(42);
    const pts: [number, number][] = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) pts.push([60 + i * 80, 60 + j * 80]);
    const links: ReactNode[] = [];
    pts.forEach(([x, y], i) => {
      if (rand() > 0.62) {
        const dx = rand() > 0.5 ? 80 : 0;
        const dy = dx ? (rand() > 0.5 ? 80 : -80) : 80;
        links.push(<line key={i} x1={x} y1={y} x2={x + dx} y2={y + dy} className={rand() > 0.7 ? 'm-accent' : 'm-line'} />);
      }
    });
    return (
      <>
        {links}
        {pts.map(([x, y], i) => (
          <rect key={i} x={x - 2.5} y={y - 2.5} width="5" height="5" className="m-fill" />
        ))}
      </>
    );
  },
  // courbes de niveau
  planete: () => (
    <>
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={blob(280 + i * 6, 320 - i * 5, 262 - i * 23, 5, 0.26 - i * 0.012)} className={i % 4 === 3 ? 'm-accent' : 'm-line'} />
      ))}
    </>
  ),
  // flux cinétiques
  transformation: () => (
    <>
      {Array.from({ length: 13 }, (_, i) => {
        let d = '';
        for (let x = 20; x <= 580; x += 10) {
          const y = 80 + i * 36 + Math.sin(x / 70 + i * 0.5) * (30 - Math.abs(i - 6) * 3) + (x / 580) * (i - 6) * -18;
          d += `${x === 20 ? 'M' : 'L'}${x} ${y.toFixed(1)} `;
        }
        return <path key={i} d={d} className={i === 6 || i === 3 ? 'm-accent' : 'm-line'} />;
      })}
    </>
  ),
  // orbites
  inconnu: () => (
    <>
      {[60, 110, 165, 225, 285].map((r, i) => (
        <g key={r} transform={`rotate(${-24 + i * 4} 300 300)`}>
          <ellipse cx="300" cy="300" rx={r} ry={r * 0.42} className={i === 3 ? 'm-accent' : 'm-line'} />
          <circle cx={300 + r * Math.cos(i * 1.7)} cy={300 + r * 0.42 * Math.sin(i * 1.7)} r={i === 3 ? 6 : 3.5} className="m-fill" />
        </g>
      ))}
      <circle cx="300" cy="300" r="12" className="m-fill" />
    </>
  ),
  // cadres d'archives reliés
  humanite: () => {
    const rand = rng(9);
    const frames = Array.from({ length: 9 }, () => ({ x: 40 + rand() * 430, y: 40 + rand() * 430, w: 60 + rand() * 80, h: 50 + rand() * 90 }));
    return (
      <>
        {frames.map((f, i) => {
          const n = frames[(i + 1) % frames.length];
          return <line key={`l${i}`} x1={f.x + f.w / 2} y1={f.y + f.h / 2} x2={n.x + n.w / 2} y2={n.y + n.h / 2} className="m-thread" />;
        })}
        {frames.map((f, i) => (
          <rect key={i} x={f.x} y={f.y} width={f.w} height={f.h} className={i % 4 === 1 ? 'm-accent m-frame' : 'm-line m-frame'} />
        ))}
      </>
    );
  },
};

/** Motif génératif propre à chaque monde — sa « langue créative ». Décoratif. */
export function Motif({ world, className = '' }: { world: WorldId; className?: string }) {
  return (
    <svg viewBox="0 0 600 600" className={`motif motif-${world} ${className}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {MOTIFS[world]()}
    </svg>
  );
}
