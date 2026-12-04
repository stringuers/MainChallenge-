let cached;

/** True when the browser can create a WebGL 2 context (needed by the 3D tunnel). */
export function hasWebGL() {
  if (cached !== undefined) return cached;
  try {
    const canvas = document.createElement("canvas");
    cached = Boolean(canvas.getContext("webgl2"));
  } catch {
    cached = false;
  }
  return cached;
}

/** Rough low-power guess: touch-first devices or few CPU cores get the lighter pipeline. */
export function isLowPower() {
  return window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
}
