import { HUMANITY_EXHIBITS } from "../data/museum";
import { useT } from "../hooks/useT";

const SECTIONS = ["challenge", "innovation", "achievement", "question"];

export function HumanityInsight({ discoveryId }) {
  const t = useT();
  if (!HUMANITY_EXHIBITS.includes(discoveryId)) return null;

  return (
    <details className="humanity-insight">
      <summary>{t("museum.insight.open")}</summary>
      <div className="humanity-insight__body">
        <div className="humanity-insight__heading">
          <span className="humanity-insight__figure">FIG. {String(HUMANITY_EXHIBITS.indexOf(discoveryId) + 1).padStart(2, "0")}</span>
          <h3>{t(`museum.insight.${discoveryId}.title`)}</h3>
        </div>
        <svg className="humanity-insight__drawing" viewBox="0 0 600 180" aria-hidden="true">
          <path d="M36 142H564M60 126C110 42 490 42 540 126M60 126H540" />
          <path d="M110 126a30 30 0 0 1 60 0m55 0a30 30 0 0 1 60 0m55 0a30 30 0 0 1 60 0" />
          <path d="M54 156H546M300 24V52M286 38h28" />
          <circle cx="300" cy="38" r="5" />
        </svg>
        <div className="humanity-insight__points">
          {SECTIONS.map((section) => (
            <section className={`humanity-insight__point humanity-insight__point--${section}`} key={section}>
              <h4>{t(`museum.insight.${section}`)}</h4>
              <p>{t(`museum.insight.${discoveryId}.${section}`)}</p>
            </section>
          ))}
        </div>
      </div>
    </details>
  );
}
