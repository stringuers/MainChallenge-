import { useMemo, useState } from "react";
import { BUILD_LEVELS, COMPONENTS } from "../data/build";
import { getState, update, useStore } from "../state/store";
import { useT, usePick } from "../hooks/useT";
import { chime } from "../../../lib/sound";
import { Pictogram } from "../components/Pictogram";

function Diagram({ kind }) {
  if (kind === "system") {
    return (
      <svg viewBox="0 0 100 100" className="build__diagram" aria-hidden="true">
        <rect width="100" height="100" className="art-chalk" />
        <circle cx="20" cy="58" r="17" className="art-tube" />
        <circle cx="50" cy="62" r="10" className="art-tube art-tube--service" />
        <circle cx="80" cy="58" r="17" className="art-tube" />
        <path d="M24 40 Q50 18 76 40" className="art-duct" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" className="build__diagram" aria-hidden="true">
      <rect width="100" height="100" className="art-chalk" />
      <circle cx="50" cy="52" r="42" className="art-tube" />
      <path d="M14 74 H86" className="art-floor" />
    </svg>
  );
}

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

/** Engineering puzzle: place each component where it belongs in the tunnel.
 * Drag and drop with a mouse, or select a component then a slot (keyboard/touch). */
export function BuildCrossing() {
  const t = useT();
  const pick = usePick();
  const completed = useStore((s) => s.games.build.completed);
  const [levelIndex, setLevelIndex] = useState(null);
  const [placed, setPlaced] = useState({});
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const level = levelIndex === null ? null : BUILD_LEVELS[levelIndex];
  const tray = useMemo(() => (level ? shuffle(level.slots.map((s) => s.accepts)) : []), [level]);

  const start = (index) => {
    setLevelIndex(index);
    setPlaced({});
    setSelected(null);
    setMessage(null);
    setMistakes(0);
  };

  if (!level) {
    return (
      <section className="game" aria-labelledby="build-title">
        <h2 id="build-title">{t("game.build.title")}</h2>
        <p className="muted">{t("game.build.rules")}</p>
        <div className="level-grid">
          {BUILD_LEVELS.map((l, index) => (
            <button key={l.id} type="button" className="level-card" onClick={() => start(index)}>
              <strong>
                {t("game.build.level", { n: index + 1 })} · {t(`level.${l.difficulty}`)}
              </strong>
              <span>{t("game.build.levelMeta", { n: l.slots.length })}</span>
              {completed.includes(l.id) && <span className="level-card__best">{t("game.build.done")}</span>}
            </button>
          ))}
        </div>
      </section>
    );
  }

  const done = Object.keys(placed).length === level.slots.length;

  const place = (componentId, slot) => {
    if (!componentId || placed[slot.id]) return;
    const sound = getState().prefs.sound;
    if (slot.accepts === componentId) {
      const next = { ...placed, [slot.id]: componentId };
      setPlaced(next);
      setSelected(null);
      setMessage({ ok: true, component: componentId });
      if (sound) chime("success");
      if (Object.keys(next).length === level.slots.length && !getState().games.build.completed.includes(level.id)) {
        update("games", (g) => ({ build: { completed: [...g.build.completed, level.id] } }));
      }
    } else {
      setMistakes((m) => m + 1);
      setMessage({ ok: false, component: componentId });
      if (sound) chime("error");
    }
  };

  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

  return (
    <section className="game" aria-labelledby="build-level">
      <div className="game__head">
        <div>
          <h2 id="build-level">
            {t("game.build.title")} · {t("game.build.level", { n: levelIndex + 1 })}
          </h2>
          <p className="muted">{t("game.build.howTo")}</p>
        </div>
        <div className="game__score">
          <strong>
            {Object.keys(placed).length}/{level.slots.length}
          </strong>
          <span>{t("game.build.placed", { m: mistakes })}</span>
        </div>
      </div>

      <div className="build">
        <div className="build__board">
          <Diagram kind={level.diagram} />
          {level.slots.map((slot) => {
            const component = placed[slot.id] && COMPONENTS[placed[slot.id]];
            return (
              <button
                key={slot.id}
                type="button"
                className={`slot${component ? " is-filled" : ""}${selected ? " is-ready" : ""}`}
                style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                onClick={() => place(selected, slot)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  place(event.dataTransfer.getData("text/plain"), slot);
                }}
                aria-label={component ? `${pick(slot.label)} : ${pick(component.name)}` : t("game.build.slot", { where: pick(slot.label) })}
                disabled={Boolean(component)}
              >
                {component ? <Pictogram name={placed[slot.id]} size={24} /> : <span aria-hidden="true">+</span>}
              </button>
            );
          })}
        </div>

        <div className="build__side">
          <h3>{t("game.build.tray")}</h3>
          <div className="tray">
            {tray.map((id) => {
              const used = Object.values(placed).includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={`tray__item${selected === id ? " is-selected" : ""}`}
                  draggable={!used}
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", id);
                    setSelected(id);
                  }}
                  onClick={() => setSelected(selected === id ? null : id)}
                  aria-pressed={selected === id}
                  disabled={used}
                >
                  <Pictogram name={id} size={22} />
                  {pick(COMPONENTS[id].name)}
                </button>
              );
            })}
          </div>

          <div className="build__message" role="status" aria-live="polite">
            {message?.ok && (
              <p className="feedback feedback--right">
                <strong>{t("game.build.right", { name: pick(COMPONENTS[message.component].name) })}</strong>
                {pick(COMPONENTS[message.component].explain)}
              </p>
            )}
            {message && !message.ok && <p className="feedback feedback--wrong">{t("game.build.wrong", { name: pick(COMPONENTS[message.component].name) })}</p>}
          </div>

          {done && (
            <div className="complete-banner" role="status">
              <span className="stars" role="img" aria-label={t("game.stars", { n: stars })}>
                {[1, 2, 3].map((n) => (
                  <Pictogram key={n} name="star" size={20} className={n <= stars ? "is-on" : ""} />
                ))}
              </span>
              <div>
                <strong>{t("game.build.complete")}</strong>
                <p>{t("game.build.completeText", { m: mistakes })}</p>
              </div>
              {levelIndex < BUILD_LEVELS.length - 1 ? (
                <button type="button" className="button button--primary button--small" onClick={() => start(levelIndex + 1)}>
                  {t("game.build.next")}
                </button>
              ) : (
                <button type="button" className="button button--ghost button--small" onClick={() => setLevelIndex(null)}>
                  {t("game.build.levels")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
