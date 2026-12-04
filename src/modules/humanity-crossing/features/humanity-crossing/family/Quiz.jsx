import { useMemo, useState } from "react";
import { QUIZ, QUIZ_LEVELS } from "../data/quiz";
import { getState, update, useStore } from "../state/store";
import { useT, usePick } from "../hooks/useT";
import { chime } from "../../../lib/sound";
import { Pictogram } from "../components/Pictogram";

const POINTS = { easy: 10, medium: 15, hard: 20 };

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** France vs UK quiz: three levels, bilingual, explanation after every answer. */
export function Quiz() {
  const t = useT();
  const pick = usePick();
  const best = useStore((s) => s.games.quiz.best);
  const [level, setLevel] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // questions and answer order are fixed for the round, so switching language mid-question keeps everything in place
  const round = useMemo(
    () => (level ? shuffle(QUIZ.filter((q) => q.level === level)).map((q) => ({ ...q, order: shuffle(q.answers.map((_, i) => i)) })) : []),
    [level],
  );

  const start = (value) => {
    setLevel(value);
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setCorrectCount(0);
  };

  if (!level) {
    return (
      <section className="game" aria-labelledby="quiz-title">
        <h2 id="quiz-title">{t("game.quiz.title")}</h2>
        <p className="muted">{t("game.quiz.rules")}</p>
        <div className="level-grid">
          {QUIZ_LEVELS.map((value) => (
            <button key={value} type="button" className="level-card" onClick={() => start(value)}>
              <strong>{t(`level.${value}`)}</strong>
              <span>{t("game.quiz.levelMeta", { n: QUIZ.filter((q) => q.level === value).length, p: POINTS[value] })}</span>
              {best[value] !== undefined && <span className="level-card__best">{t("family.best", { n: best[value] })}</span>}
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (index >= round.length) {
    const max = round.length * POINTS[level];
    return (
      <section className="game game--center" aria-labelledby="quiz-done">
        <p className="result-stamp" aria-hidden="true">
          <span>
            {correctCount}/{round.length}
          </span>
          <Pictogram name={correctCount >= round.length / 2 ? "star" : "quiz"} size={30} />
        </p>
        <h2 id="quiz-done">{t("game.quiz.done", { n: correctCount, total: round.length })}</h2>
        <p className="lead">{t("game.quiz.points", { score, max })}</p>
        <div className="intro__actions intro__actions--center">
          <button type="button" className="button button--primary" onClick={() => start(level)}>
            {t("game.restart")}
          </button>
          <button type="button" className="button button--ghost" onClick={() => setLevel(null)}>
            {t("game.quiz.otherLevel")}
          </button>
        </div>
      </section>
    );
  }

  const question = round[index];
  const choose = (answerIndex) => {
    if (answer !== null) return;
    setAnswer(answerIndex);
    const right = answerIndex === 0;
    if (getState().prefs.sound) chime(right ? "success" : "error");
    if (right) {
      setScore((s) => s + POINTS[level]);
      setCorrectCount((c) => c + 1);
    }
  };
  const next = () => {
    const last = index + 1 >= round.length;
    if (last) {
      const quiz = getState().games.quiz;
      const finalScore = score;
      update("games", (g) => ({
        quiz: { played: quiz.played + 1, best: { ...quiz.best, [level]: Math.max(quiz.best[level] ?? 0, finalScore) } },
      }));
    }
    setIndex(index + 1);
    setAnswer(null);
  };

  return (
    <section className="game" aria-labelledby="quiz-q">
      <div className="game__head">
        <p className="kicker">
          {t(`level.${level}`)} · {t("game.quiz.progress", { n: index + 1, total: round.length })} · {t(`topic.${question.topic}`)}
        </p>
        <div className="game__score">
          <strong>{score}</strong>
          <span>{t("game.points")}</span>
        </div>
      </div>
      <h2 id="quiz-q" className="quiz__question">
        {pick(question.question)}
      </h2>
      <div className="answers">
        {question.order.map((answerIndex) => {
          const state = answer === null ? "" : answerIndex === 0 ? " is-right" : answerIndex === answer ? " is-wrong" : " is-dim";
          return (
            <button key={answerIndex} type="button" className={`answer${state}`} onClick={() => choose(answerIndex)} aria-disabled={answer !== null}>
              {pick(question.answers[answerIndex])}
              {answer !== null && answerIndex === 0 && <span className="visually-hidden"> — {t("game.quiz.correctAnswer")}</span>}
            </button>
          );
        })}
      </div>
      {answer !== null && (
        <div className={`feedback ${answer === 0 ? "feedback--right" : "feedback--wrong"}`} role="status">
          <strong>{answer === 0 ? t("game.quiz.right") : t("game.quiz.wrong")}</strong>
          <p>{pick(question.explain)}</p>
          <button type="button" className="button button--primary" onClick={next} autoFocus>
            {index + 1 >= round.length ? t("game.quiz.finish") : t("game.quiz.next")}
          </button>
        </div>
      )}
    </section>
  );
}
