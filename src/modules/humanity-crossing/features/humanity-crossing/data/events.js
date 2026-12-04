// The crossing timeline. `at` is the position in the journey (0 = Coquelles, 1 = back
// in Coquelles after the return trip). Official challenge events are flagged.
// The order follows the story: into the tunnel, turbulence, British control,
// Folkestone turnaround, family break, back on the French side, out of the tunnel.
// `number` is the event's number in the official challenge list.
export const JOURNEY_EVENTS = [
  { id: "tunnel-dark", at: 0.05, official: true, number: 2, icon: "moon", theme: "dark" },
  { id: "turbulence", at: 0.2, official: true, number: 1, icon: "wave" },
  { id: "uk-control", at: 0.4, official: true, number: 3, icon: "flag-uk", lang: "en" },
  { id: "folkestone", at: 0.5, official: false, icon: "loop" },
  { id: "family-pause", at: 0.62, official: true, number: 5, icon: "dice" },
  { id: "france-return", at: 0.86, official: true, number: 4, icon: "flag-fr", lang: "fr" },
  { id: "tunnel-exit", at: 0.95, official: false, icon: "sun", theme: "light" },
];

/** Official events in the challenge's own order (1 Remous … 5 Pause en famille). */
export const OFFICIAL_EVENTS = JOURNEY_EVENTS.filter((event) => event.official).sort((a, b) => a.number - b.number);

// Durations are a simulation for the experience, not real train timings.
// The real Shuttle crossing takes about 35 minutes.
export const MODES = {
  demo: { duration: 110 }, // all five official events in under two minutes
  journey: { duration: 540 },
};

// Visual travel speed in the 3D scene (metres per second).
export const SPEED = 24;

export const journeyLength = (mode) => SPEED * MODES[mode].duration;

/** Theme and language the journey implies at a given progress (used when jumping or resuming). */
export function derivedStateAt(progress) {
  let theme = "light";
  let lang = "fr";
  for (const event of JOURNEY_EVENTS) {
    if (event.at > progress) break;
    if (event.theme) theme = event.theme;
    if (event.lang) lang = event.lang;
  }
  return { theme, lang };
}

export function stageAt(progress) {
  if (progress < 0.05) return "boarding";
  if (progress < 0.5) return "outbound";
  if (progress < 0.95) return "return";
  return "arrival";
}

// Portals: journey positions where the shuttle enters and leaves the tunnel (match the events).
export const TUNNEL_IN = 0.05;
export const TUNNEL_OUT = 0.95;
export const TUNNEL_KM = 50.45; // real length of the Channel Tunnel (see docs/sources.md)

export const PORTAL_ENTRY_SECONDS = 4;

/** Start four seconds of normal-speed travel before the French tunnel portal. */
export const journeyStartProgress = (mode) => Math.max(0, TUNNEL_IN - PORTAL_ENTRY_SECONDS / MODES[mode].duration);

/** 0 at the French portal, 1 at the British portal (outbound then return); null outside the tunnel. */
export function journeyAlong(progress) {
  if (progress < TUNNEL_IN || progress > TUNNEL_OUT) return null;
  return progress <= 0.5 ? (progress - TUNNEL_IN) / (0.5 - TUNNEL_IN) : (TUNNEL_OUT - progress) / (TUNNEL_OUT - 0.5);
}
