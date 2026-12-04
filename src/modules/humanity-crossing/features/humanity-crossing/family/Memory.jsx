import { useEffect, useRef, useState } from "react";
import { MEMORY_CARDS, MEMORY_SIZES } from "../data/memory";
import { getState, update, useStore } from "../state/store";
import { useT, usePick } from "../hooks/useT";
import { chime } from "../../../lib/sound";
import { Pictogram } from "../components/Pictogram";

function deal(pairs) {
  const chosen = [...MEMORY_CARDS].sort(() => Math.random() - 0.5).slice(0, pairs);
  return [...chosen, ...chosen]
    .map((card, index) => ({ key: `${card.id}-${index}`, card }))
    .sort(() => Math.random() - 0.5);
}

const scoreOf = (pairs, moves, seconds) => Math.max(0, pairs * 100 - Math.max(0, moves - pairs) * 8 - seconds);

/** Matching pairs: French and British landmarks, culture, science and transport. */
export function Memory() {
  const t = useT();
  const pick = usePick();
  const best = useStore((s) => s.games.memory.best);
  const [size, setSize] = useState(null);
  const [deck, setDeck] = useState([]);
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(null);
  const lock = useRef(false);
  const openRef = useRef([]); // source of truth for flips, so rapid clicks never read stale state
  const setOpenCards = (cards) => {
    openRef.current = cards;
    setOpen(cards);
  };

  const start = (s) => {
    setSize(s);
    setDeck(deal(s.pairs));
    setOpenCards([]);
    setMatched([]);
    setMoves(0);
    setStartedAt(null);
    setFinished(null);
    lock.current = false;
  };

  useEffect(() => {
    if (!startedAt || finished) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [startedAt, finished]);

  if (!size) {
    return (
      <section className="game" aria-labelledby="memory-title">
        <h2 id="memory-title">{t("game.memory.title")}</h2>
        <p className="muted">{t("game.memory.rules")}</p>
        <div className="level-grid">
          {MEMORY_SIZES.map((s) => (
            <button key={s.id} type="button" className="level-card" onClick={() => start(s)}>
              <strong>{pick(s.label)}</strong>
              <span>{t("game.memory.pairs", { n: s.pairs })}</span>
              {best[s.id] && <span className="level-card__best">{t("family.best", { n: best[s.id].score })}</span>}
            </button>
          ))}
        </div>
      </section>
    );
  }

  const seconds = startedAt ? Math.max(0, Math.round(((finished?.at ?? now) - startedAt) / 1000)) : 0;

  const flip = (index) => {
    const current = openRef.current;
    if (lock.current || current.includes(index) || matched.includes(deck[index].card.id)) return;
    if (!startedAt) {
      const t0 = Date.now();
      setStartedAt(t0);
      setNow(t0);
    }
    const nextOpen = [...current, index];
    setOpenCards(nextOpen);
    if (nextOpen.length < 2) return;
    lock.current = true; // no third card while this pair is being checked

    const totalMoves = moves + 1;
    setMoves(totalMoves);
    const [a, b] = nextOpen.map((i) => deck[i].card.id);
    const sound = getState().prefs.sound;
    if (a === b) {
      const nextMatched = [...matched, a];
      setMatched(nextMatched);
      setOpenCards([]);
      lock.current = false;
      if (sound) chime("success");
      if (nextMatched.length === size.pairs) {
        const at = Date.now();
        const time = Math.round((at - (startedAt ?? at)) / 1000);
        const score = scoreOf(size.pairs, totalMoves, time);
        setFinished({ at, score, time });
        const previous = getState().games.memory.best[size.id];
        if (!previous || score > previous.score) {
          update("games", (g) => ({ memory: { best: { ...g.memory.best, [size.id]: { score, moves: totalMoves, time } } } }));
        }
      }
    } else {
      setTimeout(() => {
        setOpenCards([]);
        lock.current = false;
      }, 900);
    }
  };

  return (
    <section className="game" aria-labelledby="memory-board">
      <div className="game__head">
        <h2 id="memory-board">
          {t("game.memory.title")} · {pick(size.label)}
        </h2>
        <div className="memory__stats" aria-live="off">
          <span>{t("game.memory.moves", { n: moves })}</span>
          <span>{t("game.memory.time", { s: seconds })}</span>
          <span>{t("game.memory.matched", { n: matched.length, total: size.pairs })}</span>
        </div>
      </div>

      <div className="memory" style={{ "--cols": size.cols }}>
        {deck.map(({ key, card }, index) => {
          const visible = open.includes(index) || matched.includes(card.id);
          return (
            <button
              key={key}
              type="button"
              className={`memory-card${visible ? " is-open" : ""}${matched.includes(card.id) ? " is-matched" : ""}`}
              onClick={() => flip(index)}
              aria-label={visible ? pick(card.name) : t("game.memory.hidden", { n: index + 1 })}
            >
              <span className="memory-card__inner">
                <span className="memory-card__back" aria-hidden="true" />
                <span className={`memory-card__front memory-card__front--${card.side}`} aria-hidden="true">
                  <span className="memory-card__icon">
                    <Pictogram name={card.id} size={34} />
                  </span>
                  <span className="memory-card__name">{pick(card.name)}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="build__message" role="status" aria-live="polite">
        {finished && (
          <div className="complete-banner">
            <span className="stamp" aria-hidden="true">
              {finished.score}
            </span>
            <div>
              <strong>{t("game.memory.done", { score: finished.score })}</strong>
              <p>{t("game.memory.doneText", { n: moves, s: finished.time })}</p>
            </div>
          </div>
        )}
      </div>
      <div className="intro__actions">
        <button type="button" className="button button--primary button--small" onClick={() => start(size)}>
          {t("game.restart")}
        </button>
        <button type="button" className="button button--ghost button--small" onClick={() => setSize(null)}>
          {t("game.memory.otherSize")}
        </button>
      </div>
    </section>
  );
}
