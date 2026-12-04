import { JOURNEY_EVENTS } from "../data/events";
import { dismissToast } from "../state/journey";
import { useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Icon } from "./Icon";

const NET_ICON = { online: "map", degraded: "map", offline: "map", reconnecting: "map" };

/** Event and system notices ("bulletins"). Announced politely to screen readers. */
export function Toasts() {
  const toasts = useStore((s) => s.ui.toasts);
  const docked = useStore((s) => Boolean(s.ui.family) || Boolean(s.ui.inspecting) || s.journey.screen === "arrival" || s.journey.screen === "intro");
  const t = useT();
  const reducedMotion = useReducedMotion();

  return (
    <div className={`bulletins${docked ? " bulletins--docked" : ""}`} role="status" aria-live="polite">
      {toasts.map((toast) => {
        let icon = toast.icon;
        let badge = null;
        let title;
        let message;
        let tone = "info";
        let number = null;
        if (toast.kind === "event") {
          const event = JOURNEY_EVENTS.find((e) => e.id === toast.eventId);
          if (event.official) {
            badge = t("event.badge", { n: event.number });
            number = event.number;
          }
          title = t(`event.${event.id}.title`);
          message = t(`event.${event.id}.message`);
          if (event.id === "turbulence" && reducedMotion) message += " " + t("event.turbulence.reduced");
          tone = "event";
        } else if (toast.kind === "net") {
          icon = NET_ICON[toast.net];
          title = t(`net.${toast.net}`);
          message = t(`net.${toast.net}.detail`);
          tone = toast.net === "online" ? "ok" : "info";
        } else {
          title = t(toast.title);
          message = toast.message ? t(toast.message) : "";
        }
        return (
          <div key={toast.id} className={`bulletin bulletin--${tone}`}>
            <span className="bulletin__mark" aria-hidden="true">
              {number ? <span className="disc disc--official disc--static disc--large">{number}</span> : <Icon name={icon} size={22} />}
            </span>
            <div className="bulletin__body">
              {badge && <span className="bulletin__stamp">{badge}</span>}
              <strong>{title}</strong>
              {message && <p>{message}</p>}
            </div>
            <button type="button" className="bulletin__close toast__close" onClick={() => dismissToast(toast.id)} aria-label={t("a11y.dismiss")}>
              <Icon name="close" size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
