import { setState, useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { Icon } from "./Icon";

/** Neutral route marker; network changes stay out of the visitor-facing interface. */
export function ConnectionPill() {
  const t = useT();
  return (
    <span className="signal-plate" title={t("journey.mode.detail")}>
      <span className="signal-plate__aspect" aria-hidden="true">
        <Icon name="map" size={14} />
      </span>
      <span className="signal-plate__text">{t("journey.mode.label")}</span>
    </span>
  );
}

export function LanguageToggle() {
  const lang = useStore((s) => s.lang);
  const t = useT();
  const set = (value) => setState({ lang: value });
  return (
    <div className="segmented" role="group" aria-label={t("settings.language")}>
      {["fr", "en"].map((value) => (
        <button key={value} type="button" aria-pressed={lang === value} onClick={() => set(value)}>
          <Icon name={value === "fr" ? "flag-fr" : "flag-uk"} size={16} />
          <span>{value.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}
