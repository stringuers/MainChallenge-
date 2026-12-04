import * as THREE from "three";

// Procedural textures drawn on a canvas at load time: no image files to download
// or cache, so the scene keeps working offline and stays tiny.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvas(size) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return [c, c.getContext("2d")];
}

function finish(c, repeatU, repeatV) {
  const texture = new THREE.CanvasTexture(c);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatU, repeatV);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function speckle(ctx, size, rand, count, light, dark) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rand() > 0.5 ? light : dark;
    const s = rand() * 2.2 + 0.4;
    ctx.fillRect(rand() * size, rand() * size, s, s);
  }
}

/** Concrete surface of a precast lining segment: tonal variation, aggregate, damp streaks. */
export function liningTexture(repeatU, repeatV) {
  const size = 512;
  const [c, ctx] = canvas(size);
  const rand = seeded(7);
  ctx.fillStyle = "#8d8b85";
  ctx.fillRect(0, 0, size, size);
  // large tonal variation
  for (let i = 0; i < 40; i++) {
    const g = ctx.createRadialGradient(rand() * size, rand() * size, 0, rand() * size, rand() * size, 60 + rand() * 120);
    g.addColorStop(0, `rgba(${rand() > 0.5 ? "255,250,240" : "40,38,34"},0.06)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  speckle(ctx, size, rand, 9000, "rgba(255,255,255,0.10)", "rgba(0,0,0,0.12)");
  // vertical damp streaks
  for (let i = 0; i < 7; i++) {
    const x = rand() * size;
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, "rgba(30,28,24,0)");
    g.addColorStop(0.5, "rgba(30,28,24,0.10)");
    g.addColorStop(1, "rgba(30,28,24,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 6 + rand() * 18, size);
  }
  // joints and bolt pockets are real geometry in lining-ring.glb; only a faint
  // casting seam and a few hairline cracks are painted
  ctx.strokeStyle = "rgba(25,24,22,0.25)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    let x = rand() * size;
    let y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (rand() - 0.5) * 30;
      y += rand() * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return finish(c, repeatU, repeatV);
}

export function slabTexture(repeatU, repeatV) {
  const size = 256;
  const [c, ctx] = canvas(size);
  const rand = seeded(11);
  ctx.fillStyle = "#4f4d49";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, rand, 5000, "rgba(255,255,255,0.08)", "rgba(0,0,0,0.18)");
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, 0, size, 2);
  return finish(c, repeatU, repeatV);
}

export function walkwayTexture(repeatU, repeatV) {
  const size = 256;
  const [c, ctx] = canvas(size);
  const rand = seeded(23);
  ctx.fillStyle = "#6f6d68";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, rand, 4000, "rgba(255,255,255,0.1)", "rgba(0,0,0,0.15)");
  // yellow safety edge along one side
  ctx.fillStyle = "#c9a227";
  ctx.fillRect(size - 26, 0, 26, size);
  return finish(c, repeatU, repeatV);
}

/** Emergency exit sign of a cross-passage: white running figure and arrow on green (ISO 7010 style). */
export function signTexture() {
  const [c, ctx] = canvas(256);
  c.height = 100;
  ctx.fillStyle = "#13834a";
  ctx.fillRect(0, 0, 256, 100);
  ctx.strokeStyle = "#f4f6f1";
  ctx.fillStyle = "#f4f6f1";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // running figure
  ctx.beginPath();
  ctx.arc(70, 22, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(48, 46); ctx.lineTo(64, 38); ctx.lineTo(80, 44); ctx.lineTo(92, 56);
  ctx.moveTo(64, 38); ctx.lineTo(58, 62); ctx.lineTo(74, 72); ctx.lineTo(70, 90);
  ctx.moveTo(58, 62); ctx.lineTo(42, 76); ctx.lineTo(30, 72);
  ctx.stroke();
  // door frame
  ctx.lineWidth = 6;
  ctx.strokeRect(104, 16, 34, 70);
  // arrow
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(160, 50); ctx.lineTo(228, 50);
  ctx.moveTo(206, 28); ctx.lineTo(230, 50); ctx.lineTo(206, 72);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  // the sign box faces +x: map u along z
  texture.center.set(0.5, 0.5);
  return texture;
}

/** Kilometre plate: redrawn when the plate leapfrogs to its next position. */
export function kmTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 168;
  const ctx = c.getContext("2d");
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const draw = (label) => {
    ctx.fillStyle = "#efece4";
    ctx.fillRect(0, 0, 256, 168);
    ctx.strokeStyle = "#1c1b18";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 152);
    ctx.fillStyle = "#1c1b18";
    ctx.font = "600 30px 'Barlow Condensed', 'Arial Narrow', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PK  ·  km", 128, 46);
    ctx.font = "700 92px 'Barlow Condensed', 'Arial Narrow', sans-serif";
    ctx.fillText(label, 128, 140);
    texture.needsUpdate = true;
  };
  draw("0.0");
  return { texture, draw };
}

/** Procedural concrete relief map (grayscale height) for crisp specular grazing along lining joints. */
export function liningBumpTexture(repeatU, repeatV) {
  const size = 256;
  const [c, ctx] = canvas(size);
  const rand = seeded(41);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, rand, 6500, "rgba(255,255,255,0.16)", "rgba(0,0,0,0.18)");
  ctx.strokeStyle = "rgba(35,35,35,0.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rand() * size, 0);
    ctx.lineTo(rand() * size, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatU, repeatV);
  tex.anisotropy = 4;
  return tex;
}

/** Crushed stone railway ballast & embankment shoulder for open-air terminals. */
export function ballastTexture(repeatU, repeatV) {
  const size = 256;
  const [c, ctx] = canvas(size);
  const rand = seeded(97);
  ctx.fillStyle = "#5c5a55";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, rand, 9000, "rgba(215,210,198,0.18)", "rgba(28,27,24,0.28)");
  return finish(c, repeatU, repeatV);
}

/** Terminal portal lintel signboard (Coquelles / Folkestone). */
export function portalSignTexture(title, subtitle) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1c1b18";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#c8361b";
  ctx.fillRect(0, 0, 24, 128);
  ctx.strokeStyle = "#ece8de";
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = "#ece8de";
  ctx.font = "700 44px 'Barlow Condensed', 'Arial Narrow', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 44, 62);
  ctx.fillStyle = "#b39a6b";
  ctx.font = "500 22px 'IBM Plex Mono', monospace";
  ctx.fillText(subtitle, 44, 98);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
