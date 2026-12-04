import { useState } from "react";
import { useT } from "../hooks/useT";
import { getState, update, useStore } from "../state/store";
import { Pictogram } from "../components/Pictogram";

const SCENARIOS = {
  escape: [
    { correct: 0, options: ["a", "b", "c"] },
    { correct: 0, options: ["a", "b", "c"] },
    { correct: 0, options: ["a", "b", "c"] },
  ],
  dispatch: [
    { correct: 0, options: ["a", "b"] },
    { correct: 0, options: ["a", "b"] },
    { correct: 1, options: ["a", "b"] },
  ],
};

export function OfflineDecisionGame({ gameId }) {
  const t = useT();
  const prefix = `game.${gameId}`;
  const saved = useStore((state) => state.games[gameId]);
  const stages = SCENARIOS[gameId];
  const savedStep = Number.isInteger(saved.step) && saved.step >= 0 && saved.step < stages.length ? saved.step : 0;
  const savedMistakes = Number.isInteger(saved.mistakes) && saved.mistakes >= 0 ? saved.mistakes : 0;
  const [step, setStep] = useState(() => saved.inProgress ? savedStep : 0);
  const [answer, setAnswer] = useState(null);
  const [mistakes, setMistakes] = useState(() => saved.inProgress ? savedMistakes : 0);
  const [finished, setFinished] = useState(false);
  const scenario = stages[step];

  function choose(index) {
    if (answer === true || finished) return;
    if (index === scenario.correct) {
      setAnswer(true);
      update("games", (games) => ({
        [gameId]: { ...games[gameId], inProgress: true, step, mistakes },
      }));
      return;
    }
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    setAnswer(false);
    update("games", (games) => ({
      [gameId]: { ...games[gameId], inProgress: true, step, mistakes: nextMistakes },
    }));
  }

  function continueGame() {
    if (step < stages.length - 1) {
      const nextStep = step + 1;
      setStep(nextStep);
      setAnswer(null);
      update("games", (games) => ({
        [gameId]: { ...games[gameId], inProgress: true, step: nextStep, mistakes },
      }));
      return;
    }
    const previousBest = getState().games[gameId].bestMistakes;
    const bestMistakes = Number.isFinite(previousBest) ? Math.min(previousBest, mistakes) : mistakes;
    update("games", (games) => ({
      [gameId]: { ...games[gameId], completed: true, inProgress: false, bestMistakes, step: 0, mistakes: 0 },
    }));
    setFinished(true);
  }

  function restart() {
    setStep(0);
    setAnswer(null);
    setMistakes(0);
    setFinished(false);
    update("games", (games) => ({
      [gameId]: { ...games[gameId], inProgress: true, step: 0, mistakes: 0 },
    }));
  }

  if (finished) {
    return (
      <section className={`game offline-decision offline-decision--${gameId} game--center`} aria-live="polite">
        <span className="result-stamp"><Pictogram name="done" size={32} /></span>
        <h2>{t("game.offline.completeTitle")}</h2>
        <p>{t("game.offline.completeCopy")}</p>
        <p className="offline-decision__best">{t("game.offline.best", { n: saved.bestMistakes ?? mistakes })}</p>
        <button type="button" className="button button--primary" onClick={restart}>{t("game.restart")}</button>
      </section>
    );
  }

  return (
    <section className={`game offline-decision offline-decision--${gameId}`}>
      <header className="game__head">
        <div>
          <p className="offline-decision__kicker">{t(`${prefix}.kicker`)}</p>
          <h2>{t(`${prefix}.title`)}</h2>
          <p className="offline-decision__intro">{t(`${prefix}.intro`)}</p>
        </div>
        <div className="game__score">
          <strong>{step + 1}/{stages.length}</strong>
          <span>{t("game.offline.step", { n: step + 1, total: stages.length })}</span>
          <span>{t("game.offline.mistakes", { n: mistakes })}</span>
        </div>
      </header>

      <div className={`offline-decision__schematic offline-decision__schematic--${gameId}`} aria-hidden="true">
        {gameId === "escape" ? (
          <>
            <div className="escape-schematic__portal"><span /><span /><span /></div>
            <div className="escape-schematic__passage"><i /><i /><i /></div>
            <Pictogram name="service" size={28} />
          </>
        ) : (
          <>
            <span className="dispatch-schematic__station">Coquelles</span>
            <div className="dispatch-schematic__routes"><i /><i /></div>
            <span className="dispatch-schematic__signal" />
            <span className="dispatch-schematic__station">Folkestone</span>
          </>
        )}
      </div>

      <div className="offline-decision__scenario">
        <div className={`offline-decision__indicator${answer === true ? " is-good" : answer === false ? " is-wrong" : ""}`}>
          <span>{t(`${prefix}.step${step + 1}.label`)}</span>
          <strong>{t("game.offline.step", { n: step + 1, total: stages.length })}</strong>
        </div>
        <p className="offline-decision__clue">{t(`${prefix}.step${step + 1}.clue`)}</p>
        <h3>{t(`${prefix}.step${step + 1}.question`)}</h3>
        <p className="offline-decision__instruction">{t("game.offline.instruction")}</p>
        <div className="offline-decision__options">
          {scenario.options.map((option, index) => (
            <button
              key={option}
              type="button"
              className={`offline-decision__option${answer === true && index === scenario.correct ? " is-correct" : ""}`}
              onClick={() => choose(index)}
              aria-pressed={answer === true && index === scenario.correct}
              disabled={answer === true}
            >
              <span>{String.fromCharCode(65 + index)}</span>
              {t(`${prefix}.step${step + 1}.${option}`)}
            </button>
          ))}
        </div>
        {answer !== null && (
          <div className={`feedback${answer ? " feedback--right" : " feedback--wrong"}`} role="status" aria-live="polite">
            <strong>{answer ? t("game.offline.correct") : t("game.offline.retry")}</strong>
            {answer && <p>{t(`${prefix}.step${step + 1}.explain`)}</p>}
            {answer && <button type="button" className="button button--primary" onClick={continueGame}>{t("game.offline.continue")}</button>}
          </div>
        )}
      </div>
    </section>
  );
}
