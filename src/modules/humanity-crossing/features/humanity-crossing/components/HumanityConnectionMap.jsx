import { useState } from "react";
import { HUMANITY_CONNECTIONS, HUMANITY_CONNECTION_CENTER } from "../data/museum";
import { useT } from "../hooks/useT";
import { Icon } from "./Icon";

const NODE_POSITION = (node) => ({
  "--node-x": `${node.x / 10}%`,
  "--node-y": `${node.y / 6}%`,
});

export function HumanityConnectionMap({ onReflect }) {
  const t = useT();
  const [selected, setSelected] = useState(HUMANITY_CONNECTION_CENTER.id);
  const nodes = [HUMANITY_CONNECTION_CENTER, ...HUMANITY_CONNECTIONS];

  return (
    <section className="humanity-map" aria-labelledby="humanity-map-title">
      <header className="humanity-map__heading">
        <p className="kicker">{t("museum.map.kicker")}</p>
        <h2 id="humanity-map-title">{t("museum.map.title")}</h2>
        <p>{t("museum.map.intro")}</p>
      </header>

      <div className="humanity-map__layout">
        <div className="humanity-map__canvas" role="group" aria-label={t("museum.map.nodes")}>
          <svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
            {HUMANITY_CONNECTIONS.map((node) => (
              <line
                key={node.id}
                x1={HUMANITY_CONNECTION_CENTER.x}
                y1={HUMANITY_CONNECTION_CENTER.y}
                x2={node.x}
                y2={node.y}
                className={selected === node.id ? "is-active" : ""}
              />
            ))}
            <circle cx={HUMANITY_CONNECTION_CENTER.x} cy={HUMANITY_CONNECTION_CENTER.y} r="18" />
          </svg>
          <div className="humanity-map__nodes">
            {nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                className={`humanity-map__node${node.id === HUMANITY_CONNECTION_CENTER.id ? " humanity-map__node--center" : ""}`}
                style={NODE_POSITION(node)}
                aria-pressed={selected === node.id}
                onClick={() => setSelected(node.id)}
              >
                {t(`museum.node.${node.id}.title`)}
              </button>
            ))}
          </div>
        </div>

        <aside className="humanity-map__detail" aria-live="polite" aria-atomic="true">
          <p className="humanity-map__eyebrow">{t("museum.map.relationship")}</p>
          <h3>{t(`museum.node.${selected}.title`)}</h3>
          <p>{t(`museum.node.${selected}.text`)}</p>
          <p className="humanity-map__impact">{t(`museum.node.${selected}.impact`)}</p>
        </aside>
      </div>

      <button type="button" className="button button--ghost humanity-map__next" onClick={onReflect}>
        {t("museum.map.next")}
        <Icon name="arrow" size={16} />
      </button>
    </section>
  );
}
