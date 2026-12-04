import { useState } from "react";
import { BUILD_LEVELS } from "../data/build";
import { DISCOVERIES } from "../data/discoveries";
import { STAMPS, unlockedStamps } from "../data/achievements";
import { usePick, useT } from "../hooks/useT";
import { useStore } from "../state/store";
import { Icon } from "./Icon";

export function HumanityLegacy({ onBack }) {
  const t = useT();
  const pick = usePick();
  const journey = useStore((state) => state.journey);
  const games = useStore((state) => state.games);
  const [confirmed, setConfirmed] = useState(false);
  const discoveries = DISCOVERIES.filter((discovery) => games.found.includes(discovery.id));
  const earnedStamps = unlockedStamps({ journey, games }).filter((stamp) => stamp.earned).length;
  const memoryRecords = Object.keys(games.memory.best).length;
  const quizBest = Math.max(0, ...Object.values(games.quiz.best));

  return (
    <section className="humanity-legacy" aria-labelledby="humanity-legacy-title">
      <p className="kicker">{t("museum.legacy.kicker")}</p>
      <h2 id="humanity-legacy-title">{t("museum.legacy.title")}</h2>
      <p className="humanity-legacy__lead">{t("museum.legacy.intro")}</p>

      <div className="arrival__stats humanity-legacy__stats">
        <div>
          <strong>{earnedStamps}/{STAMPS.length}</strong>
          <span>{t("museum.legacy.stamps")}</span>
        </div>
        <div>
          <strong>{discoveries.length}/{DISCOVERIES.length}</strong>
          <span>{t("museum.legacy.discoveries")}</span>
        </div>
        <div>
          <strong>{games.build.completed.length}/{BUILD_LEVELS.length}</strong>
          <span>{t("museum.legacy.build")}</span>
        </div>
        <div>
          <strong>{memoryRecords}</strong>
          <span>{t("museum.legacy.memory")}</span>
        </div>
      </div>

      <p className="humanity-legacy__quiz">{t("museum.legacy.quiz", { score: quizBest })}</p>

      <section className="humanity-legacy__discoveries" aria-labelledby="humanity-legacy-discoveries">
        <h3 id="humanity-legacy-discoveries">{t("museum.legacy.discoveriesTitle")}</h3>
        {discoveries.length ? (
          <ul>
            {discoveries.map((discovery) => <li key={discovery.id}>{pick(discovery.title)}</li>)}
          </ul>
        ) : (
          <p>{t("museum.legacy.noDiscoveries")}</p>
        )}
      </section>

      <blockquote className="humanity-legacy__quote">{t("museum.legacy.quote")}</blockquote>

      <div className="humanity-legacy__actions">
        <button type="button" className="button button--ghost" onClick={onBack}>
          <Icon name="back" size={16} />
          {t("museum.legacy.back")}
        </button>
        <button type="button" className="button button--primary" onClick={() => setConfirmed(true)} disabled={confirmed}>
          <Icon name={confirmed ? "check" : "trophy"} size={18} />
          {t(confirmed ? "museum.legacy.confirmed" : "museum.legacy.confirm")}
        </button>
      </div>
      <p className="humanity-legacy__confirmation" aria-live="polite">
        {confirmed ? t("museum.legacy.confirmation") : ""}
      </p>
    </section>
  );
}
