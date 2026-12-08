"use strict";

/**
 * CUCKOO METRONOME
 * Core engine shell: responsive Canvas setup, game loop,
 * dark clockmaker attic theme, and reusable drawing utilities.
 */

const CONFIG = {
  maxDeltaSeconds: 0.05,
  maxDpr: 2,
  dustCount: 42,
  palette: {
    bgTop: "#140f0c",
    bgMid: "#1b140f",
    bgBottom: "#0a0807",
    plankLine: "rgba(6, 4, 3, 0.55)",
    plankHighlight: "rgba(218, 173, 102, 0.03)",
    beamFill: "#120d0a",
    beamEdge: "rgba(182, 137, 66, 0.14)",
    lanternCore: "rgba(244, 186, 94, 0.16)",
    lanternMid: "rgba(214, 134, 52, 0.07)",
    lanternFade: "rgba(18, 13, 10, 0)",
    gearFill: "rgba(38, 28, 19, 0.72)",
    gearStroke: "rgba(182, 137, 66, 0.24)",
    brassLight: "#e5be73",
    brassMid: "#b68942",
    brassDark: "#5e431d",
    ivory: "#f0e4cd",
    mutedIvory: "rgba(240, 228, 205, 0.65)",
    dust: "rgba(242, 210, 148, 0.42)",
    vignette: "rgba(4, 3, 2, 0.78)"
  }
};

const state = {
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  dpr: 1,
  isRunning: false,
  rafId: null,
  lastTimestamp: 0,
  elapsedTime: 0,
  deltaTime: 0,
  dustMotes: [],
  ambientGears: []
};

/* -------------------------------------------------------------------------- */
/* Utility & Math Helpers                                                     */
/* -------------------------------------------------------------------------- */

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

/* -------------------------------------------------------------------------- */
/* Canvas Setup & Responsive Sizing                                           */
/* -------------------------------------------------------------------------- */

function resizeCanvas() {
  if (!state.canvas || !state.ctx) {
    return;
  }

  const container = state.canvas.parentElement;
  const rect = container
    ? container.getBoundingClientRect()
    : { width: window.innerWidth, height: window.innerHeight };

  const cssWidth = Math.max(1, Math.floor(rect.width));
  const cssHeight = Math.max(1, Math.floor(rect.height));
  const dpr = clamp(window.devicePixelRatio || 1, 1, CONFIG.maxDpr);

  state.width = cssWidth;
  state.height = cssHeight;
  state.dpr = dpr;

  state.canvas.width = Math.floor(cssWidth * dpr);
  state.canvas.height = Math.floor(cssHeight * dpr);
  state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  rebuildAmbientElements();
}

function clearCanvas(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
}

/* -------------------------------------------------------------------------- */
/* Scene & Ambient Initialization                                             */
/* -------------------------------------------------------------------------- */

function createDustMote(width, height) {
  return {
    x: randomRange(0, width),
    y: randomRange(0, height),
    radius: randomRange(0.7, 2.2),
    speedY: randomRange(-10, -3),
    driftAmp: randomRange(4, 14),
    driftFreq: randomRange(0.4, 1.1),
    phase: randomRange(0, Math.PI * 2),
    alpha: randomRange(0.18, 0.58)
  };
}

function rebuildAmbientElements() {
  const { width, height } = state;
  const minDim = Math.min(width, height);

  state.dustMotes = Array.from({ length: CONFIG.dustCount }, () =>
    createDustMote(width, height)
  );

  state.ambientGears = [
    {
      x: width * 0.16,
      y: height * 0.24,
      outerRadius: clamp(minDim * 0.13, 42, 110),
      innerRadius: clamp(minDim * 0.045, 16, 38),
      teeth: 14,
      rotation: 0.2,
      speed: 0.08
    },
    {
      x: width * 0.84,
      y: height * 0.28,
      outerRadius: clamp(minDim * 0.16, 48, 130),
      innerRadius: clamp(minDim * 0.055, 18, 44),
      teeth: 18,
      rotation: 0.9,
      speed: -0.06
    },
    {
      x: width * 0.8,
      y: height * 0.78,
      outerRadius: clamp(minDim * 0.11, 36, 92),
      innerRadius: clamp(minDim * 0.038, 12, 30),
      teeth: 12,
      rotation: 0.4,
      speed: 0.11
    }
  ];
}

/* -------------------------------------------------------------------------- */
/* Reusable Drawing Functions (Dark Clockmaker Attic Theme)                   */
/* -------------------------------------------------------------------------- */

function drawRadialGlow(ctx, x, y, innerRadius, outerRadius, colorStops) {
  const gradient = ctx.createRadialGradient(x, y, innerRadius, x, y, outerRadius);
  for (const stop of colorStops) {
    gradient.addColorStop(stop.offset, stop.color);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, state.width, state.height);
}

function drawAtticBackdrop(ctx, width, height) {
  const wallGradient = ctx.createLinearGradient(0, 0, 0, height);
  wallGradient.addColorStop(0, CONFIG.palette.bgTop);
  wallGradient.addColorStop(0.52, CONFIG.palette.bgMid);
  wallGradient.addColorStop(1, CONFIG.palette.bgBottom);

  ctx.fillStyle = wallGradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical aged timber planks
  const plankWidth = clamp(Math.floor(width / 12), 56, 110);
  ctx.lineWidth = 1;
  for (let x = plankWidth; x < width; x += plankWidth) {
    ctx.strokeStyle = CONFIG.palette.plankLine;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();

    ctx.strokeStyle = CONFIG.palette.plankHighlight;
    ctx.beginPath();
    ctx.moveTo(x + 2, 0);
    ctx.lineTo(x + 2, height);
    ctx.stroke();
  }
}

function drawAtticBeams(ctx, width, height) {
  const beamThickness = clamp(Math.min(width, height) * 0.055, 22, 46);
  const roofDrop = clamp(height * 0.16, 48, 120);

  ctx.save();
  ctx.fillStyle = CONFIG.palette.beamFill;
  ctx.strokeStyle = CONFIG.palette.beamEdge;
  ctx.lineWidth = 1.25;

  // Left angled rafter
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.36, 0);
  ctx.lineTo(0, roofDrop * 1.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right angled rafter
  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(width * 0.64, 0);
  ctx.lineTo(width, roofDrop * 1.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top crossbeam
  ctx.fillRect(0, 0, width, beamThickness * 0.72);
  ctx.strokeRect(0, 0, width, beamThickness * 0.72);

  // Workbench silhouette at bottom edge
  const benchHeight = clamp(height * 0.08, 28, 64);
  ctx.fillRect(0, height - benchHeight, width, benchHeight);
  ctx.beginPath();
  ctx.moveTo(0, height - benchHeight);
  ctx.lineTo(width, height - benchHeight);
  ctx.stroke();
  ctx.restore();
}

function drawGear(ctx, gear) {
  const { x, y, outerRadius, innerRadius, teeth, rotation } = gear;
  const toothDepth = outerRadius * 0.16;
  const rootRadius = outerRadius - toothDepth;
  const step = (Math.PI * 2) / teeth;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  ctx.beginPath();
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.72;

    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * rootRadius, Math.sin(a0) * rootRadius);
    } else {
      ctx.lineTo(Math.cos(a0) * rootRadius, Math.sin(a0) * rootRadius);
    }
    ctx.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    ctx.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    ctx.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    ctx.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  ctx.closePath();

  // Inner hub cutout
  ctx.moveTo(innerRadius, 0);
  ctx.arc(0, 0, innerRadius, 0, Math.PI * 2, true);

  ctx.fillStyle = CONFIG.palette.gearFill;
  ctx.strokeStyle = CONFIG.palette.gearStroke;
  ctx.lineWidth = 1.5;
  ctx.fill("evenodd");
  ctx.stroke();

  // Subtle spoke ring
  ctx.beginPath();
  ctx.arc(0, 0, rootRadius * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawDustMotes(ctx, motes, elapsedTime) {
  ctx.save();
  for (const mote of motes) {
    const driftX = Math.sin(elapsedTime * mote.driftFreq + mote.phase) * mote.driftAmp;
    ctx.globalAlpha = mote.alpha;
    ctx.fillStyle = CONFIG.palette.dust;
    ctx.beginPath();
    ctx.arc(mote.x + driftX, mote.y, mote.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTitlePlaque(ctx, width, height, elapsedTime) {
  const centerX = width * 0.5;
  const centerY = height * 0.48;
  const plaqueW = clamp(width * 0.56, 260, 520);
  const plaqueH = clamp(height * 0.24, 124, 176);
  const plaqueX = centerX - plaqueW * 0.5;
  const plaqueY = centerY - plaqueH * 0.5;

  // Gentle brass gleam modulation
  const shimmer = 0.72 + Math.sin(elapsedTime * 1.4) * 0.08;

  ctx.save();

  // Plaque body
  const bodyGrad = ctx.createLinearGradient(plaqueX, plaqueY, plaqueX, plaqueY + plaqueH);
  bodyGrad.addColorStop(0, "rgba(33, 24, 17, 0.92)");
  bodyGrad.addColorStop(1, "rgba(18, 13, 10, 0.96)");
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(plaqueX, plaqueY, plaqueW, plaqueH);

  // Brass frame
  ctx.strokeStyle = CONFIG.palette.brassMid;
  ctx.lineWidth = 2;
  ctx.strokeRect(plaqueX, plaqueY, plaqueW, plaqueH);

  ctx.strokeStyle = "rgba(229, 190, 115, 0.28)";
  ctx.lineWidth = 1;
  ctx.strokeRect(plaqueX + 6, plaqueY + 6, plaqueW - 12, plaqueH - 12);

  // Corner brass rivets
  const rivetOffset = 14;
  const rivets = [
    [plaqueX + rivetOffset, plaqueY + rivetOffset],
    [plaqueX + plaqueW - rivetOffset, plaqueY + rivetOffset],
    [plaqueX + rivetOffset, plaqueY + plaqueH - rivetOffset],
    [plaqueX + plaqueW - rivetOffset, plaqueY + plaqueH - rivetOffset]
  ];
  ctx.fillStyle = CONFIG.palette.brassLight;
  for (const [rx, ry] of rivets) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Title typography
  const titleSize = clamp(Math.floor(plaqueW * 0.082), 20, 40);
  const subtitleSize = clamp(Math.floor(titleSize * 0.36), 11, 14);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.globalAlpha = shimmer;
  ctx.fillStyle = CONFIG.palette.brassLight;
  ctx.font = `600 ${titleSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText("CUCKOO METRONOME", centerX, centerY - plaqueH * 0.1);

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = CONFIG.palette.mutedIvory;
  ctx.font = `400 ${subtitleSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText("CLOCKMAKER'S ATTIC  •  STAGE READY", centerX, centerY + plaqueH * 0.22);

  ctx.restore();
}

function drawVignette(ctx, width, height) {
  const outerRadius = Math.hypot(width, height) * 0.56;
  drawRadialGlow(ctx, width * 0.5, height * 0.5, outerRadius * 0.38, outerRadius, [
    { offset: 0, color: "rgba(0, 0, 0, 0)" },
    { offset: 1, color: CONFIG.palette.vignette }
  ]);
}

/* -------------------------------------------------------------------------- */
/* Core Update & Render Loop                                                  */
/* -------------------------------------------------------------------------- */

function update(dt) {
  state.elapsedTime += dt;

  for (const gear of state.ambientGears) {
    gear.rotation += gear.speed * dt;
  }

  for (const mote of state.dustMotes) {
    mote.y += mote.speedY * dt;
    if (mote.y < -10) {
      mote.y = state.height + 10;
      mote.x = randomRange(0, state.width);
    }
  }
}

function render(ctx) {
  const { width, height, elapsedTime } = state;

  clearCanvas(ctx, width, height);
  drawAtticBackdrop(ctx, width, height);

  // Warm swaying attic lantern glow
  const lanternX = width * 0.5 + Math.sin(elapsedTime * 0.45) * 14;
  const lanternY = height * 0.26;
  const lanternRadius = Math.max(width, height) * 0.55;
  drawRadialGlow(ctx, lanternX, lanternY, 12, lanternRadius, [
    { offset: 0, color: CONFIG.palette.lanternCore },
    { offset: 0.45, color: CONFIG.palette.lanternMid },
    { offset: 1, color: CONFIG.palette.lanternFade }
  ]);

  for (const gear of state.ambientGears) {
    drawGear(ctx, gear);
  }

  drawAtticBeams(ctx, width, height);
  drawDustMotes(ctx, state.dustMotes, elapsedTime);
  drawTitlePlaque(ctx, width, height, elapsedTime);
  drawVignette(ctx, width, height);
}

function gameLoop(timestamp) {
  if (!state.isRunning) {
    return;
  }

  if (state.lastTimestamp === 0) {
    state.lastTimestamp = timestamp;
  }

  const rawDelta = (timestamp - state.lastTimestamp) / 1000;
  state.deltaTime = clamp(rawDelta, 0, CONFIG.maxDeltaSeconds);
  state.lastTimestamp = timestamp;

  update(state.deltaTime);
  render(state.ctx);

  state.rafId = window.requestAnimationFrame(gameLoop);
}

/* -------------------------------------------------------------------------- */
/* Lifecycle & Event Binding                                                  */
/* -------------------------------------------------------------------------- */

function startLoop() {
  if (state.isRunning) {
    return;
  }
  state.isRunning = true;
  state.lastTimestamp = 0;
  state.rafId = window.requestAnimationFrame(gameLoop);
}

function stopLoop() {
  state.isRunning = false;
  if (state.rafId !== null) {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    stopLoop();
  } else {
    startLoop();
  }
}

function init() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error("Could not find #game-canvas element.");
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire 2D rendering context.");
  }

  state.canvas = canvas;
  state.ctx = ctx;

  resizeCanvas();

  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  startLoop();
}

window.addEventListener("DOMContentLoaded", init);
