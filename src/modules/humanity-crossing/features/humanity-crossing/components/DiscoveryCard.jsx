import { Component, Suspense, lazy, useEffect, useRef } from "react";
import { DISCOVERIES } from "../data/discoveries";
import { closeInspection } from "../state/journey";
import { useStore } from "../state/store";
import { useT, usePick } from "../hooks/useT";
import { hasWebGL } from "../../../lib/webgl";
import { Pictogram } from "./Pictogram";
import { HumanityInsight } from "./HumanityInsight";

const SpecimenViewer3D = lazy(() => import("../scene/SpecimenViewer3D"));

class SpecimenBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Shown when a visitor inspects a beacon in the tunnel: 3D artifact + discovery fact. */
export function DiscoveryCard() {
  const t = useT();
  const pick = usePick();
  const id = useStore((s) => s.ui.inspecting);
  const found = useStore((s) => s.games.found);
  const view = useStore((s) => s.prefs.view);
  const button = useRef();
  const discovery = DISCOVERIES.find((d) => d.id === id);
  const use3d = view !== "2d" && hasWebGL();

  useEffect(() => {
    button.current?.focus();
    const onKey = (event) => event.key === "Escape" && closeInspection();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!discovery) return null;
  const fallbackIcon = (
    <span className="discovery-card__icon" aria-hidden="true">
      <Pictogram name={discovery.id} size={40} />
    </span>
  );

  return (
    <div className="modal-backdrop modal-backdrop--light">
      <div className="sheet discovery-card" role="dialog" aria-modal="true" aria-labelledby="discovery-title">
        {use3d ? (
          <div className="discovery-card__viewer">
            <SpecimenBoundary fallback={fallbackIcon}>
              <Suspense fallback={fallbackIcon}>
                <SpecimenViewer3D id={discovery.id} />
              </Suspense>
            </SpecimenBoundary>
            <span className="fine-print">{t("discovery.drag3d")}</span>
          </div>
        ) : (
          fallbackIcon
        )}
        <p className="kicker">{t("discovery.kicker")}</p>
        <h2 id="discovery-title">{pick(discovery.title)}</h2>
        <p>{pick(discovery.fact)}</p>
        <HumanityInsight discoveryId={discovery.id} />
        <p className="discovery-card__count">{t("discovery.count", { n: found.length, total: DISCOVERIES.length })}</p>
        <button ref={button} type="button" className="button button--primary" onClick={closeInspection}>
          {t("discovery.continue")}
        </button>
      </div>
    </div>
  );
}
