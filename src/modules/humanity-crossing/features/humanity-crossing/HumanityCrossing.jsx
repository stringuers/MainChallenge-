import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { getState, saveNow, setState, update, useStore } from "./state/store";
import { beginOfflineMap, clock, pushToast, startLoop } from "./state/journey";
import { startNetworkMonitor } from "../../lib/offline/network";
import { setRumble } from "../../lib/sound";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useT } from "./hooks/useT";
import { MapIntro } from "./components/MapIntro";
import { JourneyView } from "./components/JourneyView";
import { Arrival } from "./components/Arrival";
import { Toasts } from "./components/Toasts";
import { DiscoveryCard } from "./components/DiscoveryCard";
import { DevPanel } from "./components/DevPanel";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { closeFamily } from "./state/journey";
import "./crossing.css";
import "./premium.css";

const SHAKE_MS = 900;

/**
 * THE HUMANITY CROSSING — Getlink / Eurotunnel challenge experience.
 * Self-contained feature module: mount it at /experiences/humanity-crossing
 * inside the HUMANITY 2046 museum, or on its own (as in this repository).
 */
export default function HumanityCrossing() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const theme = useStore((s) => s.theme);
  const screen = useStore((s) => s.journey.screen);
  const status = useStore((s) => s.journey.status);
  const net = useStore((s) => s.net);
  const family = useStore((s) => s.ui.family);
  const inspecting = useStore((s) => s.ui.inspecting);
  const offlineEntry = useStore((s) => s.ui.offlineEntry);
  const shakeAt = useStore((s) => s.ui.shakeAt);
  const sound = useStore((s) => s.prefs.sound);
  const reducedMotion = useReducedMotion();
  const [shaking, setShaking] = useState(false);
  // a failed lazy import stays failed inside React.lazy, so "retry" builds a new one
  const [familyAttempt, setFamilyAttempt] = useState(0);
  const FamilyCenter = useMemo(() => lazy(() => import("./family/FamilyCenter")), [familyAttempt]);
  const dev = useRef(new URLSearchParams(window.location.search).has("dev")).current;
  const previewParams = useRef(new URLSearchParams(window.location.search)).current;
  const offlinePreview = useRef(import.meta.env.DEV && previewParams.has("offlinePreview")).current;
  const degradedPreview = useRef(import.meta.env.DEV && previewParams.has("degradedPreview")).current;

  // Event 1 — "Remous sous la Manche": a short, subtle shake of the interface
  useEffect(() => {
    if (!shakeAt || reducedMotion || Date.now() - shakeAt > SHAKE_MS) return;
    setShaking(true);
    const timer = setTimeout(() => setShaking(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shakeAt, reducedMotion]);

  useEffect(() => {
    startLoop();
    // A journey that was running before a refresh resumes paused, with a message.
    const s = getState();
    if (s.journey.status === "running") {
      update("journey", { status: "paused" });
      pushToast({ kind: "info", title: "toast.restored.title", message: "toast.restored.message", icon: "check" });
    }
    if (offlinePreview || degradedPreview) {
      setState({ net: offlinePreview ? "offline" : "degraded" });
      update("ui", { offlineEntry: true, family: null, inspecting: null, settings: false });
      return () => {
        setState({ net: "online" });
        update("ui", { offlineEntry: false });
      };
    }
    const monitor = startNetworkMonitor((next, previous) => {
      setState({ net: next });
      const currentJourney = getState().journey;
      const needsOfflineEntry =
        ["intro", "map", "arrival"].includes(currentJourney.screen) ||
        (currentJourney.screen === "journey" && currentJourney.status !== "running");
      if ((next === "offline" || next === "degraded") && needsOfflineEntry) {
        update("ui", { offlineEntry: true, family: null, inspecting: null, settings: false });
      }
      if (next === "online") {
        update("ui", { offlineEntry: false });
        const journey = getState().journey;
        if (journey.screen === "journey" && journey.status === "running") {
          update("journey", { screen: "intro", status: "paused", progress: clock.progress });
          saveNow();
        }
      }
      if (previous === null) return;
      if (next === "offline") pushToast({ kind: "net", net: "offline" });
      if (next === "degraded") pushToast({ kind: "net", net: "degraded" });
      if (next === "reconnecting") pushToast({ kind: "net", net: "reconnecting", duration: 3000 });
      if (next === "online" && previous !== "online") pushToast({ kind: "net", net: "online", duration: 4000 });
    });
    return () => monitor.stop();
  }, []);

  const running = status === "running" && screen === "journey" && !family && !inspecting;
  useEffect(() => {
    if (!sound) {
      setRumble(false);
      return;
    }
    setRumble(running);
  }, [sound, running]);

  if (net === "online") return null;

  return (
    <div
      className={`hc${shaking ? " is-shaking" : ""}`}
      data-theme={theme}
      data-motion={reducedMotion ? "reduce" : "full"}
      lang={lang}
    >
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          // le site hôte route sur #/… : on déplace le focus sans toucher à l'adresse
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {t("a11y.skip")}
      </a>
      {screen === "map" && <MapIntro />}
      {screen === "journey" && <JourneyView />}
      {screen === "arrival" && <Arrival />}

      {offlineEntry && <OfflineEntry onEnter={beginOfflineMap} reducedMotion={reducedMotion} />}

      {family && (
        <ErrorBoundary inline onRetry={() => setFamilyAttempt((n) => n + 1)} onClose={closeFamily}>
          <Suspense fallback={<div className="overlay-loading">{t("family.loading")}</div>}>
            <FamilyCenter />
          </Suspense>
        </ErrorBoundary>
      )}
      {inspecting && <DiscoveryCard />}
      <Toasts />
      {dev && <DevPanel />}
    </div>
  );
}

function OfflineEntry({ onEnter, reducedMotion }) {
  const t = useT();
  useEffect(() => {
    const timer = window.setTimeout(onEnter, reducedMotion ? 900 : 4800);
    return () => window.clearTimeout(timer);
  }, [onEnter, reducedMotion]);

  return (
    <section className={`offline-entry${reducedMotion ? " is-still" : ""}`} role="alertdialog" aria-modal="true" aria-labelledby="offline-entry-title" aria-describedby="offline-entry-copy">
      <div className="offline-entry__visual" aria-hidden="true">
        <div className="offline-entry__rings">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="offline-entry__track">
          <span />
        </div>
      </div>
      <div className="offline-entry__content">
        <p className="offline-entry__status">{t("offline.entry.status")}</p>
        <h1 id="offline-entry-title">{t("offline.entry.title")}</h1>
        <p id="offline-entry-copy">{t("offline.entry.copy")}</p>
        <div className="offline-entry__progress" aria-hidden="true">
          <span />
        </div>
        <p className="offline-entry__caption">{t("offline.entry.caption")}</p>
        <button type="button" className="offline-entry__button" onClick={onEnter} autoFocus>
          {t("offline.entry.enter")}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
