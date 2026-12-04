import { JOURNEY_EVENTS, MODES, derivedStateAt, journeyStartProgress } from "../data/events";
import { DISCOVERIES } from "../data/discoveries";
import { getState, saveNow, setState, update } from "./store";
import { chime } from "../../../lib/sound";

// Single journey controller. Progress lives in `clock` (read every frame by the 3D
// scene and the 2D view) and is copied into the store a few times per second for
// the HUD and for persistence. Events fire exactly once, in order, from the
// progress value, so demo mode and real mode follow the same deterministic path.
export const clock = { progress: getState().journey.progress };

let rafId = null;
let lastTime = 0;
let lastSync = 0;
let toastSeq = 0;

export function isFrozen(s = getState()) {
  return s.journey.status !== "running" || Boolean(s.ui.family) || Boolean(s.ui.inspecting) || s.ui.settings === "modal";
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  const s = getState();
  if (!isFrozen(s)) {
    clock.progress = Math.min(1, clock.progress + dt / MODES[s.journey.mode].duration);
    checkEvents();
    if (now - lastSync > 250) {
      lastSync = now;
      update("journey", { progress: clock.progress });
    }
    if (clock.progress >= 1) finish();
  }
  rafId = requestAnimationFrame(frame);
}

export function startLoop() {
  if (rafId !== null) return;
  clock.progress = getState().journey.progress;
  lastTime = performance.now();
  rafId = requestAnimationFrame(frame);
}

function checkEvents() {
  const fired = getState().journey.fired;
  for (const event of JOURNEY_EVENTS) {
    if (event.at <= clock.progress && !fired.includes(event.id)) {
      fire(event);
      return; // at most one event per frame keeps notifications readable
    }
  }
}

export function pushToast(toast) {
  const id = ++toastSeq;
  update("ui", (ui) => ({ toasts: [...ui.toasts.slice(-2), { id, ...toast }] }));
  setTimeout(() => dismissToast(id), toast.duration ?? 6500);
  return id;
}

export function dismissToast(id) {
  update("ui", (ui) => ({ toasts: ui.toasts.filter((toast) => toast.id !== id) }));
}

function fire(event) {
  const s = getState();
  const patch = { journey: { ...s.journey, fired: [...s.journey.fired, event.id], progress: clock.progress } };
  if (event.theme) patch.theme = event.theme;
  if (event.lang) patch.lang = event.lang;
  setState(patch);
  if (event.id === "turbulence") {
    update("ui", { shakeAt: Date.now() });
    if (s.prefs.sound) chime("turbulence");
  }
  if (event.id === "family-pause") update("ui", { family: "hub", settings: false });
  pushToast({ kind: "event", eventId: event.id, icon: event.icon });
  if (s.prefs.sound && event.id !== "turbulence") chime("event");
  saveNow();
}

export function startJourney(mode) {
  const progress = journeyStartProgress(mode);
  clock.progress = progress;
  setState({
    theme: "light",
    lang: "fr",
    journey: { status: "running", screen: "journey", mode, progress, fired: [] },
  });
  update("ui", { family: null, inspecting: null, settings: false, toasts: [] });
  saveNow();
}

export function enterOfflineJourney() {
  const current = getState();
  const canResume = current.journey.status !== "finished" && current.journey.progress > 0 && current.journey.progress < 1;
  const progress = canResume ? current.journey.progress : journeyStartProgress(current.journey.mode);
  const fired = canResume ? current.journey.fired : [];
  clock.progress = progress;
  setState({
    journey: {
      ...current.journey,
      status: "running",
      screen: "journey",
      progress,
      fired,
    },
  });
  update("ui", { offlineEntry: false, family: null, inspecting: null, settings: false });
  saveNow();
}

export function beginOfflineMap() {
  const current = getState();
  const canResume =
    current.journey.status !== "finished" &&
    current.journey.progress > 0 &&
    current.journey.progress < 1;
  const progress = canResume ? current.journey.progress : 0;
  clock.progress = progress;
  update("journey", {
    screen: "map",
    status: "idle",
    mode: canResume ? current.journey.mode : "journey",
    progress,
    fired: canResume ? current.journey.fired : [],
  });
  update("ui", { offlineEntry: false, family: null, inspecting: null, settings: false });
  saveNow();
}

export function showMapIntro(mode) {
  update("journey", { screen: "map", mode, status: "idle" });
}

export function pause() {
  update("journey", { status: "paused", progress: clock.progress });
  saveNow();
}

export function resume() {
  update("journey", { status: "running", screen: "journey" });
}

/** Jump to just before an event so it fires naturally (demo and replay). */
export function jumpToEvent(eventId) {
  const target = JOURNEY_EVENTS.find((event) => event.id === eventId);
  if (!target) return;
  const progress = Math.max(0, target.at - 0.004);
  clock.progress = progress;
  const before = JOURNEY_EVENTS.filter((event) => event.at < target.at).map((event) => event.id);
  const derived = derivedStateAt(progress);
  setState((s) => ({
    ...derived,
    journey: { ...s.journey, progress, fired: before, status: "running", screen: "journey" },
  }));
  update("ui", { family: null, inspecting: null });
}

/** Developer testing: apply an event immediately without moving the shuttle. */
export function triggerNow(eventId) {
  const event = JOURNEY_EVENTS.find((e) => e.id === eventId);
  if (!event) return;
  const s = getState();
  const fired = s.journey.fired.filter((id) => id !== eventId);
  setState({ journey: { ...s.journey, fired } });
  fire(event);
}

function finish() {
  update("journey", { status: "finished", screen: "arrival", progress: 1 });
  update("ui", { family: null, inspecting: null });
  saveNow();
}

export function exitToIntro() {
  if (getState().net !== "online") {
    beginOfflineMap();
    return;
  }
  update("journey", { screen: "intro", status: getState().journey.status === "running" ? "paused" : getState().journey.status, progress: clock.progress });
  update("ui", { family: null, inspecting: null, settings: false });
  saveNow();
}

export function openFamily(view = "hub") {
  update("ui", { family: view, settings: false });
}

export function closeFamily() {
  update("ui", { family: null });
}

export function inspect(discoveryId) {
  const discovery = DISCOVERIES.find((d) => d.id === discoveryId);
  if (!discovery) return;
  collect(discoveryId);
  update("ui", { inspecting: discoveryId, settings: false });
}

export function closeInspection() {
  update("ui", { inspecting: null });
}

export function collect(discoveryId) {
  const s = getState();
  if (s.games.found.includes(discoveryId)) return false;
  update("games", { found: [...s.games.found, discoveryId] });
  if (s.prefs.sound) chime("success");
  return true;
}
