import { Component, Suspense, lazy, useState } from "react";
import { DISCOVERIES } from "../data/discoveries";
import { Icon } from "../components/Icon";
import { collect } from "../state/journey";
import { getState, update, useStore } from "../state/store";
import { useT, usePick } from "../hooks/useT";
import { hasWebGL } from "../../../lib/webgl";
import { chime } from "../../../lib/sound";
import { Pictogram } from "../components/Pictogram";

const TreasureHunt3D = lazy(() => import("./TreasureHunt3D"));

class TreasureBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Treasure2DScene({ found, hint, onPick, pick, t }) {
  return (
    <div className="treasure__scene">
      <svg className="treasure__art" viewBox="0 0 1000 560" aria-hidden="true">
        <defs>
          <pattern id="th-marl" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V12" className="art-hatch" />
          </pattern>
        </defs>
        <rect width="1000" height="560" className="art-rock" />
        <rect width="1000" height="120" className="art-sea" />
        <path d="M0 95 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" className="art-wave" />
        <path d="M0 120 Q500 150 1000 120 V172 Q500 198 0 168 Z" className="art-seabed" />
        <rect y="280" width="1000" height="220" fill="url(#th-marl)" className="art-chalk" />
        {/* three tunnels: rail, service, rail */}
        <circle cx="250" cy="390" r="120" className="art-tube" />
        <circle cx="250" cy="390" r="106" className="art-ring" />
        <circle cx="500" cy="400" r="70" className="art-tube art-tube--service" />
        <circle cx="750" cy="390" r="120" className="art-tube" />
        <circle cx="750" cy="390" r="106" className="art-ring" />
        <rect x="365" y="388" width="70" height="26" className="art-passage" />
        <rect x="565" y="388" width="70" height="26" className="art-passage" />
        <path d="M310 290 Q500 220 690 290" className="art-duct" />
        <path d="M150 470 H350 M650 470 H850" className="art-rail" />
        <path d="M250 270 V290 M750 270 V290" className="art-wire" />
      </svg>
      {DISCOVERIES.map((discovery, index) => {
        const isFound = found.includes(discovery.id);
        return (
          <button
            key={discovery.id}
            type="button"
            className={`hidden-object${isFound ? " is-found" : ""}${hint === discovery.id ? " is-hint" : ""}`}
            style={{ left: `${discovery.spot.x}%`, top: `${discovery.spot.y}%` }}
            onClick={() => onPick(discovery)}
            aria-label={isFound ? pick(discovery.title) : t("game.treasure.hidden", { n: index + 1 })}
          >
            <Pictogram name={discovery.id} size={22} />
          </button>
        );
      })}
    </div>
  );
}

/** Flagship game: 3D interactive three-bore cutaway explorer (with 2D blueprint fallback). */
export function TreasureHunt() {
  const t = useT();
  const pick = usePick();
  const found = useStore((s) => s.games.found);
  const viewPref = useStore((s) => s.prefs.view);
  const [open, setOpen] = useState(null);
  const [hint, setHint] = useState(null);
  const [mode3d, setMode3d] = useState(true);
  const complete = found.length === DISCOVERIES.length;
  const can3d = viewPref !== "2d" && hasWebGL();
  const show3d = can3d && mode3d;

  const pickObject = (discovery) => {
    collect(discovery.id);
    setOpen(discovery.id);
  };

  const showHint = () => {
    const next = DISCOVERIES.find((d) => !found.includes(d.id));
    if (!next) return;
    if (getState().prefs.sound) chime("sonar");
    setHint(next.id);
    setTimeout(() => setHint(null), 2800);
  };

  const current = DISCOVERIES.find((d) => d.id === open);
  const fallback2d = <Treasure2DScene found={found} hint={hint} onPick={pickObject} pick={pick} t={t} />;

  return (
    <section className="game treasure" aria-labelledby="treasure-title">
      <div className="game__head">
        <div>
          <h2 id="treasure-title">{t("game.treasure.title")}</h2>
          <p className="muted">{show3d ? t("game.treasure.orbitHint") : t("game.treasure.rules")}</p>
        </div>
        <div className="game__head-right">
          {can3d && (
            <div className="segmented segmented--compact" role="group" aria-label={t("settings.view")}>
              <button type="button" aria-pressed={mode3d} onClick={() => setMode3d(true)}>
                {t("game.treasure.view3d")}
              </button>
              <button type="button" aria-pressed={!mode3d} onClick={() => setMode3d(false)}>
                {t("game.treasure.view2d")}
              </button>
            </div>
          )}
          <div className="game__score" aria-live="polite">
            <strong>
              {found.length}/{DISCOVERIES.length}
            </strong>
            <span>{t("game.treasure.found")}</span>
          </div>
        </div>
      </div>

      {show3d ? (
        <TreasureBoundary fallback={fallback2d}>
          <Suspense fallback={fallback2d}>
            <TreasureHunt3D found={found} hint={hint} active={open} onPick={pickObject} pickTitle={pick} />
          </Suspense>
        </TreasureBoundary>
      ) : (
        fallback2d
      )}

      <div className="treasure__bottom">
        <ul className="inventory" aria-label={t("game.treasure.inventory")}>
          {DISCOVERIES.map((discovery, index) => {
            const isFound = found.includes(discovery.id);
            return (
              <li key={discovery.id} className={isFound ? "is-found" : ""}>
                <button
                  type="button"
                  onClick={() => (isFound ? setOpen(discovery.id) : show3d && pickObject(discovery))}
                  disabled={!isFound && !show3d}
                  aria-label={isFound ? pick(discovery.title) : show3d ? t("game.treasure.hidden", { n: index + 1 }) : t("game.treasure.empty")}
                  title={isFound ? pick(discovery.title) : t("game.treasure.hidden", { n: index + 1 })}
                >
                  {isFound ? <Pictogram name={discovery.id} size={22} /> : <span aria-hidden="true">?</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {!complete && (
          <button type="button" className="button button--ghost button--small" onClick={showHint}>
            {t("game.treasure.hint")}
          </button>
        )}
      </div>

      {current && (
        <div className="reveal-card" role="status">
          <span className="reveal-card__icon" aria-hidden="true">
            <Pictogram name={current.id} size={32} />
          </span>
          <div>
            <strong>{pick(current.title)}</strong>
            <p>{pick(current.fact)}</p>
          </div>
          <button type="button" className="icon-button" onClick={() => setOpen(null)} aria-label={t("a11y.dismiss")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      {complete && (
        <div className="complete-banner" role="status">
          <span className="stamp" aria-hidden="true">
            8/8
          </span>
          <div>
            <strong>{t("game.treasure.complete")}</strong>
            <p>{t("game.treasure.completeText")}</p>
          </div>
          <button type="button" className="button button--ghost button--small" onClick={() => update("games", { found: [] })}>
            {t("game.restart")}
          </button>
        </div>
      )}
    </section>
  );
}
