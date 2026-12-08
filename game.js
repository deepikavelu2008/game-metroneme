"use strict";

/**
 * CUCKOO METRONOME
 * Phase 1 + Phase 2: Responsive Canvas setup, game loop,
 * dark clockmaker attic theme, animated antique clock background,
 * main menu navigation, level selection, instructions, and sound toggle.
 */

const CONFIG = {
    maxDeltaSeconds: 0.05,
    maxDpr: 2,
    dustCount: 42,
    levels: {
        1: {
            id: 1,
            title: "THE DUSTY PENDULUM",
            bpm: 72,
            unlocked: true
        },
        2: {
            id: 2,
            title: "TWIN ESCAPEMENT",
            bpm: 92,
            unlocked: false
        },
        3: {
            id: 3,
            title: "BELFRY GEARWORKS",
            bpm: 112,
            unlocked: false
        },
        4: {
            id: 4,
            title: "MIDNIGHT CUCKOO",
            bpm: 128,
            unlocked: false
        }
    },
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
    vignette: "rgba(4, 3, 2, 0.78)",
        clockWood: "rgba(24, 17, 12, 0.9)",
        clockFaceDark: "rgba(18, 13, 10, 0.94)",
        clockFaceInner: "rgba(31, 22, 15, 0.92)",
        clockTick: "rgba(240, 228, 205, 0.42)",
        clockHandShadow: "rgba(0, 0, 0, 0.55)"
    }
};

const ROMAN_NUMERALS = [
    "XII",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI"
];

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
  ambientGears: [],
    currentScreen: "menu",
    activeLevel: 1,
    soundEnabled: true,
    audioCtx: null,
    pendulumPhase: 0,
    clockGearRotation: 0,
    clockCenterXRatio: 0.5,
    ui: {
        screens: {},
        btnStart: null,
        btnLevels: null,
        btnInstructions: null,
        btnSound: null,
        soundStatus: null,
        btnLevelsBack: null,
        btnInstructionsBack: null,
        btnLevelBack: null,
        btnHudSound: null,
        hudLevelTitle: null,
        hudLevelBpm: null,
        levelFeedback: null,
        levelCards: []
    }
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
/* Audio Helpers (Web Audio Clockmaker Feedback)                              */
/* -------------------------------------------------------------------------- */

function ensureAudioContext() {
    if (!state.soundEnabled) {
        return null;
    }

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            return null;
        }

        if (!state.audioCtx) {
            state.audioCtx = new AudioContextClass();
        }

        if (state.audioCtx.state === "suspended") {
            state.audioCtx.resume().catch(() => { });
        }

        return state.audioCtx;
    } catch (_err) {
        return null;
    }
}

function playTone(freq, duration, type = "triangle", gainPeak = 0.08, delay = 0) {
    if (!state.soundEnabled) {
        return;
    }

    const audioCtx = ensureAudioContext();
    if (!audioCtx) {
        return;
    }

    try {
        const startTime = audioCtx.currentTime + delay;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
    } catch (_err) {
        // Ignore audio errors on restricted environments
    }
}

function playMenuClickSound() {
    playTone(620, 0.07, "triangle", 0.06);
}

function playCuckooChime() {
    playTone(784, 0.14, "sine", 0.07, 0);
    playTone(659.25, 0.2, "sine", 0.07, 0.12);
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
    const prevRotations = state.ambientGears.map((gear) => gear.rotation);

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
            rotation: prevRotations[0] !== undefined ? prevRotations[0] : 0.2,
            speed: 0.08
        },
        {
            x: width * 0.84,
            y: height * 0.28,
            outerRadius: clamp(minDim * 0.16, 48, 130),
            innerRadius: clamp(minDim * 0.055, 18, 44),
            teeth: 18,
            rotation: prevRotations[1] !== undefined ? prevRotations[1] : 0.9,
            speed: -0.06
        },
        {
            x: width * 0.8,
            y: height * 0.78,
            outerRadius: clamp(minDim * 0.11, 36, 92),
            innerRadius: clamp(minDim * 0.038, 12, 30),
            teeth: 12,
            rotation: prevRotations[2] !== undefined ? prevRotations[2] : 0.4,
            speed: 0.11
        }
    ];
}

/* -------------------------------------------------------------------------- */
/* Reusable Drawing Functions (Dark Clockmaker Attic Theme)                   */
/* -------------------------------------------------------------------------- */

function drawRadialGlow(ctx, x, y, innerRadius, outerRadius, colorStops) {
    if (state.width <= 0 || state.height <= 0) {
        return;
    }

    const safeInner = Math.max(0, innerRadius);
    const safeOuter = Math.max(safeInner + 1, outerRadius);
    const gradient = ctx.createRadialGradient(x, y, safeInner, x, y, safeOuter);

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

    function drawClockHand(ctx, angle, length, tailLength, width, color) {
        ctx.save();
        ctx.rotate(angle);

        // Subtle shadow
        ctx.strokeStyle = CONFIG.palette.clockHandShadow;
        ctx.lineWidth = width + 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-tailLength, 2);
        ctx.lineTo(length, 2);
        ctx.stroke();

        // Main hand
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(-tailLength, 0);
        ctx.lineTo(length, 0);
        ctx.stroke();

        // Ornate diamond tip
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(length + width * 1.4, 0);
        ctx.lineTo(length - width * 1.1, -width * 0.9);
        ctx.lineTo(length - width * 2.2, 0);
        ctx.lineTo(length - width * 1.1, width * 0.9);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    function drawAntiqueClockBackground(ctx, width, height, elapsedTime) {
        const minDim = Math.min(width, height);
        const centerX = width * state.clockCenterXRatio;
        const clockY = height * 0.43;
        const dialRadius = clamp(minDim * 0.28, 108, 210);
        const pendulumLength = clamp(height * 0.34, 115, 220);
        const swingAngle = Math.sin(state.pendulumPhase) * 0.24;

        ctx.save();

        // Swinging brass pendulum behind the clock face
        ctx.save();
        ctx.translate(centerX, clockY + dialRadius * 0.45);
        ctx.rotate(swingAngle);

        // Pendulum rod
        ctx.strokeStyle = "rgba(182, 137, 66, 0.58)";
        ctx.lineWidth = clamp(dialRadius * 0.032, 3, 5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, pendulumLength);
        ctx.stroke();

        // Pendulum bob
        const bobRadius = clamp(dialRadius * 0.16, 18, 34);
        const bobGrad = ctx.createRadialGradient(
            -bobRadius * 0.28,
            pendulumLength - bobRadius * 0.28,
            bobRadius * 0.1,
            0,
            pendulumLength,
            bobRadius
        );
        bobGrad.addColorStop(0, "#f6d898");
        bobGrad.addColorStop(0.55, CONFIG.palette.brassMid);
        bobGrad.addColorStop(1, CONFIG.palette.brassDark);

        ctx.fillStyle = bobGrad;
        ctx.beginPath();
        ctx.arc(0, pendulumLength, bobRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(229, 190, 115, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // Carved cuckoo clock wooden housing & gable peak
        const houseW = dialRadius * 2.35;
        const houseH = dialRadius * 2.3;
        const houseLeft = centerX - houseW * 0.5;
        const roofPeakY = clockY - dialRadius * 1.48;
        const eavesY = clockY - dialRadius * 0.84;
        const houseBottom = clockY + houseH * 0.52;

        ctx.fillStyle = CONFIG.palette.clockWood;
        ctx.strokeStyle = "rgba(182, 137, 66, 0.28)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(centerX, roofPeakY);
        ctx.lineTo(houseLeft + houseW, eavesY);
        ctx.lineTo(houseLeft + houseW * 0.94, houseBottom);
        ctx.lineTo(houseLeft + houseW * 0.06, houseBottom);
        ctx.lineTo(houseLeft, eavesY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Small cuckoo perch door above dial
        const doorW = dialRadius * 0.28;
        const doorH = dialRadius * 0.26;
        const doorX = centerX - doorW * 0.5;
        const doorY = clockY - dialRadius * 1.18;
        ctx.fillStyle = "#0e0a07";
        ctx.strokeStyle = "rgba(229, 190, 115, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(doorX, doorY + doorH);
        ctx.lineTo(doorX, doorY + doorH * 0.35);
        ctx.quadraticCurveTo(centerX, doorY - doorH * 0.15, doorX + doorW, doorY + doorH * 0.35);
        ctx.lineTo(doorX + doorW, doorY + doorH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Outer brass bezel
        const bezelGrad = ctx.createLinearGradient(
            centerX - dialRadius,
            clockY - dialRadius,
            centerX + dialRadius,
            clockY + dialRadius
        );
        bezelGrad.addColorStop(0, "rgba(229, 190, 115, 0.65)");
        bezelGrad.addColorStop(0.5, "rgba(130, 92, 38, 0.55)");
        bezelGrad.addColorStop(1, "rgba(229, 190, 115, 0.45)");

        ctx.fillStyle = CONFIG.palette.clockFaceDark;
        ctx.strokeStyle = bezelGrad;
        ctx.lineWidth = clamp(dialRadius * 0.065, 6, 12);
        ctx.beginPath();
        ctx.arc(centerX, clockY, dialRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner dial track & skeletonized centerpiece gear
        ctx.fillStyle = CONFIG.palette.clockFaceInner;
        ctx.beginPath();
        ctx.arc(centerX, clockY, dialRadius * 0.86, 0, Math.PI * 2);
        ctx.fill();

        drawGear(ctx, {
            x: centerX,
            y: clockY,
            outerRadius: dialRadius * 0.48,
            innerRadius: dialRadius * 0.15,
            teeth: 16,
            rotation: state.clockGearRotation
        });

        // Concentric brass hairlines
        ctx.strokeStyle = "rgba(229, 190, 115, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX, clockY, dialRadius * 0.86, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(centerX, clockY, dialRadius * 0.62, 0, Math.PI * 2);
        ctx.stroke();

        // 60 minute ticks
        for (let i = 0; i < 60; i += 1) {
            const angle = (i / 60) * Math.PI * 2 - Math.PI * 0.5;
            const isHour = i % 5 === 0;
            const innerR = dialRadius * (isHour ? 0.79 : 0.82);
            const outerR = dialRadius * 0.86;

            ctx.strokeStyle = isHour ? "rgba(229, 190, 115, 0.72)" : CONFIG.palette.clockTick;
            ctx.lineWidth = isHour ? 2 : 1;
            ctx.beginPath();
            ctx.moveTo(centerX + Math.cos(angle) * innerR, clockY + Math.sin(angle) * innerR);
            ctx.lineTo(centerX + Math.cos(angle) * outerR, clockY + Math.sin(angle) * outerR);
            ctx.stroke();
        }

        // Roman numerals
        const numeralSize = clamp(Math.floor(dialRadius * 0.125), 11, 22);
        ctx.fillStyle = "rgba(240, 228, 205, 0.72)";
        ctx.font = `600 ${numeralSize}px Georgia, "Times New Roman", serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let i = 0; i < 12; i += 1) {
            const angle = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
            const numeralR = dialRadius * 0.7;
            const nx = centerX + Math.cos(angle) * numeralR;
            const ny = clockY + Math.sin(angle) * numeralR;
            ctx.fillText(ROMAN_NUMERALS[i], nx, ny);
        }

        // Clock hands using real local time with mechanical second tick
        const now = new Date();
        const ms = now.getMilliseconds();
        const sec = now.getSeconds() + (ms > 880 ? (ms - 880) / 120 : 0);
        const min = now.getMinutes() + sec / 60;
        const hour = (now.getHours() % 12) + min / 60;

        const hourAngle = (hour / 12) * Math.PI * 2 - Math.PI * 0.5;
        const minAngle = (min / 60) * Math.PI * 2 - Math.PI * 0.5;
        const secAngle = (sec / 60) * Math.PI * 2 - Math.PI * 0.5;

        ctx.save();
        ctx.translate(centerX, clockY);
        drawClockHand(ctx, hourAngle, dialRadius * 0.46, dialRadius * 0.1, 4.5, CONFIG.palette.brassLight);
        drawClockHand(ctx, minAngle, dialRadius * 0.68, dialRadius * 0.13, 3.2, CONFIG.palette.ivory);

        // Thin sweeping/ticking second hand
        ctx.save();
        ctx.rotate(secAngle);
        ctx.strokeStyle = "#d97b54";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-dialRadius * 0.18, 0);
        ctx.lineTo(dialRadius * 0.74, 0);
        ctx.stroke();
        ctx.restore();

        // Center brass pin
        ctx.fillStyle = CONFIG.palette.brassLight;
        ctx.beginPath();
        ctx.arc(0, 0, clamp(dialRadius * 0.045, 5, 9), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = CONFIG.palette.brassDark;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // Subtle ambient pulse ring around dial
        const pulseAlpha = 0.07 + Math.sin(elapsedTime * 1.8) * 0.03;
        ctx.strokeStyle = `rgba(229, 190, 115, ${pulseAlpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, clockY, dialRadius * 1.07, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    function drawTitlePlaque(
        ctx,
        width,
        height,
        elapsedTime,
        title = "CUCKOO METRONOME",
        subtitle = "CLOCKMAKER'S ATTIC  •  STAGE READY"
    ) {
        const centerX = width * 0.5;
        const centerY = height * 0.48;
        const plaqueW = clamp(width * 0.56, 260, 520);
        const plaqueH = clamp(height * 0.24, 124, 176);
        const plaqueX = centerX - plaqueW * 0.5;
        const plaqueY = centerY - plaqueH * 0.5;

        const shimmer = 0.72 + Math.sin(elapsedTime * 1.4) * 0.08;

        ctx.save();

        const bodyGrad = ctx.createLinearGradient(plaqueX, plaqueY, plaqueX, plaqueY + plaqueH);
        bodyGrad.addColorStop(0, "rgba(33, 24, 17, 0.92)");
        bodyGrad.addColorStop(1, "rgba(18, 13, 10, 0.96)");
        ctx.fillStyle = bodyGrad;
        ctx.fillRect(plaqueX, plaqueY, plaqueW, plaqueH);

        ctx.strokeStyle = CONFIG.palette.brassMid;
        ctx.lineWidth = 2;
        ctx.strokeRect(plaqueX, plaqueY, plaqueW, plaqueH);

        ctx.strokeStyle = "rgba(229, 190, 115, 0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(plaqueX + 6, plaqueY + 6, plaqueW - 12, plaqueH - 12);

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

        const titleSize = clamp(Math.floor(plaqueW * 0.082), 20, 40);
        const subtitleSize = clamp(Math.floor(titleSize * 0.36), 11, 14);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.globalAlpha = shimmer;
        ctx.fillStyle = CONFIG.palette.brassLight;
        ctx.font = `600 ${titleSize}px Georgia, "Times New Roman", serif`;
        ctx.fillText(title, centerX, centerY - plaqueH * 0.1);

        ctx.globalAlpha = 0.85;
        ctx.fillStyle = CONFIG.palette.mutedIvory;
        ctx.font = `400 ${subtitleSize}px Georgia, "Times New Roman", serif`;
        ctx.fillText(subtitle, centerX, centerY + plaqueH * 0.22);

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

        const targetClockXRatio =
            state.currentScreen === "menu" && state.width >= 860 ? 0.31 : 0.5;
        state.clockCenterXRatio +=
            (targetClockXRatio - state.clockCenterXRatio) * Math.min(1, dt * 7);

        const activeConfig = CONFIG.levels[state.activeLevel] || CONFIG.levels[1];
        const pendulumRate =
            state.currentScreen === "level"
                ? (activeConfig.bpm / 60) * Math.PI
                : 2.05;

        state.pendulumPhase += pendulumRate * dt;
        state.clockGearRotation += 0.16 * dt;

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

        drawAntiqueClockBackground(ctx, width, height, elapsedTime);
        drawAtticBeams(ctx, width, height);
        drawDustMotes(ctx, state.dustMotes, elapsedTime);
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
    /* Menu Navigation & Button Actions                                           */
    /* -------------------------------------------------------------------------- */

    function showScreen(screenName) {
        if (!state.ui.screens[screenName]) {
            return;
        }

        state.currentScreen = screenName;

        for (const [name, section] of Object.entries(state.ui.screens)) {
            const isTarget = name === screenName;
            section.classList.toggle("is-active", isTarget);
            section.setAttribute("aria-hidden", isTarget ? "false" : "true");
        }

        if (state.ui.levelFeedback) {
            state.ui.levelFeedback.textContent = "";
        }
    }

    function updateSoundUI() {
        const isOn = state.soundEnabled;

        if (state.ui.btnSound) {
            state.ui.btnSound.setAttribute("aria-pressed", String(isOn));
        }

        if (state.ui.soundStatus) {
            state.ui.soundStatus.textContent = isOn ? "ON" : "OFF";
            state.ui.soundStatus.classList.toggle("is-on", isOn);
            state.ui.soundStatus.classList.toggle("is-off", !isOn);
        }

        if (state.ui.btnHudSound) {
            state.ui.btnHudSound.textContent = isOn ? "Sound: ON" : "Sound: OFF";
            state.ui.btnHudSound.setAttribute("aria-pressed", String(isOn));
        }
    }

    function toggleSound() {
        state.soundEnabled = !state.soundEnabled;
        updateSoundUI();

        if (state.soundEnabled) {
            playCuckooChime();
        }
    }

    function openLevel(levelNumber) {
        const levelConfig = CONFIG.levels[levelNumber];
        if (!levelConfig || !levelConfig.unlocked) {
            if (state.ui.levelFeedback) {
                state.ui.levelFeedback.textContent =
                    "Complete Level 1 to unlock higher clockmaker chapters.";
            }
            playTone(220, 0.08, "sawtooth", 0.03);
            return;
        }

        state.activeLevel = levelConfig.id;
        state.pendulumPhase = 0;

        if (state.ui.hudLevelTitle) {
            state.ui.hudLevelTitle.textContent = `LEVEL ${levelConfig.id} — ${levelConfig.title}`;
        }
        if (state.ui.hudLevelBpm) {
            state.ui.hudLevelBpm.textContent = `${levelConfig.bpm} BPM`;
        }

        playCuckooChime();
        showScreen("level");
    }

    function handleKeyDown(event) {
        if (event.key === "Escape" && state.currentScreen !== "menu") {
            playMenuClickSound();
            showScreen("menu");
            return;
        }

        if (event.key === "m" || event.key === "M") {
            toggleSound();
        }
    }

    function bindUI() {
        state.ui.screens = {
            menu: document.getElementById("screen-menu"),
            levels: document.getElementById("screen-levels"),
            instructions: document.getElementById("screen-instructions"),
            level: document.getElementById("screen-level")
        };

        state.ui.btnStart = document.getElementById("btn-start");
        state.ui.btnLevels = document.getElementById("btn-levels");
        state.ui.btnInstructions = document.getElementById("btn-instructions");
        state.ui.btnSound = document.getElementById("btn-sound");
        state.ui.soundStatus = document.getElementById("sound-status");
        state.ui.btnLevelsBack = document.getElementById("btn-levels-back");
        state.ui.btnInstructionsBack = document.getElementById("btn-instructions-back");
        state.ui.btnLevelBack = document.getElementById("btn-level-back");
        state.ui.btnHudSound = document.getElementById("btn-hud-sound");
        state.ui.hudLevelTitle = document.getElementById("hud-level-title");
        state.ui.hudLevelBpm = document.getElementById("hud-level-bpm");
        state.ui.levelFeedback = document.getElementById("level-feedback");
        state.ui.levelCards = Array.from(document.querySelectorAll(".level-card"));

        if (state.ui.btnStart) {
            state.ui.btnStart.addEventListener("click", () => {
                openLevel(1);
            });
        }

        if (state.ui.btnLevels) {
            state.ui.btnLevels.addEventListener("click", () => {
                playMenuClickSound();
                showScreen("levels");
            });
        }

        if (state.ui.btnInstructions) {
            state.ui.btnInstructions.addEventListener("click", () => {
                playMenuClickSound();
                showScreen("instructions");
            });
        }

        if (state.ui.btnSound) {
            state.ui.btnSound.addEventListener("click", toggleSound);
        }

        if (state.ui.btnHudSound) {
            state.ui.btnHudSound.addEventListener("click", toggleSound);
        }

        if (state.ui.btnLevelsBack) {
            state.ui.btnLevelsBack.addEventListener("click", () => {
                playMenuClickSound();
                showScreen("menu");
            });
        }

        if (state.ui.btnInstructionsBack) {
            state.ui.btnInstructionsBack.addEventListener("click", () => {
                playMenuClickSound();
                showScreen("menu");
            });
        }

        if (state.ui.btnLevelBack) {
            state.ui.btnLevelBack.addEventListener("click", () => {
                playMenuClickSound();
                showScreen("menu");
            });
        }

        for (const card of state.ui.levelCards) {
            card.addEventListener("click", () => {
                const levelNumber = Number(card.dataset.level);
                openLevel(levelNumber);
            });
        }

        updateSoundUI();
        showScreen("menu");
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
        state.clockCenterXRatio = state.width >= 860 ? 0.31 : 0.5;
        bindUI();

        window.addEventListener("resize", resizeCanvas);
        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        startLoop();
    }

    window.addEventListener("DOMContentLoaded", init);
