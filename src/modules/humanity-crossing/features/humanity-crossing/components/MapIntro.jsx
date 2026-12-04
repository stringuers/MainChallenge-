import { Component, Suspense, lazy, useEffect, useState } from "react";
import { getState, useStore } from "../state/store";
import { enterOfflineJourney, startJourney } from "../state/journey";
import { useT } from "../hooks/useT";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { hasWebGL } from "../../../lib/webgl";
import { ConnectionPill, LanguageToggle } from "./ConnectionPill";
import { Brand } from "./Sheet";
import { Icon } from "./Icon";

const MapIntro3D = lazy(() => import("./MapIntro3D"));

class MapBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// Schematic map of the Strait of Dover from approximate coastline coordinates
// (lat, lon). Equirectangular projection with a cos(51°) correction.
const LON0 = 0.4;
const LAT0 = 51.45;
const K = 1000;
const project = ([lat, lon]) => [((lon - LON0) * 0.63 * K).toFixed(1), ((LAT0 - lat) * K).toFixed(1)];
const path = (points, close) => "M" + points.map((p) => project(p).join(",")).join(" L") + (close ? " Z" : "");

const UK_COAST = [
  [50.8, 0.4], [50.84, 0.57], [50.92, 0.78], [50.91, 0.98], [50.98, 0.97], [51.04, 1.05], [51.07, 1.15],
  [51.11, 1.28], [51.14, 1.37], [51.22, 1.4], [51.3, 1.39], [51.37, 1.45], [51.4, 1.38], [51.45, 1.3],
];
const FR_COAST = [
  [50.45, 1.58], [50.52, 1.59], [50.63, 1.57], [50.73, 1.6], [50.8, 1.61], [50.87, 1.58], [50.91, 1.67],
  [50.95, 1.86], [50.99, 2.05], [51.02, 2.2], [51.05, 2.37], [51.09, 2.5],
];
const UK_LAND = path([...UK_COAST, [51.45, 0.4]], true);
const FR_LAND = path([...FR_COAST, [50.45, 2.5]], true);
const FOLKESTONE = project([51.095, 1.13]);
const COQUELLES = project([50.93, 1.81]);
const ROUTE = `M${FOLKESTONE.join(",")} Q${project([51.03, 1.45]).join(",")} ${COQUELLES.join(",")}`;

const STEPS = ["map", "route", "section", "descend"];
const STEP_MS = 5200;
const TUNNEL_TRANSITION_MS = 2000;

function MapIntro2DVisual() {
  const t = useT();
  return (
    <div className="map-intro__visual" aria-hidden="true">
      <svg className="map" viewBox="0 0 1323 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" className="map__grid" />
          </pattern>
          <pattern id="land-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <path d="M0 0V8" className="map__hatch" />
          </pattern>
        </defs>
        <rect width="1323" height="1000" className="map__sea" />
        <rect width="1323" height="1000" fill="url(#grid)" />
        <path d={UK_LAND} className="map__land" />
        <path d={FR_LAND} className="map__land" />
        <path d={UK_LAND} fill="url(#land-hatch)" />
        <path d={FR_LAND} fill="url(#land-hatch)" />
        <path d={ROUTE} className="map__route" pathLength="1" />
        <circle cx={FOLKESTONE[0]} cy={FOLKESTONE[1]} r="9" className="map__dot" />
        <circle cx={COQUELLES[0]} cy={COQUELLES[1]} r="9" className="map__dot" />
        <text x={project([51.3, 0.75])[0]} y={project([51.3, 0.75])[1]} className="map__country">{t("map.uk")}</text>
        <text x={project([50.62, 1.95])[0]} y={project([50.62, 1.95])[1]} className="map__country">{t("map.france")}</text>
        {/* Positioned in upper-right strait channel so the bottom-left briefing panel never overlaps it */}
        <text x={project([51.23, 1.88])[0]} y={project([51.23, 1.88])[1]} className="map__sea-label">{t("map.channel")}</text>
        <text x={+FOLKESTONE[0] - 18} y={+FOLKESTONE[1] - 22} className="map__town" textAnchor="end">Folkestone</text>
        <text x={+COQUELLES[0] + 18} y={+COQUELLES[1] + 36} className="map__town">Coquelles · Calais</text>
      </svg>

      <svg className="section" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="sea" width="14" height="8" patternUnits="userSpaceOnUse">
            <path d="M0 5 q3.5 -4 7 0 t7 0" className="section__wave" />
          </pattern>
          <pattern id="chalk-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V9" className="section__hatch" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="1200" height="150" className="section__sky" />
        <path d="M0 150 H1200 V240 Q900 262 600 268 Q300 262 0 236 Z" className="section__sea" />
        <path d="M0 150 H1200 V240 Q900 262 600 268 Q300 262 0 236 Z" fill="url(#sea)" />
        <path d="M0 236 Q300 262 600 268 Q900 262 1200 240 V600 H0 Z" className="section__seabed" />
        <path d="M0 300 Q300 338 600 344 Q900 338 1200 302 V400 Q900 440 600 446 Q300 440 0 396 Z" className="section__chalk" />
        <path d="M0 300 Q300 338 600 344 Q900 338 1200 302 V400 Q900 440 600 446 Q300 440 0 396 Z" fill="url(#chalk-hatch)" />
        <path d="M60 140 C200 450 1000 450 1140 140" className="section__tunnel" pathLength="1" />
        <text x="70" y="120" className="section__label">Folkestone</text>
        <text x="1130" y="120" className="section__label" textAnchor="end">Coquelles</text>
        <text x="600" y="210" className="section__label section__label--sea" textAnchor="middle">{t("map.section.sea")}</text>
        <text x="600" y="322" className="section__label" textAnchor="middle">{t("map.section.tunnel")}</text>
        <text x="600" y="425" className="section__label section__label--chalk" textAnchor="middle">{t("map.section.chalk")}</text>
      </svg>

      <div className="descend">
        <div className="descend__ring" />
        <div className="descend__ring" />
        <div className="descend__ring" />
      </div>
    </div>
  );
}

/** Cinematic opening: 3D Strait of Dover flyover → seabed cutaway → portal descent (with 2D fallback). */
export function MapIntro() {
  const t = useT();
  const reducedMotion = useReducedMotion();
  const view = useStore((s) => s.prefs.view);
  const net = useStore((s) => s.net);
  const [step, setStep] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const mode = getState().journey.mode;
  const localMode = net !== "online";
  const begin = () => {
    if (localMode) {
      setIsEntering(true);
      return;
    }
    startJourney(mode);
  };
  const use3d = !localMode && view !== "2d" && hasWebGL();

  useEffect(() => {
    if (!isEntering) return;
    const timer = window.setTimeout(enterOfflineJourney, reducedMotion ? 0 : TUNNEL_TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [isEntering, reducedMotion]);

  useEffect(() => {
    if (!autoplay || localMode) return;
    const delay = reducedMotion ? 900 : STEP_MS;
    const timer = setTimeout(() => (step < STEPS.length - 1 ? setStep(step + 1) : begin()), delay);
    return () => clearTimeout(timer);
  }, [step, autoplay, localMode, reducedMotion]);

  useEffect(() => {
    const onKey = (event) => !localMode && event.key === "Escape" && begin();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [localMode, mode]);

  const name = STEPS[step];
  const fallback2d = <MapIntro2DVisual />;

  return (
    <main
      id="main"
      aria-busy={isEntering || undefined}
      className={`map-intro map-intro--${name}${localMode ? " map-intro--offline" : ""}${isEntering ? " is-entering" : ""}${reducedMotion ? " is-still" : ""}`}
    >
      {use3d ? (
        <MapBoundary fallback={fallback2d}>
          <Suspense fallback={fallback2d}>
            <MapIntro3D step={step} reducedMotion={reducedMotion} />
          </Suspense>
        </MapBoundary>
      ) : (
        fallback2d
      )}

      <header className={`map-intro__top${localMode ? " map-intro__top--offline" : ""}`}>
        {localMode ? (
          <>
            <span className="map-intro__offline-label">{t("offline.entry.status")}</span>
            <LanguageToggle />
          </>
        ) : (
          <>
            <Brand small subtitle="The Humanity Crossing" />
            <div className="masthead__tools">
              <span className="sheet-tag">02/04</span>
              <ConnectionPill />
              <LanguageToggle />
            </div>
          </>
        )}
      </header>

      <section className="map-intro__panel sheet" aria-live="polite">
        {localMode ? (
          <>
            <p className="kicker">{t("offline.map.kicker", { n: step + 1, total: STEPS.length })}</p>
            <h1>{t(`map.${name}.title`)}</h1>
            <p>{t(`map.${name}.text`)}</p>
            <p className="fine-print">{t("map.schematic")}</p>
          </>
        ) : (
          <>
            <p className="kicker">{t("map.step", { n: step + 1, total: STEPS.length })}</p>
            <h1>{t(`map.${name}.title`)}</h1>
            <p>{t(`map.${name}.text`)}</p>
            <p className="fine-print">{t("map.schematic")}</p>
          </>
        )}
        <div className="map-intro__dots" role={localMode ? "group" : undefined} aria-label={localMode ? t("map.stepList") : undefined}>
          {localMode
            ? STEPS.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  className={i === step ? "is-on" : ""}
                  aria-label={t("map.step", { n: i + 1, total: STEPS.length })}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => setStep(i)}
                  disabled={isEntering}
                >
                  {String(i + 1).padStart(2, "0")}
                </button>
              ))
            : STEPS.map((s, i) => (
                <span key={s} className={i <= step ? "is-on" : ""} />
              ))}
        </div>
        {localMode ? (
          <div className={`map-intro__controls${step === STEPS.length - 1 ? " is-final" : ""}`}>
            <button type="button" className="button button--ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0 || isEntering}>
              <Icon name="back" size={16} />
              {t("map.prev")}
            </button>
            {step < STEPS.length - 1 ? (
              <button type="button" className="button button--primary" onClick={() => setStep(step + 1)} disabled={isEntering}>
                {t("map.next")}
              </button>
            ) : (
              <button type="button" className="button button--primary" onClick={begin} disabled={isEntering}>
                {t("offline.map.enter")}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="map-intro__controls">
              <button type="button" className="button button--ghost" onClick={() => { setAutoplay(false); setStep(Math.max(0, step - 1)); }} disabled={step === 0}>
                <Icon name="back" size={16} />
                {t("map.prev")}
              </button>
              <button type="button" className="button button--ghost" onClick={() => setAutoplay(!autoplay)} aria-pressed={!autoplay}>
                <Icon name={autoplay ? "pause" : "play"} size={16} />
                {autoplay ? t("map.pause") : t("map.play")}
              </button>
              {step < STEPS.length - 1 ? (
                <button type="button" className="button button--ghost" onClick={() => { setAutoplay(false); setStep(step + 1); }}>
                  {t("map.next")}
                  <Icon name="arrow" size={16} />
                </button>
              ) : (
                <button type="button" className="button button--primary" onClick={begin}>
                  {t("map.board")}
                </button>
              )}
            </div>
            <button type="button" className="link-button" onClick={begin}>
              {t("map.skip")}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
