import { Component, Suspense, lazy, useState } from "react";
import { MODES } from "../data/events";
import { unlockedStamps } from "../data/achievements";
import { openFamily, resume, showMapIntro, startJourney } from "../state/journey";
import { getState, update, useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { hasWebGL } from "../../../lib/webgl";
import { ConnectionPill, LanguageToggle } from "./ConnectionPill";
import { OfflinePrep } from "./OfflinePrep";
import { SettingsPanel } from "./SettingsPanel";
import { Icon } from "./Icon";
import { Pictogram } from "./Pictogram";
import { Brand, TitleBlock } from "./Sheet";

const IntroDiorama3D = lazy(() => import("./IntroDiorama3D"));

class DioramaBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Cross-section of the three bores, drawn like a page of an engineering file. */
function SectionDrawing({ canShow3d, onShow3d }) {
  const t = useT();
  return (
    <figure className="drawing">
      {canShow3d && (
        <div className="drawing__bar">
          <span className="fig-no">FIG. 1 · 2D</span>
          <button type="button" className="diorama__chip" onClick={onShow3d}>
            <Icon name="cube" size={14} />
            {t("intro.diorama.mode3d")}
          </button>
        </div>
      )}
      <svg viewBox="0 0 520 220" role="img" aria-label={t("intro.drawing.caption")}>
        <defs>
          <pattern id="marl" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V10" className="drawing__hatch" />
          </pattern>
        </defs>
        <path d="M0 34 H520" className="drawing__sea-line" />
        <path d="M0 26 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" className="drawing__wave" />
        <rect x="0" y="62" width="520" height="158" fill="url(#marl)" className="drawing__marl" />
        <path d="M0 62 H520" className="drawing__seabed" />
        {/* rail · service · rail, 7.6 m and 4.8 m bores */}
        <circle cx="130" cy="146" r="38" className="drawing__bore" />
        <circle cx="260" cy="152" r="24" className="drawing__bore drawing__bore--service" />
        <circle cx="390" cy="146" r="38" className="drawing__bore" />
        <path d="M168 150 H236 M284 150 H352" className="drawing__passage" />
        <path d="M92 196 H168 M92 190 V202 M168 190 V202" className="drawing__dim" />
        <text x="130" y="214" textAnchor="middle" className="drawing__text">⌀ 7,6 m</text>
        <path d="M236 196 H284 M236 190 V202 M284 190 V202" className="drawing__dim" />
        <text x="260" y="214" textAnchor="middle" className="drawing__text">⌀ 4,8 m</text>
        <text x="130" y="150" textAnchor="middle" className="drawing__label">{t("intro.drawing.rail")}</text>
        <text x="260" y="156" textAnchor="middle" className="drawing__label drawing__label--small">{t("intro.drawing.service")}</text>
        <text x="390" y="150" textAnchor="middle" className="drawing__label">{t("intro.drawing.rail")}</text>
        <text x="8" y="54" className="drawing__text">{t("map.channel")}</text>
        <text x="512" y="84" textAnchor="end" className="drawing__text">{t("map.section.chalk")}</text>
      </svg>
      <figcaption>
        <span className="fig-no">FIG. 1</span> {t("intro.drawing.caption")}
      </figcaption>
    </figure>
  );
}

/** French terminal: what the crossing is, offline preparation, mode and view choice. */
export function Intro() {
  const t = useT();
  const journey = useStore((s) => s.journey);
  const view = useStore((s) => s.prefs.view);
  const sound = useStore((s) => s.prefs.sound);
  const settings = useStore((s) => s.ui.settings);
  const games = useStore((s) => s.games);
  const [mode, setMode] = useState(journey.mode ?? "demo");
  const [skipIntro, setSkipIntro] = useState(false);
  const [dioramaMode, setDioramaMode] = useState("3d");
  const webgl = hasWebGL();
  const canResume = journey.status === "paused" && journey.progress > 0 && journey.progress < 1;
  const minutes = (seconds) => Math.round(seconds / 60);
  const viewValue = view === "3d" ? "auto" : view;
  const show3dPreview = webgl && view !== "2d" && dioramaMode === "3d";
  const stamps = unlockedStamps({ journey, games });
  const earnedCount = stamps.filter((s) => s.earned).length;

  const start = () => (skipIntro ? startJourney(mode) : showMapIntro(mode));

  return (
    <main id="main" className="intro page">
      <header className="masthead">
        <Brand subtitle={t("brand.experience")} />
        <div className="masthead__tools">
          <ConnectionPill />
          <LanguageToggle />
          <button
            type="button"
            className="icon-button"
            onClick={() => update("prefs", { sound: !getState().prefs.sound })}
            aria-pressed={sound}
            aria-label={t(sound ? "hud.soundOff" : "hud.soundOn")}
            title={t(sound ? "hud.soundOff" : "hud.soundOn")}
          >
            <Icon name={sound ? "sound" : "mute"} size={18} />
          </button>
          <div className="popover-anchor">
            <button
              type="button"
              className="icon-button"
              onClick={() => update("ui", { settings: !settings })}
              aria-expanded={Boolean(settings)}
              aria-label={t("hud.settings")}
              title={t("hud.settings")}
            >
              <Icon name="settings" size={18} />
            </button>
            {settings && <SettingsPanel />}
          </div>
        </div>
      </header>

      <div className="intro__grid">
        <section className="intro__hero" aria-labelledby="intro-title">
          <p className="kicker">{t("intro.kicker")}</p>
          <h1 id="intro-title" className="display">
            The Humanity
            <br />
            Crossing
          </h1>
          <p className="intro__subtitle">{t("intro.subtitle")}</p>
          <p className="lead">{t("intro.lead")}</p>

          <dl className="facts" aria-label={t("intro.factsLabel")}>
            <div>
              <dt>≈ 35 min</dt>
              <dd>{t("intro.fact.duration")}</dd>
            </div>
            <div>
              <dt>50 km</dt>
              <dd>{t("intro.fact.length")}</dd>
            </div>
            <div>
              <dt>5</dt>
              <dd>{t("intro.fact.events")}</dd>
            </div>
          </dl>

          {show3dPreview ? (
            <DioramaBoundary fallback={<SectionDrawing canShow3d={false} />}>
              <Suspense fallback={<SectionDrawing canShow3d={false} />}>
                <IntroDiorama3D onFallback2D={() => setDioramaMode("2d")} />
              </Suspense>
            </DioramaBoundary>
          ) : (
            <SectionDrawing canShow3d={webgl && view !== "2d"} onShow3d={() => setDioramaMode("3d")} />
          )}

          <section className="sheet sheet--quiet stamps-bar" aria-label={t("intro.stamps")}>
            <div className="stamps-bar__head">
              <span className="fig-no">{t("intro.stamps")}</span>
              <span className="stamps-bar__count">{t("intro.stamps.count", { n: earnedCount, total: stamps.length })}</span>
            </div>
            <ul className="stamps-list">
              {stamps.map((stamp) => (
                <li key={stamp.id} className={`stamp-pill${stamp.earned ? " is-earned" : ""}`}>
                  <Pictogram name={stamp.icon} size={18} />
                  <span>{t(`stamp.${stamp.id}`)}</span>
                </li>
              ))}
            </ul>
          </section>
        </section>

        <aside className="intro__side">
          <section className="sheet board-panel" aria-labelledby="board-title">
            <h2 id="board-title" className="sheet__title">
              <span className="sheet__no">A</span>
              {t("intro.mode")}
            </h2>
            <fieldset className="choice">
              <legend className="visually-hidden">{t("intro.mode")}</legend>
              {["demo", "journey"].map((value) => (
                <label key={value} className={`choice__option${mode === value ? " is-selected" : ""}`}>
                  <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} />
                  <span className="choice__title">{t(`intro.mode.${value}`)}</span>
                  <span className="choice__meta">{t(`intro.mode.${value}.meta`, { min: minutes(MODES[value].duration) })}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="choice choice--compact">
              <legend>{t("intro.view")}</legend>
              {[
                ["auto", webgl ? "intro.view.3d" : "intro.view.auto2d"],
                ["2d", "intro.view.2d"],
              ].map(([value, key]) => (
                <label key={value} className={`choice__option${viewValue === value ? " is-selected" : ""}`}>
                  <input type="radio" name="view" value={value} checked={viewValue === value} onChange={() => update("prefs", { view: value })} />
                  <span className="choice__title">{t(key)}</span>
                </label>
              ))}
            </fieldset>

            <label className="check">
              <input type="checkbox" checked={skipIntro} onChange={(e) => setSkipIntro(e.target.checked)} />
              {t("intro.skip")}
            </label>

            <div className="intro__actions">
              <button type="button" className="button button--primary button--wide" onClick={start}>
                {t("intro.start")}
              </button>
              {canResume && (
                <button type="button" className="button button--ghost" onClick={resume}>
                  <Icon name="play" size={16} />
                  {t("intro.resume", { p: Math.round(journey.progress * 100) })}
                </button>
              )}
              <button type="button" className="button button--ghost" onClick={() => openFamily("hub")}>
                <Icon name="dice" size={18} />
                {t("intro.family")}
              </button>
            </div>
          </section>

          <OfflinePrep />

          <section className="sheet sheet--quiet">
            <h2 className="sheet__title">
              <span className="sheet__no">C</span>
              {t("intro.how.title")}
            </h2>
            <ol className="steps">
              <li>{t("intro.how.1")}</li>
              <li>{t("intro.how.2")}</li>
              <li>{t("intro.how.3")}</li>
            </ol>
          </section>
        </aside>
      </div>

      <TitleBlock sheet="01" />
    </main>
  );
}
