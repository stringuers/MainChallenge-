import { useEffect, useRef, useState } from "react";
import { exitToIntro } from "../state/journey";
import { resetAll, setState, update, useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { hasWebGL } from "../../../lib/webgl";
import { Icon } from "./Icon";

function Options({ label, value, options, onChange }) {
  return (
    <div className="setting">
      <span className="setting__label">{label}</span>
      <div className="segmented" role="group" aria-label={label}>
        {options.map(([id, text]) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Accessibility and preference settings. Everything is applied immediately and saved locally. */
export function SettingsPanel() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const theme = useStore((s) => s.theme);
  const prefs = useStore((s) => s.prefs);
  const savedAt = useStore((s) => s.savedAt);
  const storage = useStore((s) => s.storage);
  const [confirming, setConfirming] = useState(false);
  const panel = useRef();

  useEffect(() => {
    panel.current?.querySelector("button")?.focus();
    const onKey = (event) => event.key === "Escape" && update("ui", { settings: false });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const time = savedAt ? new Date(savedAt).toLocaleTimeString(lang === "fr" ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : null;

  return (
    <div ref={panel} className="popover settings" role="dialog" aria-label={t("settings.title")}>
      <div className="settings__head">
        <h2>{t("settings.title")}</h2>
        <button type="button" className="bulletin__close" onClick={() => update("ui", { settings: false })} aria-label={t("a11y.dismiss")}>
          <Icon name="close" size={16} />
        </button>
      </div>
      <Options label={t("settings.language")} value={lang} options={[["fr", "Français"], ["en", "English"]]} onChange={(v) => setState({ lang: v })} />
      <Options label={t("settings.theme")} value={theme} options={[["light", t("settings.theme.light")], ["dark", t("settings.theme.dark")]]} onChange={(v) => setState({ theme: v })} />
      <Options
        label={t("settings.motion")}
        value={prefs.motion}
        options={[["system", t("settings.motion.system")], ["reduce", t("settings.motion.reduce")], ["full", t("settings.motion.full")]]}
        onChange={(v) => update("prefs", { motion: v })}
      />
      <Options
        label={t("settings.view")}
        value={prefs.view === "2d" ? "2d" : "3d"}
        options={hasWebGL() ? [["3d", "3D"], ["2d", "2D"]] : [["2d", "2D"]]}
        onChange={(v) => update("prefs", { view: v === "3d" ? "auto" : "2d" })}
      />
      {prefs.view !== "2d" && hasWebGL() && (
        <>
          <Options
            label={t("camera.label")}
            value={prefs.camera ?? "cab"}
            options={[["cab", t("camera.cab")], ["track", t("camera.track")], ["side", t("camera.side")]]}
            onChange={(v) => update("prefs", { camera: v })}
          />
          <Options
            label={t("camera.cabFrame")}
            value={prefs.cabFrame === false ? "off" : "on"}
            options={[["off", t("settings.off")], ["on", t("settings.on")]]}
            onChange={(v) => update("prefs", { cabFrame: v === "on" })}
          />
        </>
      )}
      <Options label={t("settings.sound")} value={prefs.sound ? "on" : "off"} options={[["off", t("settings.off")], ["on", t("settings.on")]]} onChange={(v) => update("prefs", { sound: v === "on" })} />

      <p className="setting__note">{t("settings.keys")}</p>
      <p className="setting__note">
        {storage === "indexeddb" ? (time ? t("settings.saved", { time }) : t("settings.savedLocal")) : t("settings.notSaved")}
      </p>
      {confirming ? (
        <div className="setting__confirm">
          <p>{t("settings.reset.confirm")}</p>
          <button
            type="button"
            className="button button--danger"
            onClick={async () => {
              await resetAll();
              exitToIntro();
            }}
          >
            {t("settings.reset.yes")}
          </button>
          <button type="button" className="button button--ghost" onClick={() => setConfirming(false)}>
            {t("settings.reset.no")}
          </button>
        </div>
      ) : (
        <button type="button" className="link-button" onClick={() => setConfirming(true)}>
          {t("settings.reset")}
        </button>
      )}
    </div>
  );
}
