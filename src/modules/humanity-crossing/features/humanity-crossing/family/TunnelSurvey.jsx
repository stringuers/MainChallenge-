import { useState } from "react";
import { Pictogram } from "../components/Pictogram";
import { useT } from "../hooks/useT";
import { update, useStore } from "../state/store";

const SECTORS = [
  { id: "france", number: "01", title: "game.explore.sector1.title", fact: "game.explore.sector1.fact", icon: "tunnel" },
  { id: "passages", number: "02", title: "game.explore.sector2.title", fact: "game.explore.sector2.fact", icon: "cross-passage" },
  { id: "undersea", number: "03", title: "game.explore.sector3.title", fact: "game.explore.sector3.fact", icon: "chalk" },
  { id: "britain", number: "04", title: "game.explore.sector4.title", fact: "game.explore.sector4.fact", icon: "tunnel" },
];

export function TunnelSurvey() {
  const t = useT();
  const visited = useStore((state) => state.games.explore.visited);
  const firstUnvisited = SECTORS.findIndex((sector) => !visited.includes(sector.id));
  const [active, setActive] = useState(firstUnvisited < 0 ? 0 : firstUnvisited);
  const sector = SECTORS[active];
  const inspected = visited.includes(sector.id);
  const complete = visited.length === SECTORS.length;

  function inspectSector() {
    if (inspected) return;
    update("games", (games) => ({
      explore: { visited: [...new Set([...games.explore.visited, sector.id])] },
    }));
  }

  return (
    <section className="game tunnel-survey">
      <header className="game__head">
        <div>
          <p className="tunnel-survey__kicker">{t("game.explore.kicker")}</p>
          <h2>{t("game.explore.title")}</h2>
          <p className="tunnel-survey__intro">{t("game.explore.intro")}</p>
        </div>
        <div className="game__score">
          <strong>{visited.length}/4</strong>
          <span>{t("game.explore.visitedCount", { n: visited.length })}</span>
        </div>
      </header>

      <div className="tunnel-survey__scene" aria-hidden="true">
        <div className="tunnel-survey__bore"><span /><span /><span /></div>
        <div className="tunnel-survey__rails"><i /><i /></div>
        <div className="tunnel-survey__scene-label">{sector.number}<span> / 04</span></div>
        <Pictogram name={sector.icon} size={38} />
      </div>

      <ol className="tunnel-survey__stops" aria-label={t("game.explore.stopLabel")}>
        {SECTORS.map((item, index) => {
          const isVisited = visited.includes(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`tunnel-survey__stop${index === active ? " is-active" : ""}${isVisited ? " is-visited" : ""}`}
                onClick={() => setActive(index)}
                aria-current={index === active ? "step" : undefined}
              >
                <span className="tunnel-survey__marker">
                  {isVisited ? <Pictogram name="done" size={16} /> : item.number}
                </span>
                <span>{t(item.title)}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={`tunnel-survey__report${inspected ? " is-inspected" : ""}`}>
        <div className="tunnel-survey__report-icon"><Pictogram name={sector.icon} size={30} /></div>
        <div className="tunnel-survey__report-copy">
          <p className="tunnel-survey__report-label">{sector.number} / {t("game.explore.kicker")}</p>
          <h3>{t(sector.title)}</h3>
          {inspected ? (
            <p>{t(sector.fact)}</p>
          ) : (
            <p>{t("game.explore.inspect")}</p>
          )}
        </div>
        {!inspected && (
          <button type="button" className="button button--primary" onClick={inspectSector}>
            {t("game.explore.inspect")}
          </button>
        )}
      </div>

      {complete && (
        <p className="tunnel-survey__complete" role="status" aria-live="polite">
          <Pictogram name="done" size={20} />
          {t("game.explore.complete")}
        </p>
      )}
    </section>
  );
}
