import { useEffect, useRef } from "react";
import { JOURNEY_EVENTS, TUNNEL_KM, journeyAlong } from "../data/events";
import { clock, exitToIntro, jumpToEvent, pause, resume } from "../state/journey";
import { getState, update, useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { ConnectionPill, LanguageToggle } from "./ConnectionPill";
import { SettingsPanel } from "./SettingsPanel";
import { Icon } from "./Icon";
import { Brand } from "./Sheet";

/** Persistent HUD: exit, a kilometric ruler with the five numbered event discs,
 * the live kilometre point, connection state and controls. */
export function Hud() {
  const t = useT();
  const status = useStore((s) => s.journey.status);
  const fired = useStore((s) => s.journey.fired);
  const sound = useStore((s) => s.prefs.sound);
  const settings = useStore((s) => s.ui.settings);
  const fill = useRef();
  const cursor = useRef();
  const percent = useRef();
  const pk = useRef();

  // follows the clock smoothly without re-rendering React every frame
  useEffect(() => {
    let id;
    let last = "";
    const tick = () => {
      const p = clock.progress;
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      if (cursor.current) cursor.current.style.left = `${p * 100}%`;
      if (percent.current) percent.current.textContent = `${Math.round(p * 100)} %`;
      const along = journeyAlong(p);
      const text = along === null ? t("hud.openAir") : (along * TUNNEL_KM).toFixed(1);
      if (pk.current && text !== last) {
        pk.current.textContent = text;
        last = text;
      }
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [t]);

  return (
    <header className="hud">
      <div className="hud__left">
        <button type="button" className="plate-button" onClick={exitToIntro}>
          <Icon name="exit" size={18} />
          <span>{t("hud.exit")}</span>
        </button>
        <Brand small subtitle="The Humanity Crossing" />
      </div>

      <nav className="ruler" aria-label={t("hud.timeline")}>
        <div className="ruler__ends" aria-hidden="true">
          <span>Coquelles</span>
          <span>Folkestone</span>
          <span>Coquelles</span>
        </div>
        <div className="ruler__track">
          <span className="ruler__scale" aria-hidden="true" />
          <span ref={fill} className="ruler__fill" />
          <span ref={cursor} className="ruler__cursor" aria-hidden="true" />
          {JOURNEY_EVENTS.map((event) => (
            <button
              key={event.id}
              type="button"
              className={`disc${fired.includes(event.id) ? " is-done" : ""}${event.official ? " disc--official" : " disc--minor"}`}
              style={{ left: `${event.at * 100}%` }}
              onClick={() => jumpToEvent(event.id)}
              title={t("hud.goTo", { name: t(`event.${event.id}.title`) })}
              aria-label={t("hud.goTo", { name: t(`event.${event.id}.title`) })}
            >
              {event.official ? event.number : <Icon name={event.icon} size={11} />}
            </button>
          ))}
        </div>
      </nav>

      <div className="readout" title={t("hud.pkLabel")}>
        <span className="readout__label">{t("hud.pk")}</span>
        <span ref={pk} className="readout__value" />
        <span ref={percent} className="readout__percent" aria-hidden="true" />
      </div>

      <div className="hud__right">
        <ConnectionPill />
        <LanguageToggle />
        <button type="button" className="icon-button" onClick={() => update("prefs", { sound: !getState().prefs.sound })} aria-pressed={sound} aria-label={t(sound ? "hud.soundOff" : "hud.soundOn")} title={t(sound ? "hud.soundOff" : "hud.soundOn")}>
          <Icon name={sound ? "sound" : "mute"} size={18} />
        </button>
        <div className="popover-anchor">
          <button type="button" className="icon-button" onClick={() => update("ui", { settings: !settings })} aria-expanded={Boolean(settings)} aria-label={t("hud.settings")} title={t("hud.settings")}>
            <Icon name="settings" size={18} />
          </button>
          {settings && <SettingsPanel />}
        </div>
        <button type="button" className="icon-button icon-button--signal" onClick={status === "running" ? pause : resume} aria-label={t(status === "running" ? "hud.pause" : "hud.resume")} title={t(status === "running" ? "hud.pause" : "hud.resume")}>
          <Icon name={status === "running" ? "pause" : "play"} size={18} />
        </button>
      </div>
    </header>
  );
}
