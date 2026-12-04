import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { closeFamily, openFamily } from "../state/journey";
import { useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { DISCOVERIES } from "../data/discoveries";
import { BUILD_LEVELS } from "../data/build";
import { Icon } from "../components/Icon";
import { Pictogram } from "../components/Pictogram";
import { TreasureHunt } from "./TreasureHunt";
import { Quiz } from "./Quiz";
import { BuildCrossing } from "./BuildCrossing";
import { Memory } from "./Memory";
import { OfflineDecisionGame } from "./OfflineDecisionGame";
import { TunnelSurvey } from "./TunnelSurvey";
import "./family.css";
import "../premium.css";

const GAMES = [
  { id: "treasure", flagship: true },
  { id: "quiz" },
  { id: "build" },
  { id: "memory" },
  { id: "escape" },
  { id: "dispatch" },
  { id: "explore" },
];

/** Event 5 — "Pause en famille": offline games for all ages. */
export default function FamilyCenter() {
  const t = useT();
  const view = useStore((s) => s.ui.family);
  const screen = useStore((s) => s.journey.screen);
  const games = useStore((s) => s.games);
  const heading = useRef();
  const inJourney = screen === "journey";
  const panel = useRef();

  useLayoutEffect(() => {
    if (!panel.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from(panel.current, { y: 34, opacity: 0, scale: .985, duration: .52, ease: "power3.out" });
      const cards = panel.current.querySelectorAll(".game-card");
      if (cards.length) gsap.from(cards, { y: 18, opacity: 0, stagger: .07, duration: .55, delay: .12, ease: "power3.out" });
    }, panel);
    return () => ctx.revert();
  }, [view]);

  useEffect(() => {
    heading.current?.focus();
  }, [view]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      view === "hub" ? closeFamily() : openFamily("hub");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  const progressFor = {
    treasure: `${games.found.length}/${DISCOVERIES.length}`,
    quiz: t("family.best", { n: Math.max(0, ...Object.values(games.quiz.best)) }),
    build: `${games.build.completed.length}/${BUILD_LEVELS.length}`,
    memory: t("family.best", { n: Math.max(0, ...Object.values(games.memory.best).map((b) => b.score ?? 0)) }),
    escape: games.escape.inProgress
      ? t("game.progress.inProgress")
      : games.escape.completed
        ? t("game.progress.complete")
        : t("game.progress.new"),
    dispatch: games.dispatch.inProgress
      ? t("game.progress.inProgress")
      : games.dispatch.completed
        ? t("game.progress.complete")
        : t("game.progress.new"),
    explore: t("game.explore.visitedCount", { n: games.explore.visited.length }),
  };

  return (
    <div className="modal-backdrop family-backdrop">
      <div className="family" ref={panel} role="dialog" aria-modal="true" aria-labelledby="family-title">
        <header className="family__bar">
          {view !== "hub" ? (
            <button type="button" className="button button--ghost button--small" onClick={() => openFamily("hub")}>
              <Icon name="back" size={16} />
              {t("family.allGames")}
            </button>
          ) : (
            <span className="offline-stamp">
              <Icon name="wifi-off" size={14} />
              {t("family.offlineBadge")}
            </span>
          )}
          <button type="button" className="button button--primary button--small" onClick={closeFamily}>
            {inJourney ? t("family.backToTunnel") : t("family.close")}
            <Icon name="close" size={16} />
          </button>
        </header>

        <div className="family__content">
          <h1 id="family-title" ref={heading} tabIndex={-1} className={view === "hub" ? "" : "visually-hidden"}>
            {t("family.title")}
          </h1>
          {view === "hub" && (
            <>
              <p className="lead">{t("family.intro")}</p>
              <div className="game-grid">
                {GAMES.map((game, index) => (
                  <button key={game.id} type="button" className={`game-card${game.flagship ? " game-card--flagship" : ""}`} onClick={() => openFamily(game.id)}>
                    <span className="game-card__no" aria-hidden="true">
                      {t("family.plate", { n: index + 1 })}
                    </span>
                    <span className="game-card__icon" aria-hidden="true">
                      <Pictogram name={game.id} size={44} />
                    </span>
                    {game.flagship && <span className="game-card__tag">{t("family.flagship")}</span>}
                    <span className="game-card__title">{t(`game.${game.id}.title`)}</span>
                    <span className="game-card__text">{t(`game.${game.id}.goal`)}</span>
                    <span className="game-card__meta">
                      {t(`game.${game.id}.meta`)} · {progressFor[game.id]}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          {view === "treasure" && <TreasureHunt />}
          {view === "quiz" && <Quiz />}
          {view === "build" && <BuildCrossing />}
          {view === "memory" && <Memory />}
          {(view === "escape" || view === "dispatch") && <OfflineDecisionGame gameId={view} />}
          {view === "explore" && <TunnelSurvey />}
        </div>
      </div>
    </div>
  );
}
