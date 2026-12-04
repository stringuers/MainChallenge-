/**
 * Atmosphère sonore originale, entièrement synthétisée dans le navigateur (Web Audio).
 * Aucun fichier audio tiers. Rien ne joue tant que le visiteur n'a pas activé le son.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: { stop: () => void } | null = null;
let enabled = false;
let volume = 0.5;

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);
  return ctx;
}

function startAmbient() {
  const c = ensure();
  if (!c || !master || ambient) return;
  const out = c.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(0.05, c.currentTime + 3);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  out.connect(filter).connect(master);
  const oscs = [55, 82.5, 110.4, 164.8].map((f, i) => {
    const o = c.createOscillator();
    o.type = i % 2 ? 'sine' : 'triangle';
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = 0.5 / (i + 1);
    // lente respiration de chaque partiel
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.03 + i * 0.017;
    const lg = c.createGain();
    lg.gain.value = 0.25 / (i + 1);
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(out);
    o.start();
    lfo.start();
    return [o, lfo];
  });
  ambient = {
    stop: () => {
      out.gain.cancelScheduledValues(c.currentTime);
      out.gain.linearRampToValueAtTime(0, c.currentTime + 0.6);
      setTimeout(() => oscs.flat().forEach((o) => o.stop()), 700);
    },
  };
}

function tone(freq: number, at: number, dur: number, gain = 0.12) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(master);
  o.start(ctx.currentTime + at);
  o.stop(ctx.currentTime + at + dur + 0.05);
}

export const sound = {
  setEnabled(on: boolean) {
    enabled = on;
    if (on) {
      const c = ensure();
      void c?.resume();
      startAmbient();
    } else {
      ambient?.stop();
      ambient = null;
    }
  },
  setVolume(v: number) {
    volume = v;
    if (master && ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  },
  /** Fragment de mémoire restauré. */
  discovery() {
    if (!enabled || !ensure()) return;
    tone(523.25, 0, 0.9);
    tone(783.99, 0.12, 1.1, 0.09);
    tone(1046.5, 0.26, 1.4, 0.06);
  },
  /** Transition douce entre deux espaces. */
  transition() {
    if (!enabled || !ensure()) return;
    tone(196, 0, 0.5, 0.05);
  },
  /**
   * Balayage de fréquence pour l'exposition sur les ondes gravitationnelles.
   * Déclenché explicitement par le visiteur, donc joué même si l'ambiance est coupée.
   */
  chirp(durationS = 1.6) {
    const c = ensure();
    if (!c || !master) return;
    void c.resume();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    const t0 = c.currentTime;
    o.frequency.setValueAtTime(35, t0);
    o.frequency.exponentialRampToValueAtTime(250, t0 + durationS * 0.86);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.25, t0 + durationS * 0.86);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durationS);
    o.connect(g).connect(master);
    o.start(t0);
    o.stop(t0 + durationS + 0.05);
  },
};
