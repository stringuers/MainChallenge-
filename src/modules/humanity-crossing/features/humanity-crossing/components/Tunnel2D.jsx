import { useEffect, useRef } from "react";
import { DISCOVERIES } from "../data/discoveries";
import { clock } from "../state/journey";
import { useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { useReducedMotion } from "../hooks/useReducedMotion";

const RINGS = 9;

/** Lightweight 2D crossing: CSS perspective rings plus a schematic route with the
 * shuttle's position. Same events, same games, no WebGL. */
export function Tunnel2D() {
  const t = useT();
  const root = useRef();
  const shuttle = useRef();
  const reducedMotion = useReducedMotion();
  const found = useStore((s) => s.games.found);

  useEffect(() => {
    let id;
    const tick = () => {
      const p = clock.progress;
      // rings drift towards the viewer as the journey advances
      const offset = reducedMotion ? 0 : (p * 900) % 1;
      root.current?.style.setProperty("--offset", offset.toFixed(4));
      // outbound left→right (Coquelles→Folkestone), return right→left
      const along = p <= 0.5 ? p / 0.5 : 1 - (p - 0.5) / 0.5;
      shuttle.current?.setAttribute("cx", (60 + along * 820).toFixed(1));
      shuttle.current?.setAttribute("cy", (40 + Math.sin(along * Math.PI) * 52).toFixed(1));
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [reducedMotion]);

  return (
    <div ref={root} className="tunnel2d">
      <div className="tunnel2d__rings" aria-hidden="true">
        {Array.from({ length: RINGS }, (_, i) => (
          <span key={i} style={{ "--i": i }} />
        ))}
      </div>
      <figure className="tunnel2d__route">
        <svg viewBox="0 0 940 120" role="img" aria-label={t("tunnel2d.routeLabel")}>
          <path d="M0 34 H940" className="tunnel2d__sea" />
          {[0, 10, 20, 30, 40, 50].map((km) => (
            <g key={km}>
              <path d={`M${60 + (km / 50.45) * 820} 112 V118`} className="tunnel2d__tick" />
              <text x={60 + (km / 50.45) * 820} y="114" textAnchor="middle" className="tunnel2d__km" dy="-4">
                {km}
              </text>
            </g>
          ))}
          <path d="M60 40 C250 110 690 110 880 40" className="tunnel2d__line" />
          <path d="M60 40 C250 110 690 110 880 40" className="tunnel2d__line-ink" />
          <text x="60" y="24" textAnchor="middle">Coquelles</text>
          <text x="880" y="24" textAnchor="middle">Folkestone</text>
          {DISCOVERIES.map((d) => {
            const along = d.at <= 0.5 ? d.at / 0.5 : 1 - (d.at - 0.5) / 0.5;
            const x = 60 + along * 820;
            const y = 40 + Math.sin(along * Math.PI) * 52;
            return <circle key={d.id} cx={x} cy={y} r="5" className={found.includes(d.id) ? "tunnel2d__found" : "tunnel2d__beacon"} />;
          })}
          <circle ref={shuttle} cx="60" cy="78" r="8" className="tunnel2d__shuttle" />
        </svg>
        <figcaption className="visually-hidden">{t("tunnel2d.caption")}</figcaption>
      </figure>
    </div>
  );
}
