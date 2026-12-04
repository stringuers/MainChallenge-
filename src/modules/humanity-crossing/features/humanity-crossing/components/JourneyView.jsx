import { Component, Suspense, lazy, useEffect, useMemo, useState } from "react";
import { JOURNEY_EVENTS, stageAt } from "../data/events";
import { DISCOVERIES } from "../data/discoveries";
import { clock, openFamily, pause, pushToast, resume, inspect } from "../state/journey";
import { update, useStore } from "../state/store";
import { useT, usePick } from "../hooks/useT";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { hasWebGL, isLowPower } from "../../../lib/webgl";
import { Hud } from "./Hud";
import { Tunnel2D } from "./Tunnel2D";
import { Icon } from "./Icon";

const TunnelScene = lazy(() => import("../scene/TunnelScene"));

/** If the 3D scene throws (driver, context loss…), fall back to 2D without losing the journey. */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    update("prefs", { view: "2d" });
    pushToast({ kind: "info", title: "toast.fallback.title", message: "toast.fallback.message", icon: "map" });
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Subtle locomotive windscreen silhouette framing the cab viewpoint. */
function CabFrame() {
  return (
    <div className="cab-frame" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none">
        <path d="M0 0 H1600 V900 H0 Z M86 92 L1514 92 L1472 784 L128 784 Z" fillRule="evenodd" className="cab-frame__body" />
        <path d="M86 92 L1514 92 L1472 784 L128 784 Z" className="cab-frame__rim" />
        {/* subtle windscreen divider post & corner grab handles */}
        <path d="M798 92 L798 148 M128 784 L156 710 M1472 784 L1444 710" className="cab-frame__strut" />
      </svg>
    </div>
  );
}

export function JourneyView() {
  const t = useT();
  const view = useStore((s) => s.prefs.view);
  const cameraMode = useStore((s) => s.prefs.camera ?? "cab");
  const cabFrame = useStore((s) => s.prefs.cabFrame !== false);
  const journey = useStore((s) => s.journey);
  const family = useStore((s) => s.ui.family);
  const inspecting = useStore((s) => s.ui.inspecting);
  const reducedMotion = useReducedMotion();
  const use3d = view !== "2d" && hasWebGL();
  const lowPower = useMemo(isLowPower, []);
  const running = journey.status === "running" && !family && !inspecting;

  // Space toggles pause, 1/2/3 switches camera viewpoint
  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest("input, textarea, select, [role=dialog]")) return;
      if (event.code === "Space" && event.target === document.body) {
        event.preventDefault();
        journey.status === "running" ? pause() : resume();
      }
      if (use3d && event.key === "1") update("prefs", { camera: "cab" });
      if (use3d && event.key === "2") update("prefs", { camera: "track" });
      if (use3d && event.key === "3") update("prefs", { camera: "side" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [journey.status, use3d]);

  return (
    <main id="main" className="journey">
      <div className="journey__stage">
        {use3d ? (
          <SceneBoundary fallback={<Tunnel2D />}>
            <Suspense fallback={<div className="scene-loading">{t("scene.loading")}</div>}>
              <TunnelScene
                mode={journey.mode}
                running={running || Boolean(inspecting)}
                reducedMotion={reducedMotion}
                lowPower={lowPower}
                cameraMode={cameraMode}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          <Tunnel2D />
        )}
      </div>

      {use3d && cabFrame && cameraMode === "cab" && <CabFrame />}

      <Hud />
      <StatusCard use3d={use3d} cameraMode={cameraMode} />
      <InspectPrompt />

      {journey.status === "paused" && !family && (
        <div className="pause-screen">
          <div className="sheet pause-card" role="dialog" aria-modal="false" aria-labelledby="pause-title">
            <h2 id="pause-title">{t("pause.title")}</h2>
            <p className="muted">{t("pause.text")}</p>
            <button type="button" className="button button--primary" onClick={resume} autoFocus>
              <Icon name="play" size={18} />
              {t("hud.resume")}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function StatusCard({ use3d, cameraMode }) {
  const t = useT();
  const progress = useStore((s) => s.journey.progress);
  const fired = useStore((s) => s.journey.fired);
  const found = useStore((s) => s.games.found);
  const stage = stageAt(progress);
  const last = [...JOURNEY_EVENTS].reverse().find((event) => fired.includes(event.id));

  return (
    <section className="route-sheet" aria-label={t("status.title")}>
      <header className="route-sheet__head">
        <span>{t("status.title")}</span>
        <span>{t(`stage.${stage}`)}</span>
      </header>
      <div className="route-sheet__event">
        {last ? (
          <>
            <span className={`disc disc--static${last.official ? " disc--official" : " disc--minor"}`} aria-hidden="true">
              {last.official ? last.number : <Icon name={last.icon} size={12} />}
            </span>
            <span>
              <small>{t("status.lastEvent")}</small>
              <strong>{t(`event.${last.id}.title`)}</strong>
            </span>
          </>
        ) : (
          <strong>{t("status.noEvent")}</strong>
        )}
      </div>
      <p className="route-sheet__hint">{t("status.hint")}</p>
      {use3d && (
        <div className="route-sheet__cam" role="group" aria-label={t("camera.label")}>
          <span className="route-sheet__cam-label">
            <Icon name="camera" size={13} />
            {t("camera.label")}
          </span>
          <div className="segmented segmented--compact">
            {["cab", "track", "side"].map((mode) => (
              <button key={mode} type="button" aria-pressed={cameraMode === mode} onClick={() => update("prefs", { camera: mode })}>
                {t(`camera.${mode}`)}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="route-sheet__row">
        <button type="button" className="button button--primary button--small" onClick={() => openFamily("hub")}>
          <Icon name="dice" size={16} />
          {t("hud.family")}
        </button>
        <button type="button" className="counter-button" onClick={() => openFamily("treasure")} aria-label={t("status.treasureLabel", { n: found.length, total: DISCOVERIES.length })}>
          <Icon name="search" size={16} />
          <span>
            {found.length}/{DISCOVERIES.length}
          </span>
        </button>
      </div>
    </section>
  );
}

/** Appears when an unfound inspection point is just ahead; works in 3D and 2D. */
function InspectPrompt() {
  const t = useT();
  const pick = usePick();
  const found = useStore((s) => s.games.found);
  const status = useStore((s) => s.journey.status);
  const blocked = useStore((s) => Boolean(s.ui.family || s.ui.inspecting));
  const [near, setNear] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = DISCOVERIES.find((d) => !found.includes(d.id) && d.at - clock.progress < 0.05 && d.at - clock.progress > -0.03);
      setNear(next ?? null);
    }, 200);
    return () => clearInterval(timer);
  }, [found]);

  useEffect(() => {
    if (!near || blocked) return;
    const onKey = (event) => {
      if (event.key.toLowerCase() === "e" && !event.target.closest("input, textarea")) inspect(near.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [near, blocked]);

  if (!near || blocked || status !== "running") return null;
  return (
    <button type="button" className="inspect-prompt" onClick={() => inspect(near.id)}>
      <span className="inspect-prompt__beacon" aria-hidden="true" />
      <span>
        <strong>{t("inspect.title")}</strong>
        <small>{t("inspect.hint", { side: t(`inspect.side.${near.side}`) })}</small>
      </span>
      <kbd>E</kbd>
      <span className="visually-hidden">{pick(near.title)}</span>
    </button>
  );
}
