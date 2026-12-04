import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../state/store";
import {
  JOURNEY_2046_CHAPTERS,
  JOURNEY_2046_MILESTONES,
  JOURNEY_2046_SCENARIOS,
  JOURNEY_2046_SOURCES,
  JOURNEY_2046_STORAGE_KEY,
  JOURNEY_2046_UI,
} from "../data/journey2046";
import { LanguageToggle } from "./ConnectionPill";
import { Icon } from "./Icon";
import "./journey2046.css";

function readSavedIdea() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(JOURNEY_2046_STORAGE_KEY) || "null");
    if (saved && typeof saved.text === "string") {
      return { topic: Number.isInteger(saved.topic) ? saved.topic : 0, text: saved.text, saved: true };
    }
  } catch {
    return { topic: 0, text: "", saved: false, unavailable: true };
  }
  return { topic: 0, text: "", saved: false, unavailable: false };
}

function JourneyArtwork({ kind, year }) {
  return (
    <div className="journey2046__art" data-kind={kind} aria-hidden="true">
      <svg viewBox="0 0 640 440" role="presentation">
        <defs>
          <linearGradient id="j2046-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#172e39" />
            <stop offset=".55" stopColor="#101a2b" />
            <stop offset="1" stopColor="#25213b" />
          </linearGradient>
          <radialGradient id="j2046-glow">
            <stop offset="0" stopColor="#a5efda" stopOpacity=".84" />
            <stop offset="1" stopColor="#54d6bd" stopOpacity="0" />
          </radialGradient>
          <pattern id="j2046-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="#bce9e5" strokeOpacity=".09" />
          </pattern>
        </defs>
        <rect width="640" height="440" rx="8" fill="url(#j2046-sky)" />
        <rect width="640" height="440" rx="8" fill="url(#j2046-grid)" />
        <circle cx="430" cy="170" r="152" fill="url(#j2046-glow)" opacity=".72" />
        <g className="journey2046__art-lines" fill="none" stroke="#b9eee1" strokeOpacity=".58">
          <ellipse cx="430" cy="210" rx="166" ry="62" transform="rotate(-27 430 210)" />
          <ellipse cx="430" cy="210" rx="112" ry="42" transform="rotate(32 430 210)" />
          <path d="M0 338H640M60 382H580M72 294H238M90 280V201h42v79m22 0v-52h50v52" />
        </g>
        <g className={`journey2046__art-object journey2046__art-object--${kind}`}>
          <circle cx="430" cy="210" r="56" />
          <path d="M430 144v132m-66-66h132m-113-47 94 94m0-94-94 94" />
        </g>
        <g fill="#e1fff5">
          <circle cx="275" cy="112" r="2" />
          <circle cx="538" cy="88" r="2" />
          <circle cx="560" cy="282" r="3" />
          <circle cx="300" cy="258" r="2" />
        </g>
        <text x="42" y="390" className="journey2046__art-year">{year}</text>
        <text x="44" y="414" className="journey2046__art-caption">HUMANITY · POSSIBLE WORLDS</text>
      </svg>
    </div>
  );
}

export function Journey2046({ onClose }) {
  const lang = useStore((state) => state.lang);
  const copy = JOURNEY_2046_UI[lang] ?? JOURNEY_2046_UI.en;
  const [year, setYear] = useState(2006);
  const [idea, setIdea] = useState(readSavedIdea);
  const dialog = useRef();
  const closeButton = useRef();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const chapter = JOURNEY_2046_CHAPTERS.find((item) => year >= item.start && year <= item.end);
  const historical = year <= 2026;
  const visibleMilestones = useMemo(
    () => JOURNEY_2046_MILESTONES.filter((item) => item.year <= year).slice(-3),
    [year],
  );
  const activeMilestone = visibleMilestones[visibleMilestones.length - 1];
  const scenario = historical
    ? null
    : JOURNEY_2046_SCENARIOS[(year - chapter.start) % JOURNEY_2046_SCENARIOS.length];
  const visual = historical ? activeMilestone?.visual ?? "history" : scenario.visual;

  useEffect(() => {
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog.current) return;
      const focusable = dialog.current.querySelectorAll("button:not(:disabled), input, select, textarea, summary");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, []);

  function saveIdea(event) {
    event.preventDefault();
    const value = { topic: idea.topic, text: idea.text.trim() };
    try {
      window.localStorage.setItem(JOURNEY_2046_STORAGE_KEY, JSON.stringify(value));
      setIdea({ ...value, saved: true, unavailable: false });
    } catch {
      setIdea({ ...value, saved: false, unavailable: true });
    }
  }

  return (
    <div className="modal-backdrop journey2046__backdrop">
      <section
        ref={dialog}
        className="journey2046"
        role="dialog"
        aria-modal="true"
        aria-labelledby="journey2046-title"
        aria-describedby="journey2046-subtitle"
      >
        <header className="journey2046__header">
          <div className="journey2046__brand">
            <span className="journey2046__mark" aria-hidden="true">H·46</span>
            <div>
              <p>{copy.kicker}</p>
              <h2 id="journey2046-title">{copy.title}</h2>
              <span id="journey2046-subtitle">{copy.subtitle}</span>
            </div>
          </div>
          <div className="journey2046__tools">
            <LanguageToggle />
            <button ref={closeButton} className="journey2046__close" type="button" onClick={onClose} aria-label={copy.close}>
              <Icon name="close" size={20} />
            </button>
          </div>
        </header>

        <div className="journey2046__body">
          <nav className="journey2046__chapters" aria-label={copy.chapter}>
            {JOURNEY_2046_CHAPTERS.map((item, index) => (
              <button
                type="button"
                key={item.start}
                className={chapter === item ? "is-current" : ""}
                aria-current={chapter === item ? "step" : undefined}
                onClick={() => setYear(item.start)}
              >
                <span>0{index + 1}</span>
                <strong>{item.title[lang] ?? item.title.en}</strong>
                <small>{item.start} — {item.end}</small>
              </button>
            ))}
          </nav>

          <section className="journey2046__timeline" aria-label={copy.progress}>
            <div className="journey2046__year-row">
              <label htmlFor="journey2046-year">{copy.year}</label>
              <output htmlFor="journey2046-year">{year}</output>
            </div>
            <input
              id="journey2046-year"
              type="range"
              min="2006"
              max="2046"
              step="1"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            />
            <div className="journey2046__year-ticks" aria-hidden="true">
              {[2006, 2015, 2026, 2035, 2046].map((tick) => <span key={tick}>{tick}</span>)}
            </div>
          </section>

          <article className={`journey2046__chapter journey2046__chapter--${historical ? "past" : "future"}`} key={year}>
            <div className="journey2046__art-column">
              <JourneyArtwork kind={visual} year={year} />
              <span className="journey2046__chapter-label">
                {copy.chapter} {JOURNEY_2046_CHAPTERS.indexOf(chapter) + 1} · {chapter.title[lang] ?? chapter.title.en}
              </span>
            </div>

            <div className="journey2046__story">
              <p className="journey2046__eyebrow">{historical ? copy.historical : copy.future}</p>
              <h3>{chapter.title[lang] ?? chapter.title.en}</h3>
              <p className="journey2046__intro">{chapter.intro[lang] ?? chapter.intro.en}</p>

              {historical ? (
                <>
                  <p className="journey2046__section-label">{copy.recorded} {year}</p>
                  {activeMilestone ? (
                    <>
                      <div className="journey2046__milestone-list">
                        {visibleMilestones.map((item) => (
                          <button
                            type="button"
                            key={item.year}
                            className={item === activeMilestone ? "is-active" : ""}
                            onClick={() => setYear(item.year)}
                          >
                            <span>{item.year}</span>
                            <strong>{item.title[lang] ?? item.title.en}</strong>
                            <small>{item.domain[lang] ?? item.domain.en}</small>
                          </button>
                        ))}
                      </div>
                      <section className="journey2046__detail">
                        <div className="journey2046__detail-head">
                          <span>{activeMilestone.year}</span>
                          <span>{activeMilestone.domain[lang] ?? activeMilestone.domain.en}</span>
                        </div>
                        <h4>{activeMilestone.title[lang] ?? activeMilestone.title.en}</h4>
                        <p>{activeMilestone.summary[lang] ?? activeMilestone.summary.en}</p>
                        <p>{activeMilestone.detail[lang] ?? activeMilestone.detail.en}</p>
                      </section>
                      <details className="journey2046__sources">
                        <summary>{copy.sources}</summary>
                        <p>{copy.sourceNote}</p>
                        <ul>
                          {[...new Set(visibleMilestones.flatMap((item) => item.sources))].map((sourceId) => {
                            const source = JOURNEY_2046_SOURCES[sourceId];
                            return <li key={sourceId}><a href={source.url} target="_blank" rel="noreferrer">{source.name}</a></li>;
                          })}
                        </ul>
                      </details>
                    </>
                  ) : (
                    <p className="journey2046__empty">{copy.noMilestones}</p>
                  )}
                </>
              ) : (
                <>
                  <div className="journey2046__scenario-heading">
                    <span className={`journey2046__badge journey2046__badge--${scenario.level}`}>
                      {copy[scenario.level]}
                    </span>
                    <span>{scenario.domain[lang] ?? scenario.domain.en}</span>
                  </div>
                  <h4 className="journey2046__scenario-title">{scenario.title[lang] ?? scenario.title.en}</h4>
                  <div className="journey2046__scenario-grid">
                    {[
                      ["challenge", copy.challenge],
                      ["innovation", copy.innovation],
                      ["impact", copy.impact],
                      ["uncertainty", copy.uncertainty],
                    ].map(([key, label]) => (
                      <section key={key} className={`journey2046__scenario journey2046__scenario--${key}`}>
                        <h5>{label}</h5>
                        <p>{scenario[key][lang] ?? scenario[key].en}</p>
                      </section>
                    ))}
                  </div>
                </>
              )}
            </div>
          </article>

          {year === 2046 && (
            <section className="journey2046__imagine" aria-labelledby="journey2046-imagine-title">
              <p className="journey2046__eyebrow">{copy.imagineTitle}</p>
              <h3 id="journey2046-imagine-title">{copy.imagineQuestion}</h3>
              <form onSubmit={saveIdea}>
                <label htmlFor="journey2046-topic">{copy.topic}</label>
                <select
                  id="journey2046-topic"
                  value={idea.topic}
                  onChange={(event) => setIdea({ ...idea, topic: Number(event.target.value), saved: false })}
                >
                  {copy.topics.map((topic, index) => <option key={topic} value={index}>{topic}</option>)}
                </select>
                <label htmlFor="journey2046-idea">{copy.ideaLabel}</label>
                <textarea
                  id="journey2046-idea"
                  rows="3"
                  maxLength="280"
                  required
                  value={idea.text}
                  placeholder={copy.ideaPlaceholder}
                  onChange={(event) => setIdea({ ...idea, text: event.target.value, saved: false })}
                />
                <div className="journey2046__save-row">
                  <button type="submit">{copy.saveIdea}</button>
                  <span aria-live="polite">
                    {idea.saved ? copy.saved : idea.unavailable ? copy.notSaved : ""}
                  </span>
                </div>
              </form>
              <p className="journey2046__final">{copy.finalMessage}</p>
            </section>
          )}
        </div>
      </section>
    </div>
  );
}
