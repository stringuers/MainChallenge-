// Optional synthesized sound effects via the Web Audio API (zero remote audio files).
// Off by default; every sonic cue has a clear matching visual indicator.
let ctx;
let rumble;
let clackTimer;

function context() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx ??= new AudioCtx();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function brownNoiseBuffer(audio) {
  const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  return buffer;
}

function railClack(audio) {
  const now = audio.currentTime;
  [0, 0.14].forEach((offset) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(115, now + offset);
    osc.frequency.exponentialRampToValueAtTime(48, now + offset + 0.06);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.045, now + offset + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.075);
    osc.connect(gain).connect(audio.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.085);
  });
}

export function setRumble(on) {
  if (!on) {
    clearInterval(clackTimer);
    clackTimer = null;
    if (rumble && ctx) rumble.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
    return;
  }
  const audio = context();
  if (!audio) return;
  if (!rumble) {
    const source = audio.createBufferSource();
    source.buffer = brownNoiseBuffer(audio);
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 145;
    const gain = audio.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
    rumble = { source, gain };
  }
  rumble.gain.gain.setTargetAtTime(0.18, audio.currentTime, 0.55);
  if (!clackTimer) {
    clackTimer = setInterval(() => {
      if (ctx && ctx.state === "running") railClack(ctx);
    }, 1650);
  }
}

export function chime(kind = "event") {
  const audio = context();
  if (!audio) return;
  const now = audio.currentTime;

  if (kind === "click") {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.05);
    return;
  }

  if (kind === "snap") {
    [220, 440, 660].forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.035;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
    return;
  }

  if (kind === "sonar") {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.45);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.55);
    return;
  }

  if (kind === "turbulence") {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.65);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.75);
    return;
  }

  const notes = kind === "success" ? [587.33, 880] : kind === "error" ? [311.13, 246.94] : [523.25, 659.25, 783.99];
  notes.forEach((frequency, index) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    const start = now + index * 0.1;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.52);
  });
}
