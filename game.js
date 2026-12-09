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
    progressStorageKey: "cuckoo_metronome_progress_v1",
    audioStorageKey: "cuckoo_metronome_audio_v1",
    metronome: {
        defaultNodeIndex: 1,
        minRatio: 0.36,
        maxRatio: 0.74,
        weightNodes: [
            {
                id: 0,
                key: "upper",
                label: "Upper",
                shortLabel: "UPPER WEIGHT",
                tag: "1",
                ratio: 0.36,
                bpm: 108
            },
            {
                id: 1,
                key: "lower",
                label: "Lower",
                shortLabel: "LOWER WEIGHT",
                tag: "2",
                ratio: 0.74,
                bpm: 72
            }
        ],
        level2DefaultNodeIndex: 0,
        mechanismOrder: ["mechA", "mechB", "mechC"],
        mechanismDefs: {
            mechA: {
                id: "mechA",
                shortCode: "A",
                label: "Mech A · Bridge",
                accent: "#e5be73",
                accentGlow: "rgba(229, 190, 115, 0.5)",
                defaultNodeIndex: 0,
                nodes: [
                    {
                        id: 0,
                        key: "upper",
                        label: "Upper",
                        shortLabel: "A · UPPER (FAST)",
                        tag: "1",
                        ratio: 0.3,
                        bpm: 116
                    },
                    {
                        id: 1,
                        key: "middle",
                        label: "Middle",
                        shortLabel: "A · MID (STEADY)",
                        tag: "2",
                        ratio: 0.54,
                        bpm: 88
                    },
                    {
                        id: 2,
                        key: "lower",
                        label: "Lower",
                        shortLabel: "A · LOWER (SLOW)",
                        tag: "3",
                        ratio: 0.78,
                        bpm: 64
                    }
                ]
            },
            mechB: {
                id: "mechB",
                shortCode: "B",
                label: "Mech B · Lift",
                accent: "#7fd1c9",
                accentGlow: "rgba(127, 209, 201, 0.5)",
                defaultNodeIndex: 0,
                nodes: [
                    {
                        id: 0,
                        key: "upper",
                        label: "Upper",
                        shortLabel: "B · UPPER (FAST)",
                        tag: "1",
                        ratio: 0.3,
                        bpm: 126
                    },
                    {
                        id: 1,
                        key: "middle",
                        label: "Middle",
                        shortLabel: "B · MID (STEADY)",
                        tag: "2",
                        ratio: 0.54,
                        bpm: 86
                    },
                    {
                        id: 2,
                        key: "lower",
                        label: "Lower",
                        shortLabel: "B · LOWER (SLOW)",
                        tag: "3",
                        ratio: 0.78,
                        bpm: 58
                    }
                ]
            },
            mechC: {
                id: "mechC",
                shortCode: "C",
                label: "Mech C · Exit",
                accent: "#e59b73",
                accentGlow: "rgba(229, 155, 115, 0.5)",
                defaultNodeIndex: 0,
                nodes: [
                    {
                        id: 0,
                        key: "upper",
                        label: "Upper",
                        shortLabel: "C · UPPER (FAST)",
                        tag: "1",
                        ratio: 0.32,
                        bpm: 108
                    },
                    {
                        id: 1,
                        key: "middle",
                        label: "Middle",
                        shortLabel: "C · MID (STEADY)",
                        tag: "2",
                        ratio: 0.55,
                        bpm: 80
                    },
                    {
                        id: 2,
                        key: "lower",
                        label: "Lower",
                        shortLabel: "C · LOWER (SLOW)",
                        tag: "3",
                        ratio: 0.78,
                        bpm: 54
                    }
                ]
            }
        },
        level2WeightNodes: [
            {
                id: 0,
                key: "upper",
                label: "Upper",
                shortLabel: "UPPER (FAST)",
                tag: "1",
                ratio: 0.3,
                bpm: 124
            },
            {
                id: 1,
                key: "middle",
                label: "Middle",
                shortLabel: "MIDDLE (MID)",
                tag: "2",
                ratio: 0.54,
                bpm: 90
            },
            {
                id: 2,
                key: "lower",
                label: "Lower",
                shortLabel: "LOWER (SLOW)",
                tag: "3",
                ratio: 0.8,
                bpm: 60
            }
        ]
    },
    frictionProfiles: {
        high: {
            key: "high",
            label: "HIGH FRICTION",
            cls: "is-high",
            groundAccel: 2100,
            groundDecel: 2600,
            airAccel: 1350,
            airDecel: 650,
            maxSpeed: 260
        },
        zero: {
            key: "zero",
            label: "ZERO FRICTION",
            cls: "is-zero",
            groundAccel: 920,
            groundDecel: 42,
            airAccel: 920,
            airDecel: 30,
            maxSpeed: 290
        }
    },
    levels: {
        1: {
            id: 1,
            title: "THE CLOCKMAKER'S ATTIC",
            objective: "Cross the attic & reach the Exit Door",
            frictionMode: "high",
            hasMixedFrictionSections: true,
            pendulumCount: 1,
            cuckooObstaclesActive: false,
            showTutorialHints: true,
            bpm: 72,
            unlocked: true
        },
        2: {
            id: 2,
            title: "THE UNSYNCHRONIZED CLOCKWORK",
            objective: "Navigate all rooms & reach the Exit Door",
            frictionMode: "zero",
            hasMixedFrictionSections: true,
            pendulumCount: 3,
            cuckooObstaclesActive: true,
            showTutorialHints: false,
            bpm: 90,
            unlocked: false
        },
        3: {
            id: 3,
            title: "THE GRANDMASTER'S TIME VAULT",
            objective: "Tune all mechanisms, synchronize Mech B & C & reach Exit",
            frictionMode: "zero",
            hasMixedFrictionSections: true,
            worldWidth: 2240,
            pendulumCount: 4,
            cuckooObstaclesActive: true,
            showTutorialHints: false,
            bpm: 96,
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

const WORLD = {
    width: 1280,
    height: 720,
    gravity: 1380
};

const LEVEL_ATTIC_LAYOUT = {
    playerSpawn: { x: 96, y: 596 },
    solids: [
        { id: "ceiling", type: "wall", x: 0, y: 0, w: 1280, h: 68 },
        { id: "leftWall", type: "wall", x: 0, y: 0, w: 36, h: 720 },
        { id: "rightWall", type: "wall", x: 1244, y: 0, w: 36, h: 720 },
        { id: "mainFloor", type: "floor", x: 0, y: 652, w: 1280, h: 68 },
        { id: "platLeftLow", type: "platform", x: 112, y: 536, w: 210, h: 24 },
        { id: "platMidLow", type: "platform", x: 422, y: 468, w: 230, h: 24 },
        { id: "platRightLow", type: "platform", x: 742, y: 520, w: 210, h: 24 },
        { id: "platLeftHigh", type: "platform", x: 224, y: 344, w: 210, h: 24 },
        { id: "platCenterHigh", type: "platform", x: 564, y: 292, w: 230, h: 24 },
        { id: "platRightMid", type: "platform", x: 848, y: 412, w: 164, h: 22 },
        { id: "platExitLedge", type: "platform", x: 964, y: 330, w: 280, h: 26 }
    ],
    clocks: [
        { id: "grandfather", style: "grandfather", x: 344, y: 452, w: 68, h: 200 },
        { id: "cuckooWall", style: "cuckoo", x: 146, y: 158, r: 44 },
        { id: "regulatorWall", style: "regulator", x: 856, y: 156, r: 42 }
    ],
    pendulums: [
        {
            id: "pendulumMain",
            mechanismId: "mechA",
            isMetronome: true,
            pivotX: 522,
            pivotY: 68,
            length: 224,
            bobRadius: 21,
            maxAngle: 0.36,
            phaseOffset: 0
        },
        {
            id: "pendulumRight",
            mechanismId: "mechA",
            isMetronome: false,
            pivotX: 936,
            pivotY: 68,
            length: 184,
            bobRadius: 19,
            maxAngle: 0.34,
            phaseOffset: Math.PI
        }
    ],
    level1Solids: [
        { id: "ceiling", type: "wall", x: 0, y: 0, w: 1280, h: 68 },
        { id: "leftWall", type: "wall", x: 0, y: 0, w: 36, h: 720 },
        { id: "rightWall", type: "wall", x: 1244, y: 0, w: 36, h: 720 },
        { id: "mainFloorLeft", type: "floor", frictionMode: "high", x: 0, y: 652, w: 640, h: 68 },
        { id: "mainFloorRight", type: "floor", frictionMode: "zero", x: 640, y: 652, w: 640, h: 68 },
        { id: "platLeftLow", type: "platform", frictionMode: "high", x: 118, y: 544, w: 190, h: 24 },
        {
            id: "platMoveHoriz",
            type: "platform",
            frictionMode: "high",
            isMoving: true,
            baseX: 420,
            baseY: 486,
            ampX: 84,
            ampY: 0,
            phaseOffset: 0,
            x: 420,
            y: 486,
            w: 168,
            h: 22,
            dx: 0,
            dy: 0
        },
        { id: "platMidRight", type: "platform", frictionMode: "zero", x: 632, y: 544, w: 140, h: 24 },
        {
            id: "platMoveVert",
            type: "platform",
            frictionMode: "zero",
            isMoving: true,
            baseX: 804,
            baseY: 438,
            ampX: 0,
            ampY: 56,
            phaseOffset: Math.PI * 0.5,
            x: 804,
            y: 438,
            w: 146,
            h: 22,
            dx: 0,
            dy: 0
        },
        { id: "platExitLedge", type: "platform", frictionMode: "zero", x: 964, y: 330, w: 280, h: 26 }
    ],
    level2Pendulums: [
        {
            id: "l2PendulumMain",
            mechanismId: "mechA",
            isMetronome: true,
            pivotX: 460,
            pivotY: 68,
            length: 218,
            bobRadius: 21,
            maxAngle: 0.36,
            phaseOffset: 0,
            speedScale: 1.0
        },
        {
            id: "l2PendulumMidRight",
            mechanismId: "mechB",
            isMetronome: true,
            pivotX: 750,
            pivotY: 68,
            length: 212,
            bobRadius: 20,
            maxAngle: 0.32,
            phaseOffset: Math.PI * 0.65,
            speedScale: 1.0
        },
        {
            id: "l2PendulumUpperRight",
            mechanismId: "mechC",
            isMetronome: true,
            pivotX: 966,
            pivotY: 68,
            length: 168,
            bobRadius: 18,
            maxAngle: 0.3,
            phaseOffset: Math.PI * 1.35,
            speedScale: 1.0
        }
    ],
    level2Solids: [
        { id: "ceiling", type: "wall", x: 0, y: 0, w: 1280, h: 68 },
        { id: "leftWall", type: "wall", x: 0, y: 0, w: 36, h: 720 },
        { id: "rightWall", type: "wall", x: 1244, y: 0, w: 36, h: 720 },
        // Room 1 (Left High-Friction), Room 2 (Center Zero-Friction), Room 3 (Right High-Friction)
        { id: "l2FloorLeft", type: "floor", frictionMode: "high", x: 0, y: 652, w: 460, h: 68 },
        { id: "l2FloorMid", type: "floor", frictionMode: "zero", x: 460, y: 652, w: 440, h: 68 },
        { id: "l2FloorRight", type: "floor", frictionMode: "high", x: 900, y: 652, w: 380, h: 68 },
        // Connected platform sections across all three rooms
        { id: "l2Step1", type: "platform", frictionMode: "high", x: 112, y: 544, w: 170, h: 24 },
        {
            id: "l2MoveBridge1",
            type: "platform",
            frictionMode: "high",
            mechanismId: "mechA",
            isMoving: true,
            baseX: 356,
            baseY: 486,
            ampX: 68,
            ampY: 0,
            phaseOffset: 0,
            x: 356,
            y: 486,
            w: 144,
            h: 22,
            dx: 0,
            dy: 0
        },
        { id: "l2CenterHub", type: "platform", frictionMode: "zero", x: 560, y: 442, w: 196, h: 24 },
        {
            id: "l2MoveVertMid",
            type: "platform",
            frictionMode: "zero",
            mechanismId: "mechB",
            isMoving: true,
            baseX: 770,
            baseY: 392,
            ampX: 0,
            ampY: 58,
            phaseOffset: Math.PI * 0.4,
            x: 770,
            y: 392,
            w: 122,
            h: 22,
            dx: 0,
            dy: 0
        },
        { id: "l2HighBridge", type: "platform", frictionMode: "high", x: 904, y: 404, w: 112, h: 24 },
        { id: "l2Recovery1", type: "platform", frictionMode: "high", x: 944, y: 544, w: 156, h: 24 },
        { id: "l2Recovery2", type: "platform", frictionMode: "high", x: 1094, y: 444, w: 140, h: 24 },
        { id: "l2ExitLedge", type: "platform", frictionMode: "zero", x: 1012, y: 330, w: 232, h: 26 }
    ],
    level2CuckooObstacles: [
        {
            id: "l2CuckooCenter",
            anchorX: 642,
            anchorY: 236,
            housingW: 44,
            housingH: 34,
            weightW: 30,
            weightH: 48,
            raisedY: 298,
            loweredY: 392,
            floorY: 442,
            period: 4.1,
            phaseOffset: 0.4
        },
        {
            id: "l2CuckooExit",
            anchorX: 1090,
            anchorY: 68,
            housingW: 48,
            housingH: 40,
            weightW: 32,
            weightH: 50,
            raisedY: 148,
            loweredY: 278,
            floorY: 330,
            period: 4.9,
            phaseOffset: 2.1
        }
    ],
    gears: [
        { x: 170, y: 432, outerRadius: 54, innerRadius: 18, teeth: 14, rotation: 0.2, speed: 0.45 },
        { x: 256, y: 454, outerRadius: 38, innerRadius: 12, teeth: 10, rotation: 0.7, speed: -0.63 },
        { x: 684, y: 418, outerRadius: 64, innerRadius: 22, teeth: 16, rotation: 0.1, speed: -0.32 },
        { x: 774, y: 382, outerRadius: 36, innerRadius: 12, teeth: 10, rotation: 0.4, speed: 0.52 },
        { x: 756, y: 158, outerRadius: 40, innerRadius: 13, teeth: 12, rotation: 0.3, speed: 0.38 }
    ],
    cuckooObstacles: [
        {
            id: "cuckooLeft",
            anchorX: 256,
            anchorY: 368,
            housingW: 44,
            housingH: 34,
            weightW: 30,
            weightH: 48,
            raisedY: 412,
            loweredY: 486,
            floorY: 536,
            period: 4.4,
            phaseOffset: 0
        },
        {
            id: "cuckooRight",
            anchorX: 1082,
            anchorY: 68,
            housingW: 48,
            housingH: 40,
            weightW: 32,
            weightH: 50,
            raisedY: 148,
            loweredY: 278,
            floorY: 330,
            period: 5.2,
            phaseOffset: 1.9
        }
    ],
    ropes: [
        { id: "ropeHoist", x: 84, topY: 68, bottomY: 512, endStyle: "weight", swayPhase: 0.4 },
        { id: "ropeRigging", x: 394, topY: 68, bottomY: 450, endStyle: "knot", swayPhase: 1.7 },
        { id: "ropeBellPull", x: 1026, topY: 68, bottomY: 312, endStyle: "tassel", swayPhase: 2.6 }
    ],
    exitDoor: {
        x: 1134,
        y: 202,
        w: 84,
        h: 128
    },
    level3ExitDoor: {
        x: 2076,
        y: 202,
        w: 84,
        h: 128
    },
    level3Checkpoints: [
        { id: "l3Cp1", label: "WEST VAULT CHECKPOINT", x: 896, y: 414, respawnX: 874, respawnY: 358 },
        { id: "l3Cp2", label: "EAST RELAY CHECKPOINT", x: 1632, y: 444, respawnX: 1612, respawnY: 388 }
    ],
    level3Clocks: [
        { id: "l3GrandfatherWest", style: "grandfather", x: 236, y: 452, w: 72, h: 200 },
        { id: "l3RegulatorCenter", style: "regulator", x: 1120, y: 158, r: 66 },
        { id: "l3CuckooVaultClock", style: "cuckoo", x: 1418, y: 166, r: 48 },
        { id: "l3RegulatorEast", style: "regulator", x: 1848, y: 156, r: 58, isGrandmasterClock: true }
    ],
    level3Gears: [
        { x: 196, y: 310, outerRadius: 96, innerRadius: 34, teeth: 20, rotation: 0.2, speed: 0.32 },
        { x: 368, y: 422, outerRadius: 56, innerRadius: 18, teeth: 12, rotation: 0.5, speed: -0.55 },
        { x: 742, y: 274, outerRadius: 110, innerRadius: 38, teeth: 22, rotation: 0.1, speed: -0.26 },
        { x: 964, y: 454, outerRadius: 68, innerRadius: 22, teeth: 14, rotation: 0.8, speed: 0.48 },
        { x: 1326, y: 268, outerRadius: 98, innerRadius: 34, teeth: 20, rotation: 0.3, speed: 0.3 },
        { x: 1708, y: 256, outerRadius: 114, innerRadius: 40, teeth: 24, rotation: 0.4, speed: -0.24 },
        { x: 2056, y: 468, outerRadius: 72, innerRadius: 24, teeth: 16, rotation: 0.6, speed: 0.42 }
    ],
    level3Ropes: [
        { id: "l3Rope1", x: 78, topY: 68, bottomY: 500, endStyle: "weight", swayPhase: 0.3 },
        { id: "l3Rope2", x: 644, topY: 68, bottomY: 368, endStyle: "knot", swayPhase: 1.4 },
        { id: "l3Rope3", x: 1492, topY: 68, bottomY: 420, endStyle: "weight", swayPhase: 2.1 },
        { id: "l3Rope4", x: 1894, topY: 68, bottomY: 300, endStyle: "tassel", swayPhase: 0.9 }
    ],
    level3Pendulums: [
        {
            id: "l3PendulumWest",
            mechanismId: "mechA",
            isMetronome: true,
            pivotX: 430,
            pivotY: 68,
            length: 222,
            bobRadius: 22,
            maxAngle: 0.36,
            phaseOffset: 0.2,
            speedScale: 1.0
        },
        {
            id: "l3PendulumCenter",
            mechanismId: "mechB",
            isMetronome: true,
            pivotX: 980,
            pivotY: 68,
            length: 214,
            bobRadius: 21,
            maxAngle: 0.34,
            phaseOffset: Math.PI * 0.85,
            speedScale: 1.0
        },
        {
            id: "l3PendulumEast",
            mechanismId: "mechC",
            isMetronome: true,
            pivotX: 1580,
            pivotY: 68,
            length: 216,
            bobRadius: 22,
            maxAngle: 0.35,
            phaseOffset: Math.PI * 1.45,
            speedScale: 1.0
        },
        {
            id: "l3PendulumVaultCompanion",
            mechanismId: "mechC",
            isMetronome: false,
            pivotX: 1916,
            pivotY: 68,
            length: 174,
            bobRadius: 20,
            maxAngle: 0.3,
            phaseOffset: Math.PI * 0.65,
            speedScale: 1.0
        }
    ],
    level3Solids: [
        { id: "ceiling", type: "wall", x: 0, y: 0, w: 2240, h: 68 },
        { id: "leftWall", type: "wall", x: 0, y: 0, w: 36, h: 720 },
        { id: "rightWall", type: "wall", x: 2204, y: 0, w: 36, h: 720 },
        // Three connected vault wings: West Tower (High), Central Span (Zero), East Time Vault (High)
        { id: "l3FloorLeft", type: "floor", frictionMode: "high", x: 0, y: 652, w: 740, h: 68 },
        { id: "l3FloorMid", type: "floor", frictionMode: "zero", x: 740, y: 652, w: 760, h: 68 },
        { id: "l3FloorRight", type: "floor", frictionMode: "high", x: 1500, y: 652, w: 740, h: 68 },
        // West Climb -> Mech A Bridge -> Mech B Lift -> Checkpoint 1 Pier
        { id: "l3WestStep", type: "platform", frictionMode: "high", x: 112, y: 546, w: 170, h: 24 },
        {
            id: "l3MoveWestBridge",
            type: "platform",
            frictionMode: "zero",
            mechanismId: "mechA",
            isMoving: true,
            baseX: 356,
            baseY: 492,
            ampX: 60,
            ampY: 0,
            phaseOffset: 0,
            x: 356,
            y: 492,
            w: 132,
            h: 22,
            dx: 0,
            dy: 0
        },
        {
            id: "l3MoveWestLift",
            type: "platform",
            frictionMode: "zero",
            mechanismId: "mechB",
            isMoving: true,
            baseX: 576,
            baseY: 438,
            ampX: 0,
            ampY: 54,
            phaseOffset: Math.PI * 0.5,
            x: 576,
            y: 438,
            w: 124,
            h: 22,
            dx: 0,
            dy: 0
        },
        { id: "l3CenterPier", type: "platform", frictionMode: "high", x: 736, y: 414, w: 220, h: 24 },
        // Central Span & Recovery -> Interconnected Mech B Lower Shuttle
        { id: "l3RecMid1", type: "platform", frictionMode: "zero", x: 960, y: 524, w: 140, h: 24 },
        { id: "l3CentralUpper", type: "platform", frictionMode: "zero", x: 1030, y: 396, w: 200, h: 24 },
        {
            id: "l3MoveVaultLower",
            type: "platform",
            frictionMode: "zero",
            mechanismId: "mechB",
            isMoving: true,
            baseX: 1326,
            baseY: 446,
            ampX: 54,
            ampY: 0,
            phaseOffset: 0,
            x: 1326,
            y: 446,
            w: 132,
            h: 22,
            dx: 0,
            dy: 0
        },
        // East Time Vault: Checkpoint 2 Relay -> Mech C Lift -> Vault Exit Ledge
        { id: "l3EastRelay", type: "platform", frictionMode: "high", x: 1544, y: 444, w: 164, h: 24 },
        {
            id: "l3MoveVaultUpper",
            type: "platform",
            frictionMode: "high",
            mechanismId: "mechC",
            isMoving: true,
            baseX: 1736,
            baseY: 382,
            ampX: 0,
            ampY: 54,
            phaseOffset: 0,
            x: 1736,
            y: 382,
            w: 130,
            h: 22,
            dx: 0,
            dy: 0
        },
        { id: "l3RecEast1", type: "platform", frictionMode: "high", x: 1740, y: 546, w: 150, h: 24 },
        { id: "l3RecEast2", type: "platform", frictionMode: "zero", x: 1920, y: 442, w: 140, h: 24 },
        { id: "l3VaultExit", type: "platform", frictionMode: "zero", x: 1900, y: 330, w: 304, h: 26 }
    ],
    level3CuckooObstacles: [
        {
            id: "l3CuckooWest",
            anchorX: 804,
            anchorY: 204,
            housingW: 44,
            housingH: 34,
            weightW: 30,
            weightH: 48,
            raisedY: 280,
            loweredY: 364,
            floorY: 414,
            period: 3.9,
            phaseOffset: 0.3
        },
        {
            id: "l3CuckooMid",
            anchorX: 1130,
            anchorY: 168,
            housingW: 46,
            housingH: 36,
            weightW: 32,
            weightH: 48,
            raisedY: 262,
            loweredY: 346,
            floorY: 396,
            period: 4.5,
            phaseOffset: 1.7
        },
        {
            id: "l3CuckooVault",
            anchorX: 1990,
            anchorY: 68,
            housingW: 48,
            housingH: 40,
            weightW: 32,
            weightH: 50,
            raisedY: 148,
            loweredY: 278,
            floorY: 330,
            period: 5.1,
            phaseOffset: 2.8
        }
    ]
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
    frictionMode: "high",
    isPaused: false,
    objectivesPanelVisible: true,
    levelOutcome: null,
    statusBannerTimer: 0,
    lastFrictionKey: "",
    frictionPulseTimer: 0,
    seenFrictionModes: { high: false, zero: false },
    soundEnabled: true,
    masterVolume: 0.75,
    audioCtx: null,
    audioMasterGain: null,
    audioAmbienceGain: null,
    audioAmbienceOsc: null,
    audioAmbienceFilter: null,
    audioAmbienceTickTimer: 0,
    audioUnlocked: false,
    audioNoiseBuffer: null,
    platformGlideSoundTimer: 0,
    platformPrevVelSign: {},
    pendulumPhase: 0,
    activeMechanismId: "mechA",
    mechanisms: {},
    cuckooClockTime: 0,
    cuckooBlockCooldown: 0,
    cuckooLastPhases: {},
    clockGearRotation: 0,
    clockCenterXRatio: 0.5,
    cameraX: 0,
    screenTransitionAlpha: 0,
    metronome: {
        activeNodeIndex: 1,
        weightRatio: 0.74,
        currentBpm: 72,
        isDragging: false,
        draggingMechId: null,
        hoveredMechId: null,
        hoveredNodeIndex: -1,
        hoveredWeight: false,
        interactionFlash: 0,
        tempoPulseTimer: 0,
        snapEffects: [],
        lastDisplayedBpm: -1
    },
    keys: {
        left: false,
        right: false,
        jumpHeld: false,
        jumpQueued: false
    },
    levelGears: [],
    levelSolids: [],
    landingPuffs: [],
    victoryParticles: [],
    victoryRings: [],
    checkpoints: [],
    activeCheckpoint: null,
    progress: {
        unlockedLevels: { 1: true, 2: false, 3: false },
        completedLevels: { 1: false, 2: false, 3: false }
    },
    level1Objectives: {
        learnedPendulum: false,
        movedBothNodes: false,
        syncedPlatforms: false,
        crossedFriction: false,
        reachedExit: false,
        visitedNodes: { 0: false, 1: true },
        visitedFriction: { high: false, zero: false },
        exitWarnCooldown: 0,
        lastSignature: ""
    },
    level3Objectives: {
        activatePendulum: false,
        adjustWeights: false,
        syncFirstPlatform: false,
        enterHighFriction: false,
        navigateZeroFriction: false,
        avoidCuckoos: false,
        operateMultipleMechs: false,
        syncFinalPlatforms: false,
        reachGrandmasterClock: false,
        openFinalExit: false,
        lastSignature: ""
    },
    player: {
        x: LEVEL_ATTIC_LAYOUT.playerSpawn.x,
        y: LEVEL_ATTIC_LAYOUT.playerSpawn.y,
        w: 32,
        h: 56,
        vx: 0,
        vy: 0,
        maxSpeed: 260,
        groundAccel: 1950,
        groundDecel: 2250,
        airAccel: 1350,
        airDecel: 650,
        jumpVelocity: 630,
        maxFallSpeed: 940,
        facing: 1,
        onGround: true,
        standingPlatformId: null,
        surfaceFriction: "high",
        animState: "idle",
        walkCycle: 0,
        stepDustTimer: 0,
        landTimer: 0,
        squashX: 1,
        squashY: 1
    },
    ui: {
        screens: {},
        btnStart: null,
        btnLevels: null,
        btnInstructions: null,
        btnSound: null,
        soundStatus: null,
        sliderMasterVolume: null,
        menuVolumeValue: null,
        btnLevelsBack: null,
        btnInstructionsBack: null,
        btnLevelBack: null,
        btnHudSound: null,
        sliderHudVolume: null,
        hudVolumeValue: null,
        btnPause: null,
        btnRestart: null,
        btnMechSelect: null,
        btnWeightNode: null,
        btnResume: null,
        btnNextLevel: null,
        btnPlayAgain: null,
        btnOverlayRestart: null,
        btnOverlayMenu: null,
        hudLevelNumber: null,
        hudLevelTitle: null,
        hudObjective: null,
        hudTempoDot: null,
        hudLevelBpm: null,
        hudWeightLabel: null,
        hudFriction: null,
        hudObjectivesPanel: null,
        hudObjectivesTitle: null,
        hudObjectivesProgress: null,
        btnHideObjectives: null,
        btnShowObjectives: null,
        objectivesListLevel1: null,
        objectivesListLevel3: null,
        obj3Items: [],
        objPendulum: null,
        objNodes: null,
        objPlatforms: null,
        objFriction: null,
        objExit: null,
        hudStatusBanner: null,
        hudOverlayModal: null,
        hudModalEyebrow: null,
        hudModalTitle: null,
        hudModalMessage: null,
        levelFeedback: null,
        levelCards: [],
        levelActionButtons: [],
        touchLeft: null,
        touchRight: null,
        touchJump: null,
        touchMech: null,
        touchWeight: null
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

function moveToward(current, target, maxDelta) {
    if (Math.abs(target - current) <= maxDelta) {
        return target;
    }
    return current + Math.sign(target - current) * maxDelta;
}

/* -------------------------------------------------------------------------- */
/* Audio System (Web Audio API Clockwork Sound & Ambience Engine)             */
/* -------------------------------------------------------------------------- */

function getEffectiveMasterGain() {
    if (!state.soundEnabled || document.hidden) {
        return 0;
    }
    return clamp(state.masterVolume, 0, 1);
}

function loadAudioSettings() {
    try {
        const raw = window.localStorage.getItem(CONFIG.audioStorageKey);
        if (!raw) {
            return;
        }
        const parsed = JSON.parse(raw);
        if (typeof parsed.soundEnabled === "boolean") {
            state.soundEnabled = parsed.soundEnabled;
        }
        if (Number.isFinite(parsed.masterVolume)) {
            state.masterVolume = clamp(parsed.masterVolume, 0, 1);
        }
    } catch (_err) {
        // Ignore storage read errors in restricted environments
    }
}

function saveAudioSettings() {
    try {
        window.localStorage.setItem(
            CONFIG.audioStorageKey,
            JSON.stringify({
                soundEnabled: state.soundEnabled,
                masterVolume: state.masterVolume
            })
        );
    } catch (_err) {
        // Ignore storage write errors
    }
}

function applyMasterGain() {
    if (!state.audioCtx || !state.audioMasterGain) {
        return;
    }
    try {
        const target = getEffectiveMasterGain();
        state.audioMasterGain.gain.setTargetAtTime(
            target,
            state.audioCtx.currentTime,
            0.02
        );
    } catch (_err) {
        // Ignore automation scheduling errors
    }
}

function setupAudioGraph(audioCtx) {
    if (!audioCtx || state.audioMasterGain) {
        return;
    }

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(getEffectiveMasterGain(), audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
    state.audioMasterGain = masterGain;

    // Reusable 0.25s filtered white-noise buffer for mechanical ticks & clicks
    const bufferSize = Math.max(1, Math.floor(audioCtx.sampleRate * 0.25));
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
        data[i] = Math.random() * 2 - 1;
    }
    state.audioNoiseBuffer = noiseBuffer;

    // Subtle warm attic clockwork ambience drone routed through low-pass filter
    const ambOsc = audioCtx.createOscillator();
    const ambFilter = audioCtx.createBiquadFilter();
    const ambGain = audioCtx.createGain();

    ambOsc.type = "triangle";
    ambOsc.frequency.setValueAtTime(58, audioCtx.currentTime);
    ambFilter.type = "lowpass";
    ambFilter.frequency.setValueAtTime(175, audioCtx.currentTime);
    ambGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);

    ambOsc.connect(ambFilter);
    ambFilter.connect(ambGain);
    ambGain.connect(masterGain);
    ambOsc.start();

    state.audioAmbienceOsc = ambOsc;
    state.audioAmbienceFilter = ambFilter;
    state.audioAmbienceGain = ambGain;
}

function unlockAudioFromGesture() {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            return null;
        }

        if (!state.audioCtx) {
            state.audioCtx = new AudioContextClass();
            setupAudioGraph(state.audioCtx);
        }

        if (state.audioCtx.state === "suspended") {
            state.audioCtx
                .resume()
                .then(() => {
                    state.audioUnlocked = true;
                    applyMasterGain();
                })
                .catch(() => { });
        } else {
            state.audioUnlocked = true;
            applyMasterGain();
        }

        return state.audioCtx;
    } catch (_err) {
        return null;
    }
}

function ensureAudioContext(allowCreate = false) {
    if (!state.soundEnabled || state.masterVolume <= 0) {
        return null;
    }

    if (!state.audioCtx && !allowCreate && !state.audioUnlocked) {
        return null;
    }

    try {
        if (!state.audioCtx && allowCreate) {
            return unlockAudioFromGesture();
        }

        if (!state.audioCtx) {
            return null;
        }

        setupAudioGraph(state.audioCtx);

        if (state.audioCtx.state === "suspended") {
            if (allowCreate || state.audioUnlocked) {
                state.audioCtx.resume().catch(() => { });
            }
            return null;
        }

        return state.audioCtx;
    } catch (_err) {
        return null;
    }
}

function playTone(
    freq,
    duration,
    type = "triangle",
    gainPeak = 0.08,
    delay = 0,
    endFreq = null
) {
    if (!state.soundEnabled || state.masterVolume <= 0) {
        return;
    }

    const audioCtx = ensureAudioContext();
    if (!audioCtx || !state.audioMasterGain) {
        return;
    }

    try {
        const safeDuration = Math.max(0.02, duration);
        const safeDelay = Math.max(0, delay);
        const startTime = audioCtx.currentTime + safeDelay;
        const attackEnd = startTime + Math.min(0.01, safeDuration * 0.35);
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freq), startTime);
        if (endFreq !== null && endFreq > 0) {
            osc.frequency.exponentialRampToValueAtTime(
                Math.max(20, endFreq),
                startTime + safeDuration
            );
        }

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), attackEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDuration);

        osc.connect(gain);
        gain.connect(state.audioMasterGain);

        osc.start(startTime);
        osc.stop(startTime + safeDuration + 0.025);
    } catch (_err) {
        // Ignore audio errors on restricted environments
    }
}

function playNoiseBurst(
    duration = 0.03,
    filterFreq = 1600,
    gainPeak = 0.035,
    filterType = "bandpass",
    delay = 0
) {
    if (!state.soundEnabled || state.masterVolume <= 0) {
        return;
    }

    const audioCtx = ensureAudioContext();
    if (!audioCtx || !state.audioMasterGain || !state.audioNoiseBuffer) {
        return;
    }

    try {
        const safeDuration = Math.max(0.015, duration);
        const safeDelay = Math.max(0, delay);
        const startTime = audioCtx.currentTime + safeDelay;
        const attackEnd = startTime + Math.min(0.004, safeDuration * 0.35);
        const src = audioCtx.createBufferSource();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();

        src.buffer = state.audioNoiseBuffer;
        filter.type = filterType;
        filter.frequency.setValueAtTime(Math.max(40, filterFreq), startTime);
        filter.Q.setValueAtTime(2.2, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), attackEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDuration);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(state.audioMasterGain);

        src.start(startTime);
        src.stop(startTime + safeDuration + 0.015);
    } catch (_err) {
        // Ignore restricted audio playback errors
    }
}

function playPendulumTickSound(isTick, mechIndex = 0) {
    const pitchShift = 1 + mechIndex * 0.08;
    const baseFreq = (isTick ? 880 : 660) * pitchShift;
    playNoiseBurst(0.022, isTick ? 2100 : 1550, isTick ? 0.034 : 0.026, "bandpass");
    playTone(baseFreq, 0.032, "triangle", isTick ? 0.036 : 0.028, 0, baseFreq * 0.72);
}

function playMenuClickSound() {
    unlockAudioFromGesture();
    playNoiseBurst(0.02, 2300, 0.03, "bandpass");
    playTone(700, 0.055, "triangle", 0.055, 0, 440);
}

function playCuckooChime() {
    unlockAudioFromGesture();
    playTone(784, 0.16, "sine", 0.065, 0);
    playTone(1568, 0.12, "sine", 0.022, 0);
    playTone(659.25, 0.22, "sine", 0.068, 0.12);
    playTone(1318.5, 0.15, "sine", 0.02, 0.12);
}

function playCuckooWarningChime() {
    playTone(988, 0.065, "sine", 0.028, 0);
    playTone(784, 0.095, "sine", 0.028, 0.075);
}

function playNodeSnapSound(nodeIndex) {
    const freq = nodeIndex === 0 ? 740 : nodeIndex === 1 ? 610 : 490;
    playNoiseBurst(0.02, 1900, 0.025, "bandpass");
    playTone(freq, 0.075, "triangle", 0.055, 0, freq * 0.92);
}

function playPlatformTurnSound(isRiding) {
    const peak = isRiding ? 0.038 : 0.016;
    playNoiseBurst(0.026, 950, peak * 0.75, "bandpass");
    playTone(isRiding ? 195 : 165, 0.06, "triangle", peak, 0, 128);
}

function playPlatformGlidePulse() {
    playNoiseBurst(0.035, 680, 0.018, "bandpass");
    playTone(142, 0.045, "sine", 0.016, 0, 132);
}

function playLevelCompletionSound(levelNumber = 1) {
    const root = levelNumber === 2 ? 587.33 : 523.25;
    const notes = [root, root * 1.25, root * 1.5, root * 2];
    notes.forEach((freq, idx) => {
        const delay = idx * 0.1;
        playTone(freq, idx === notes.length - 1 ? 0.42 : 0.16, "sine", 0.075, delay);
        playTone(freq * 2, 0.18, "triangle", 0.022, delay);
    });
}

function updateClockworkAmbience(dt) {
    const canPlayAmbience =
        state.audioUnlocked &&
        state.soundEnabled &&
        state.masterVolume > 0 &&
        !document.hidden &&
        state.audioCtx &&
        state.audioCtx.state === "running";

    if (state.audioCtx && state.audioAmbienceGain) {
        const targetAmb = canPlayAmbience
            ? state.currentScreen === "level"
                ? 0.022
                : 0.014
            : 0.0001;
        state.audioAmbienceGain.gain.setTargetAtTime(
            targetAmb,
            state.audioCtx.currentTime,
            0.08
        );
    }

    if (!canPlayAmbience || state.isPaused) {
        return;
    }

    state.audioAmbienceTickTimer += dt;
    if (state.audioAmbienceTickTimer >= 0.78) {
        state.audioAmbienceTickTimer -= 0.78;
        const alt = Math.floor(state.elapsedTime / 0.78) % 2 === 0;
        playNoiseBurst(0.014, alt ? 2500 : 1950, 0.011, "bandpass");
        playTone(alt ? 1320 : 1040, 0.018, "sine", 0.008);
    }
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

    // Subtle spoke ring & rotating cross spokes
    ctx.beginPath();
    ctx.arc(0, 0, rootRadius * 0.68, 0, Math.PI * 2);
    ctx.stroke();

    const spokeCount = teeth >= 14 ? 4 : 3;
    for (let s = 0; s < spokeCount; s += 1) {
        const sa = (s / spokeCount) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * innerRadius, Math.sin(sa) * innerRadius);
        ctx.lineTo(Math.cos(sa) * rootRadius * 0.68, Math.sin(sa) * rootRadius * 0.68);
        ctx.stroke();
    }

    ctx.fillStyle = CONFIG.palette.gearStroke;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.2, innerRadius * 0.25), 0, Math.PI * 2);
    ctx.fill();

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
/* Clockmaker Attic Environment (Single-Screen World Coordinates)             */
/* -------------------------------------------------------------------------- */

function getWorldTransform(canvasWidth, canvasHeight) {
    const scale = Math.min(canvasWidth / WORLD.width, canvasHeight / WORLD.height);
    const offsetX = (canvasWidth - WORLD.width * scale) * 0.5;
    const offsetY = (canvasHeight - WORLD.height * scale) * 0.5;
    return { scale, offsetX, offsetY };
}

function clearInputKeys() {
    state.keys.left = false;
    state.keys.right = false;
    state.keys.jumpHeld = false;
    state.keys.jumpQueued = false;
    for (const touchBtn of [state.ui.touchLeft, state.ui.touchRight, state.ui.touchJump]) {
        if (touchBtn) {
            touchBtn.classList.remove("is-pressed");
        }
    }
}

function isMultiMechanismLevel(levelId = state.activeLevel) {
    return levelId === 2 || levelId === 3;
}

function getActiveWorldWidth() {
    const cfg = getActiveLevelConfig();
    return cfg.worldWidth || WORLD.width;
}

function getActiveExitDoor() {
    return getActiveLevelConfig().id === 3
        ? LEVEL_ATTIC_LAYOUT.level3ExitDoor
        : LEVEL_ATTIC_LAYOUT.exitDoor;
}

function getActiveClocks() {
    return getActiveLevelConfig().id === 3
        ? LEVEL_ATTIC_LAYOUT.level3Clocks
        : LEVEL_ATTIC_LAYOUT.clocks;
}

function getActiveRopes() {
    return getActiveLevelConfig().id === 3
        ? LEVEL_ATTIC_LAYOUT.level3Ropes
        : LEVEL_ATTIC_LAYOUT.ropes;
}

function areLevel3PlatformsSynchronized() {
    if (state.activeLevel !== 3) {
        return false;
    }
    const mechB = getMechanismState("mechB");
    const mechC = getMechanismState("mechC");
    return (
        mechB.repositioned &&
        mechC.repositioned &&
        mechB.activeNodeIndex === mechC.activeNodeIndex
    );
}

function isLevelExitUnlocked() {
    if (state.activeLevel === 1) {
        return areLevel1PreExitObjectivesComplete();
    }
    if (state.activeLevel === 2) {
        return getRepositionedMechanismCount() >= 2;
    }
    if (state.activeLevel === 3) {
        return getRepositionedMechanismCount() >= 3 && areLevel3PlatformsSynchronized();
    }
    return true;
}

function getMechanismDef(mechId = state.activeMechanismId) {
    if (!isMultiMechanismLevel()) {
        return {
            id: "mechA",
            shortCode: "A",
            label: "Master Metronome",
            accent: "#e5be73",
            accentGlow: "rgba(229, 190, 115, 0.48)",
            defaultNodeIndex: CONFIG.metronome.defaultNodeIndex,
            nodes: CONFIG.metronome.weightNodes
        };
    }
    return CONFIG.metronome.mechanismDefs[mechId] || CONFIG.metronome.mechanismDefs.mechA;
}

function getMechanismState(mechId = state.activeMechanismId) {
    const resolvedId = isMultiMechanismLevel() ? mechId || "mechA" : "mechA";
    if (state.mechanisms && state.mechanisms[resolvedId]) {
        return state.mechanisms[resolvedId];
    }
    const def = getMechanismDef(resolvedId);
    const defaultNode = def.nodes[def.defaultNodeIndex] || def.nodes[0];
    return {
        id: resolvedId,
        phase: state.pendulumPhase || 0,
        activeNodeIndex: defaultNode.id,
        weightRatio: defaultNode.ratio,
        currentBpm: defaultNode.bpm,
        repositioned: false,
        interactionFlash: 0
    };
}

function syncActiveMetronomeMirrors() {
    const mech = getMechanismState(state.activeMechanismId);
    state.metronome.activeNodeIndex = mech.activeNodeIndex;
    state.metronome.weightRatio = mech.weightRatio;
    state.metronome.currentBpm = mech.currentBpm;
}

function getRepositionedMechanismCount() {
    if (!isMultiMechanismLevel()) {
        return 0;
    }
    let count = 0;
    for (const mechId of CONFIG.metronome.mechanismOrder) {
        if (state.mechanisms[mechId] && state.mechanisms[mechId].repositioned) {
            count += 1;
        }
    }
    return count;
}

function getActiveWeightNodes(mechId = state.activeMechanismId) {
    return getMechanismDef(mechId).nodes;
}

function getDefaultWeightNodeIndex(mechId = state.activeMechanismId) {
    return getMechanismDef(mechId).defaultNodeIndex;
}

function getActiveWeightBounds(mechId = state.activeMechanismId) {
    const nodes = getActiveWeightNodes(mechId);
    return {
        minRatio: nodes[0].ratio,
        maxRatio: nodes[nodes.length - 1].ratio
    };
}

function clampWeightRatio(ratio, mechId = state.activeMechanismId) {
    const { minRatio, maxRatio } = getActiveWeightBounds(mechId);
    const nodes = getActiveWeightNodes(mechId);
    if (!Number.isFinite(ratio)) {
        return nodes[getDefaultWeightNodeIndex(mechId)].ratio;
    }
    return clamp(ratio, minRatio, maxRatio);
}

function getMetronomePendulum(mechId = state.activeMechanismId) {
    const pendulums = getActivePendulums();
    if (isMultiMechanismLevel()) {
        return (
            pendulums.find((p) => p.mechanismId === mechId && p.isMetronome) ||
            pendulums.find((p) => p.mechanismId === mechId) ||
            pendulums.find((p) => p.isMetronome) ||
            pendulums[0]
        );
    }
    return pendulums.find((p) => p.isMetronome) || pendulums[0];
}

function getPendulumPhase(pendulum) {
    if (isMultiMechanismLevel() && pendulum && pendulum.mechanismId) {
        const mech = getMechanismState(pendulum.mechanismId);
        return Number.isFinite(mech.phase) ? mech.phase : 0;
    }
    return Number.isFinite(state.pendulumPhase) ? state.pendulumPhase : 0;
}

function getPendulumAngle(pendulum) {
    const basePhase = getPendulumPhase(pendulum);
    const speedScale = pendulum.speedScale || 1;
    return Math.sin(basePhase * speedScale + pendulum.phaseOffset) * pendulum.maxAngle;
}

function getWeightNodeWorldPos(pendulum, ratio) {
    const mechId = pendulum.mechanismId || state.activeMechanismId;
    const safeRatio = clampWeightRatio(ratio, mechId);
    const angle = getPendulumAngle(pendulum);
    const dist = pendulum.length * safeRatio;
    return {
        x: pendulum.pivotX + Math.sin(angle) * dist,
        y: pendulum.pivotY + Math.cos(angle) * dist,
        angle
    };
}

function nearestWeightNode(ratio, mechId = state.activeMechanismId) {
    const nodes = getActiveWeightNodes(mechId);
    let bestNode = nodes[0];
    let bestDist = Infinity;
    for (const node of nodes) {
        const d = Math.abs(ratio - node.ratio);
        if (d < bestDist) {
            bestDist = d;
            bestNode = node;
        }
    }
    return bestNode.id;
}

function projectPointerToRodRatio(worldX, worldY, mechId = state.activeMechanismId) {
    const pendulum = getMetronomePendulum(mechId);
    const angle = getPendulumAngle(pendulum);
    const dirX = Math.sin(angle);
    const dirY = Math.cos(angle);
    const dx = worldX - pendulum.pivotX;
    const dy = worldY - pendulum.pivotY;
    const projectedDist = dx * dirX + dy * dirY;
    return clampWeightRatio(projectedDist / pendulum.length, mechId);
}

function isPointOnMetronomeWeight(worldX, worldY, mechId = state.activeMechanismId) {
    const pendulum = getMetronomePendulum(mechId);
    const mech = getMechanismState(mechId);
    const weightPos = getWeightNodeWorldPos(pendulum, mech.weightRatio);
    return Math.hypot(worldX - weightPos.x, worldY - weightPos.y) <= 26;
}

function spawnSnapFeedback(pendulum, node, mechDef = getMechanismDef(pendulum.mechanismId)) {
    const pos = getWeightNodeWorldPos(pendulum, node.ratio);
    state.metronome.snapEffects.push({
        x: pos.x,
        y: pos.y,
        text: `${mechDef.shortCode}: ${node.bpm} BPM`,
        color: mechDef.accent,
        life: 0,
        maxLife: 0.65
    });
    const mech = getMechanismState(mechDef.id);
    mech.interactionFlash = 1;
    state.metronome.interactionFlash = 1;
    state.metronome.tempoPulseTimer = 0.35;
}

function updateSnapEffects(dt) {
    if (state.metronome.interactionFlash > 0) {
        state.metronome.interactionFlash = Math.max(
            0,
            state.metronome.interactionFlash - dt * 2.4
        );
    }
    for (const mech of Object.values(state.mechanisms)) {
        if (mech.interactionFlash > 0) {
            mech.interactionFlash = Math.max(0, mech.interactionFlash - dt * 2.4);
        }
    }
    if (state.metronome.tempoPulseTimer > 0) {
        state.metronome.tempoPulseTimer = Math.max(
            0,
            state.metronome.tempoPulseTimer - dt
        );
        if (state.metronome.tempoPulseTimer === 0 && state.ui.hudLevelBpm) {
            state.ui.hudLevelBpm.classList.remove("is-tempo-changed");
        }
    }
    if (state.frictionPulseTimer > 0) {
        state.frictionPulseTimer = Math.max(0, state.frictionPulseTimer - dt);
        if (state.frictionPulseTimer === 0 && state.ui.hudFriction) {
            state.ui.hudFriction.classList.remove("is-friction-changed");
        }
    }

    for (let i = state.metronome.snapEffects.length - 1; i >= 0; i -= 1) {
        const fx = state.metronome.snapEffects[i];
        fx.life += dt;
        if (fx.life >= fx.maxLife) {
            state.metronome.snapEffects.splice(i, 1);
        }
    }
}

function computeBpmFromWeightRatio(ratio, mechId = state.activeMechanismId) {
    const safeRatio = clampWeightRatio(ratio, mechId);
    const nodes = getActiveWeightNodes(mechId);
    const fastNode = nodes[0];
    const slowNode = nodes[nodes.length - 1];
    const t = clamp(
        (safeRatio - fastNode.ratio) / (slowNode.ratio - fastNode.ratio),
        0,
        1
    );
    return fastNode.bpm + (slowNode.bpm - fastNode.bpm) * t;
}

function updateWeightNodeUI() {
    const mechDef = getMechanismDef(state.activeMechanismId);
    const mech = getMechanismState(state.activeMechanismId);
    const nodes = mechDef.nodes;
    const node = nodes[mech.activeNodeIndex] || nodes[mechDef.defaultNodeIndex];

    if (state.ui.btnMechSelect) {
        state.ui.btnMechSelect.hidden = !isMultiMechanismLevel();
        state.ui.btnMechSelect.textContent = `Mech: ${mechDef.shortCode}`;
        state.ui.btnMechSelect.style.borderColor = mechDef.accent;
    }
    if (state.ui.touchMech) {
        state.ui.touchMech.hidden = !isMultiMechanismLevel();
        state.ui.touchMech.textContent = `Mech ${mechDef.shortCode}`;
        state.ui.touchMech.style.borderColor = mechDef.accent;
    }
    if (state.ui.touchWeight) {
        state.ui.touchWeight.textContent = `Node ${node.tag}`;
    }
    if (state.ui.btnWeightNode) {
        state.ui.btnWeightNode.textContent = `Weight: ${node.label}`;
    }
    if (state.ui.hudWeightLabel) {
        state.ui.hudWeightLabel.textContent = node.shortLabel;
    }
}

function selectMechanism(mechId, announce = true) {
    if (!isMultiMechanismLevel() || !CONFIG.metronome.mechanismDefs[mechId]) {
        return;
    }

    const changed = state.activeMechanismId !== mechId;
    state.activeMechanismId = mechId;
    syncActiveMetronomeMirrors();
    updateWeightNodeUI();

    const mechDef = getMechanismDef(mechId);
    const mech = getMechanismState(mechId);

    if (changed) {
        mech.interactionFlash = 1;
        state.metronome.tempoPulseTimer = 0.35;
        playTone(mechId === "mechA" ? 520 : mechId === "mechB" ? 640 : 760, 0.05, "triangle", 0.04);
        if (state.ui.hudLevelBpm) {
            state.ui.hudLevelBpm.classList.add("is-tempo-changed");
        }
        if (announce && state.currentScreen === "level" && state.levelOutcome === null) {
            showHudStatusBanner(
                `Selected ${mechDef.label} (${Math.round(mech.currentBpm)} BPM)`,
                "info",
                1.8
            );
        }
    }

    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }
}

function cycleMechanism() {
    if (!isMultiMechanismLevel()) {
        return;
    }
    const order = CONFIG.metronome.mechanismOrder;
    const idx = order.indexOf(state.activeMechanismId);
    const nextId = order[(idx + 1) % order.length];
    selectMechanism(nextId, true);
}

function selectWeightNode(nodeIndex, announce = true, mechId = state.activeMechanismId) {
    if (!Number.isInteger(nodeIndex)) {
        return;
    }
    const targetMechId = isMultiMechanismLevel() ? mechId || state.activeMechanismId : "mechA";
    const mechDef = getMechanismDef(targetMechId);
    const mech = getMechanismState(targetMechId);
    const node = mechDef.nodes[nodeIndex];
    if (!node) {
        return;
    }

    if (isMultiMechanismLevel() && state.activeMechanismId !== targetMechId) {
        state.activeMechanismId = targetMechId;
    }

    const prevSync = areLevel3PlatformsSynchronized();
    const changed = mech.activeNodeIndex !== node.id;
    mech.activeNodeIndex = node.id;
    if (node.id !== mechDef.defaultNodeIndex) {
        mech.repositioned = true;
    }
    if (!isMultiMechanismLevel()) {
        state.metronome.activeNodeIndex = node.id;
    }
    syncActiveMetronomeMirrors();
    updateWeightNodeUI();

    if (state.currentScreen === "level" && state.activeLevel === 1 && state.levelOutcome === null) {
        const obj = state.level1Objectives;
        obj.learnedPendulum = true;
        obj.visitedNodes[node.id] = true;
        if (obj.visitedNodes[0] && obj.visitedNodes[1]) {
            obj.movedBothNodes = true;
        }
        updateLevel1ObjectivesUI();
    } else if (
        state.currentScreen === "level" &&
        state.activeLevel === 3 &&
        state.levelOutcome === null
    ) {
        const obj3 = state.level3Objectives;
        if (targetMechId === "mechA") {
            obj3.activatePendulum = true;
        }
        if (getRepositionedMechanismCount() >= 1) {
            obj3.adjustWeights = true;
        }
        if (getRepositionedMechanismCount() >= 2) {
            obj3.operateMultipleMechs = true;
        }
        if (!prevSync && getRepositionedMechanismCount() >= 3 && areLevel3PlatformsSynchronized()) {
            obj3.syncFinalPlatforms = true;
            playCuckooChime();
            showHudStatusBanner(
                "Final platforms synchronized (Mech B = Mech C)! Vault exit unlocked upon reaching East Door.",
                "success",
                2.6
            );
        }
        updateLevel1ObjectivesUI();
    }

    const pendulum = getMetronomePendulum(targetMechId);
    spawnSnapFeedback(pendulum, node, mechDef);
    playNodeSnapSound(node.id);

    if (changed && state.ui.hudLevelBpm) {
        state.ui.hudLevelBpm.classList.add("is-tempo-changed");
    }

    if (announce && state.currentScreen === "level" && state.levelOutcome === null) {
        const prefix = isMultiMechanismLevel() ? `${mechDef.label}: ` : "Weight ";
        showHudStatusBanner(
            `${prefix}locked at ${node.label} Node (${node.bpm} BPM)`,
            "info",
            2.0
        );
    }

    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }
}

function toggleWeightNode() {
    const nodes = getActiveWeightNodes(state.activeMechanismId);
    const mech = getMechanismState(state.activeMechanismId);
    const nextIndex = (mech.activeNodeIndex + 1) % nodes.length;
    selectWeightNode(nextIndex, true, state.activeMechanismId);
}

function stepWeightNode(delta) {
    const nodes = getActiveWeightNodes(state.activeMechanismId);
    const mech = getMechanismState(state.activeMechanismId);
    const nextIndex = clamp(mech.activeNodeIndex + delta, 0, nodes.length - 1);
    selectWeightNode(nextIndex, true, state.activeMechanismId);
}

function screenToWorld(clientX, clientY) {
    if (!state.canvas) {
        return { x: 0, y: 0 };
    }
    const rect = state.canvas.getBoundingClientRect();
    const canvasX = clientX - rect.left;
    const canvasY = clientY - rect.top;
    const { scale, offsetX, offsetY } = getWorldTransform(state.width, state.height);
    if (!Number.isFinite(scale) || scale <= 0) {
        return { x: 0, y: 0 };
    }
    return {
        x: (canvasX - offsetX) / scale + state.cameraX,
        y: (canvasY - offsetY) / scale
    };
}

function findHoveredMechanismAndNode(worldX, worldY) {
    const hitRadius = 26;
    for (const p of getActivePendulums()) {
        if (!p.isMetronome) {
            continue;
        }
        const mechId = p.mechanismId || "mechA";
        const mech = getMechanismState(mechId);
        const nodes = getActiveWeightNodes(mechId);

        for (const node of nodes) {
            const pos = getWeightNodeWorldPos(p, node.ratio);
            if (Math.hypot(worldX - pos.x, worldY - pos.y) <= hitRadius) {
                return { mechId, nodeIndex: node.id, onWeight: false };
            }
        }

        const weightPos = getWeightNodeWorldPos(p, mech.weightRatio);
        if (Math.hypot(worldX - weightPos.x, worldY - weightPos.y) <= hitRadius) {
            return { mechId, nodeIndex: -1, onWeight: true };
        }
    }

    return { mechId: null, nodeIndex: -1, onWeight: false };
}

function findHoveredWeightNode(worldX, worldY) {
    return findHoveredMechanismAndNode(worldX, worldY).nodeIndex;
}

function applyRoomFrictionProfile(frictionMode) {
    const profile =
        CONFIG.frictionProfiles[frictionMode] || CONFIG.frictionProfiles.high;
    state.frictionMode = profile.key;
    state.lastFrictionKey = "";
    state.player.maxSpeed = profile.maxSpeed;
    state.player.groundAccel = profile.groundAccel;
    state.player.groundDecel = profile.groundDecel;
    state.player.airAccel = profile.airAccel;
    state.player.airDecel = profile.airDecel;
}

function getCuckooObstacleState(obs, timeSec) {
    const cycle = (((timeSec + obs.phaseOffset) % obs.period) + obs.period) % obs.period;
    const u = cycle / obs.period;

    // Predictable 4-phase asynchronous cycle:
    // 0.00..0.38: Raised (Safe passage)
    // 0.38..0.52: Warning (Cuckoo peeks out, warning rail pulses)
    // 0.52..0.60: Descending smoothly
    // 0.60..0.88: Lowered (Temporarily blocking passage)
    // 0.88..1.00: Retracting smoothly back up
    let progress = 0;
    let phase = "safe";
    if (u < 0.38) {
        progress = 0;
        phase = "safe";
    } else if (u < 0.52) {
        progress = 0;
        phase = "warning";
    } else if (u < 0.6) {
        const t = (u - 0.52) / 0.08;
        progress = t * t * (3 - 2 * t);
        phase = "descending";
    } else if (u < 0.88) {
        progress = 1;
        phase = "blocking";
    } else {
        const t = (u - 0.88) / 0.12;
        progress = 1 - t * t * (3 - 2 * t);
        phase = "retracting";
    }

    const weightY = obs.raisedY + (obs.loweredY - obs.raisedY) * progress;
    const weightX = obs.anchorX - obs.weightW * 0.5;
    return {
        phase,
        cycleProgress: u,
        progress,
        isBlocking: progress > 0.35,
        rect: {
            x: weightX,
            y: weightY,
            w: obs.weightW,
            h: obs.weightH
        }
    };
}

function getActiveLevelConfig() {
    return CONFIG.levels[state.activeLevel] || CONFIG.levels[1];
}

function getActiveSolids() {
    return state.levelSolids.length > 0 ? state.levelSolids : LEVEL_ATTIC_LAYOUT.solids;
}

function getActivePendulums() {
    const levelCfg = getActiveLevelConfig();
    if (levelCfg.id === 2) {
        return LEVEL_ATTIC_LAYOUT.level2Pendulums;
    }
    if (levelCfg.id === 3) {
        return LEVEL_ATTIC_LAYOUT.level3Pendulums;
    }
    const count = levelCfg.pendulumCount || 1;
    return LEVEL_ATTIC_LAYOUT.pendulums.slice(0, count);
}

function getActiveCuckooObstacles() {
    const levelId = getActiveLevelConfig().id;
    if (levelId === 2) {
        return LEVEL_ATTIC_LAYOUT.level2CuckooObstacles;
    }
    if (levelId === 3) {
        return LEVEL_ATTIC_LAYOUT.level3CuckooObstacles;
    }
    return LEVEL_ATTIC_LAYOUT.cuckooObstacles;
}

function resetLevelEntities() {
    const levelCfg = getActiveLevelConfig();
    const sourceSolids =
        levelCfg.id === 1
            ? LEVEL_ATTIC_LAYOUT.level1Solids
            : levelCfg.id === 2
                ? LEVEL_ATTIC_LAYOUT.level2Solids
                : levelCfg.id === 3
                    ? LEVEL_ATTIC_LAYOUT.level3Solids
                    : LEVEL_ATTIC_LAYOUT.solids;
    const sourceGears =
        levelCfg.id === 3 ? LEVEL_ATTIC_LAYOUT.level3Gears : LEVEL_ATTIC_LAYOUT.gears;

    state.levelSolids = sourceSolids.map((solid) => ({
        ...solid,
        frictionMode: solid.frictionMode || levelCfg.frictionMode || "high",
        dx: 0,
        dy: 0
    }));
    state.levelGears = sourceGears.map((gear) => ({ ...gear }));
    state.checkpoints =
        levelCfg.id === 3
            ? LEVEL_ATTIC_LAYOUT.level3Checkpoints.map((cp) => ({
                ...cp,
                activated: false
            }))
            : [];
    state.activeCheckpoint = null;
    state.cameraX = 0;
    state.landingPuffs = [];
    state.victoryParticles = [];
    state.victoryRings = [];
    state.platformGlideSoundTimer = 0;
    state.platformPrevVelSign = {};
    state.cuckooClockTime = 0;
    state.cuckooBlockCooldown = 0;
    state.cuckooLastPhases = {};
    state.frictionPulseTimer = 0;
    state.activeMechanismId = "mechA";
    state.mechanisms = {};

    const mechIds = isMultiMechanismLevel(levelCfg.id)
        ? CONFIG.metronome.mechanismOrder
        : ["mechA"];
    for (const mechId of mechIds) {
        const def = getMechanismDef(mechId);
        const defaultNode = def.nodes[def.defaultNodeIndex] || def.nodes[0];
        state.mechanisms[mechId] = {
            id: mechId,
            phase: 0,
            activeNodeIndex: defaultNode.id,
            weightRatio: clampWeightRatio(defaultNode.ratio, mechId),
            currentBpm: defaultNode.bpm,
            repositioned: false,
            interactionFlash: 0
        };
    }

    syncActiveMetronomeMirrors();
    state.metronome.isDragging = false;
    state.metronome.draggingMechId = null;
    state.metronome.hoveredMechId = null;
    state.metronome.hoveredNodeIndex = -1;
    state.metronome.hoveredWeight = false;
    state.metronome.interactionFlash = 0;
    state.metronome.tempoPulseTimer = 0;
    state.metronome.snapEffects = [];
    state.metronome.lastDisplayedBpm = -1;
    state.player.x = LEVEL_ATTIC_LAYOUT.playerSpawn.x;
    state.player.y = LEVEL_ATTIC_LAYOUT.playerSpawn.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facing = 1;
    state.player.onGround = true;
    const firstFloor = state.levelSolids.find((solid) => solid.type === "floor");
    state.player.standingPlatformId = firstFloor ? firstFloor.id : null;
    state.player.surfaceFriction =
        (firstFloor && firstFloor.frictionMode) || levelCfg.frictionMode || "high";
    state.seenFrictionModes = {
        high: state.player.surfaceFriction === "high",
        zero: state.player.surfaceFriction === "zero"
    };
    state.lastFrictionKey = "";
    state.level1Objectives.learnedPendulum = false;
    state.level1Objectives.movedBothNodes = false;
    state.level1Objectives.syncedPlatforms = false;
    state.level1Objectives.crossedFriction = false;
    state.level1Objectives.reachedExit = false;
    state.level1Objectives.visitedNodes = { 0: false, 1: true };
    state.level1Objectives.visitedFriction = { high: true, zero: false };
    state.level1Objectives.exitWarnCooldown = 0;
    state.level1Objectives.lastSignature = "";
    state.level3Objectives.activatePendulum = false;
    state.level3Objectives.adjustWeights = false;
    state.level3Objectives.syncFirstPlatform = false;
    state.level3Objectives.enterHighFriction = state.player.surfaceFriction === "high";
    state.level3Objectives.navigateZeroFriction = state.player.surfaceFriction === "zero";
    state.level3Objectives.avoidCuckoos = false;
    state.level3Objectives.operateMultipleMechs = false;
    state.level3Objectives.syncFinalPlatforms = false;
    state.level3Objectives.reachGrandmasterClock = false;
    state.level3Objectives.openFinalExit = false;
    state.level3Objectives.lastSignature = "";
    state.player.animState = "idle";
    state.player.walkCycle = 0;
    state.player.stepDustTimer = 0;
    state.player.landTimer = 0;
    state.player.squashX = 1;
    state.player.squashY = 1;
    if (state.ui.hudLevelBpm) {
        state.ui.hudLevelBpm.classList.remove("is-tempo-changed");
    }
    if (state.ui.hudFriction) {
        state.ui.hudFriction.classList.remove("is-friction-changed");
    }
    if (state.canvas) {
        state.canvas.classList.remove("is-pointer", "is-grabbing");
    }
    clearInputKeys();
    updateWeightNodeUI();
}

function aabbOverlaps(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

function circleOverlapsRect(cx, cy, radius, rect) {
    const closestX = clamp(cx, rect.x, rect.x + rect.w);
    const closestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
}

function drawRoundedRectPath(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function clampPlayerToRoomBounds() {
    const player = state.player;
    const worldW = getActiveWorldWidth();
    const minX = 36;
    const maxX = worldW - 36 - player.w;
    const minY = 68;

    if (player.x < minX) {
        player.x = minX;
        if (player.vx < 0) player.vx = 0;
    } else if (player.x > maxX) {
        player.x = maxX;
        if (player.vx > 0) player.vx = 0;
    }

    if (player.y < minY) {
        player.y = minY;
        if (player.vy < 0) player.vy = 0;
    }
}

function resolvePlayerCollisions(axis, ignoredSolidId = null) {
    const player = state.player;
    for (const solid of getActiveSolids()) {
        if (solid.id === ignoredSolidId || !aabbOverlaps(player, solid)) {
            continue;
        }

        if (axis === "x") {
            if (player.vx > 0) {
                player.x = solid.x - player.w;
            } else if (player.vx < 0) {
                player.x = solid.x + solid.w;
            } else {
                const overlapLeft = player.x + player.w - solid.x;
                const overlapRight = solid.x + solid.w - player.x;
                player.x = overlapLeft <= overlapRight ? solid.x - player.w : solid.x + solid.w;
            }
            player.vx = 0;
        } else if (axis === "y") {
            if (player.vy > 0) {
                player.y = solid.y - player.h;
                player.vy = 0;
                player.onGround = true;
                player.standingPlatformId = solid.id;
                player.surfaceFriction = solid.frictionMode || state.frictionMode;
            } else if (player.vy < 0) {
                player.y = solid.y + solid.h;
                player.vy = 0;
            } else {
                const overlapTop = player.y + player.h - solid.y;
                const overlapBottom = solid.y + solid.h - player.y;
                if (overlapTop <= overlapBottom) {
                    player.y = solid.y - player.h;
                    player.onGround = true;
                    player.standingPlatformId = solid.id;
                    player.surfaceFriction = solid.frictionMode || state.frictionMode;
                } else {
                    player.y = solid.y + solid.h;
                }
            }
        }
    }
    clampPlayerToRoomBounds();
}

function resolveCuckooObstacleCollisions(axis) {
    if (!getActiveLevelConfig().cuckooObstaclesActive) {
        return;
    }

    const player = state.player;

    for (const obs of getActiveCuckooObstacles()) {
        const obsState = getCuckooObstacleState(obs, state.cuckooClockTime);
        if (!obsState.isBlocking) {
            continue;
        }

        const box = obsState.rect;
        if (!aabbOverlaps(player, box)) {
            continue;
        }

        if (axis === "x") {
            if (player.vx > 0) {
                player.x = box.x - player.w;
            } else if (player.vx < 0) {
                player.x = box.x + box.w;
            } else {
                const playerCenter = player.x + player.w * 0.5;
                const boxCenter = box.x + box.w * 0.5;
                player.x = playerCenter < boxCenter ? box.x - player.w : box.x + box.w;
            }
            player.vx = 0;
            resolvePlayerCollisions("x");
        } else if (axis === "y") {
            if (player.vy < 0) {
                player.y = box.y + box.h;
                player.vy = 0;
                resolvePlayerCollisions("y");
            } else {
                // Push safely to nearest clear side so descending weight never traps the player
                const playerCenter = player.x + player.w * 0.5;
                const boxCenter = box.x + box.w * 0.5;
                player.x = playerCenter < boxCenter ? box.x - player.w : box.x + box.w;
                resolvePlayerCollisions("x");
            }
        }

        if (state.cuckooBlockCooldown <= 0) {
            state.cuckooBlockCooldown = 1.6;
            playTone(260, 0.05, "triangle", 0.04);
            showHudStatusBanner(
                "Passage blocked by cuckoo weight — wait for it to rise!",
                "info",
                1.6
            );
        }
    }
}

function detectGround(player) {
    const footProbe = {
        x: player.x + 2,
        y: player.y + player.h - 1,
        w: player.w - 4,
        h: 3
    };
    for (const solid of getActiveSolids()) {
        if (solid.type === "wall") {
            continue;
        }
        if (player.y + player.h <= solid.y + 6 && aabbOverlaps(footProbe, solid)) {
            player.standingPlatformId = solid.id;
            player.surfaceFriction = solid.frictionMode || state.frictionMode;
            return true;
        }
    }
    player.standingPlatformId = null;
    return false;
}

function updateMovingPlatforms(dt = 0) {
    let isRidingActive = false;
    const player = state.player;

    for (const solid of getActiveSolids()) {
        if (!solid.isMoving) {
            continue;
        }

        const prevX = solid.x;
        const prevY = solid.y;
        const drivePhase =
            isMultiMechanismLevel() && solid.mechanismId
                ? getMechanismState(solid.mechanismId).phase
                : state.pendulumPhase;
        const wave = Math.sin(drivePhase + (solid.phaseOffset || 0));
        const rawNextX = solid.baseX + wave * (solid.ampX || 0);
        const rawNextY = solid.baseY + wave * (solid.ampY || 0);
        const nextX = clamp(rawNextX, 36, getActiveWorldWidth() - 36 - solid.w);
        const nextY = clamp(rawNextY, 68, 652 - solid.h);
        solid.dx = nextX - prevX;
        solid.dy = nextY - prevY;
        solid.x = nextX;
        solid.y = nextY;

        const isRiding = player.onGround && player.standingPlatformId === solid.id;
        if (isRiding) {
            isRidingActive = true;
            player.x += solid.dx;
            player.y += solid.dy;
            resolvePlayerCollisions("x", solid.id);
            resolvePlayerCollisions("y", solid.id);
            resolveCuckooObstacleCollisions("x");
        } else if (aabbOverlaps(player, solid)) {
            // Sweeping moving platform contacted an air/adjacent player cleanly
            if (player.y + player.h - 6 <= prevY && player.vy >= 0) {
                player.y = solid.y - player.h;
                player.vy = 0;
                player.onGround = true;
                player.standingPlatformId = solid.id;
                player.surfaceFriction = solid.frictionMode || state.frictionMode;
            } else if (solid.dy > 0 && player.y >= prevY + solid.h - 6) {
                player.y = solid.y + solid.h;
                if (player.vy < 0) player.vy = 0;
            } else if (solid.dx > 0) {
                player.x = solid.x + solid.w;
                if (player.vx < 0) player.vx = 0;
            } else if (solid.dx < 0) {
                player.x = solid.x - player.w;
                if (player.vx > 0) player.vx = 0;
            } else {
                const overlapLeft = player.x + player.w - solid.x;
                const overlapRight = solid.x + solid.w - player.x;
                player.x = overlapLeft <= overlapRight ? solid.x - player.w : solid.x + solid.w;
            }
            resolvePlayerCollisions("x", solid.id);
            resolvePlayerCollisions("y", solid.id);
        }

        const motion = Math.abs(solid.dx) > Math.abs(solid.dy) ? solid.dx : solid.dy;
        const velSign = motion > 0.02 ? 1 : motion < -0.02 ? -1 : 0;
        const prevSign = state.platformPrevVelSign[solid.id];
        if (prevSign && velSign && prevSign !== velSign) {
            playPlatformTurnSound(isRiding);
        }
        if (velSign !== 0) {
            state.platformPrevVelSign[solid.id] = velSign;
        }
    }

    clampPlayerToRoomBounds();

    if (isRidingActive && dt > 0) {
        state.platformGlideSoundTimer += dt;
        if (state.platformGlideSoundTimer >= 0.24) {
            state.platformGlideSoundTimer = 0;
            playPlatformGlidePulse();
        }
    } else {
        state.platformGlideSoundTimer = 0;
    }
}

function spawnLandingPuffs(x, y, count = 6, rgb = "235, 206, 152") {
    for (let i = 0; i < count; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        state.landingPuffs.push({
            x: x + randomRange(-8, 8),
            y: y - 2,
            vx: side * randomRange(28, 76),
            vy: randomRange(-36, -12),
            radius: randomRange(2.5, 4.5),
            rgb,
            life: 0,
            maxLife: randomRange(0.24, 0.38)
        });
    }
}

function handleSurfaceFrictionTransition(prevSurface, nextSurface) {
    if (!nextSurface || prevSurface === nextSurface) {
        return;
    }

    const levelCfg = getActiveLevelConfig();
    if (!levelCfg.hasMixedFrictionSections) {
        return;
    }

    const player = state.player;
    const isZero = nextSurface === "zero";
    spawnLandingPuffs(
        player.x + player.w * 0.5,
        player.y + player.h,
        8,
        isZero ? "140, 214, 248" : "229, 178, 102"
    );
    state.frictionPulseTimer = 0.55;
    if (state.ui.hudFriction) {
        state.ui.hudFriction.classList.add("is-friction-changed");
    }
    playTone(isZero ? 520 : 210, 0.055, "sine", 0.032);

    if (!state.seenFrictionModes[nextSurface]) {
        state.seenFrictionModes[nextSurface] = true;
        showHudStatusBanner(
            isZero
                ? "Entered ZERO-FRICTION surface — momentum keeps gliding!"
                : "Entered HIGH-FRICTION surface — braking restored!",
            "info",
            2.1
        );
    }
}

function updateLandingPuffs(dt) {
    for (let i = state.landingPuffs.length - 1; i >= 0; i -= 1) {
        const puff = state.landingPuffs[i];
        puff.life += dt;
        if (puff.life >= puff.maxLife) {
            state.landingPuffs.splice(i, 1);
            continue;
        }
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.vx *= Math.pow(0.015, dt);
    }
}

function updatePlayer(dt) {
    const player = state.player;
    const wasOnGround = player.onGround;
    const prevSurfaceFriction = player.surfaceFriction;
    const moveDir = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0);

    // Horizontal acceleration and deceleration using active surface friction
    const activeProfile =
        CONFIG.frictionProfiles[
        player.onGround ? player.surfaceFriction || state.frictionMode : state.frictionMode
        ] || CONFIG.frictionProfiles.high;

    if (moveDir !== 0) {
        player.facing = moveDir;
        const accel = player.onGround ? activeProfile.groundAccel : activeProfile.airAccel;
        player.vx = moveToward(player.vx, moveDir * activeProfile.maxSpeed, accel * dt);
    } else {
        const decel = player.onGround ? activeProfile.groundDecel : activeProfile.airDecel;
        player.vx = moveToward(player.vx, 0, decel * dt);
    }

    // Single-jump only when grounded (prevents double jumping)
    if (state.keys.jumpQueued) {
        if (player.onGround && player.vy >= -0.001) {
            player.vy = -player.jumpVelocity;
            player.onGround = false;
            player.standingPlatformId = null;
            player.landTimer = 0;
            player.squashX = 0.86;
            player.squashY = 1.16;
            playTone(340, 0.08, "triangle", 0.045);
        }
        state.keys.jumpQueued = false;
    }

    // Gravity
    player.vy = Math.min(player.vy + WORLD.gravity * dt, player.maxFallSpeed);

    // Sub-stepped movement to prevent tunneling through thin platforms or walls
    const totalDx = player.vx * dt;
    const totalDy = player.vy * dt;
    const steps = Math.max(
        1,
        Math.ceil(Math.max(Math.abs(totalDx), Math.abs(totalDy)) / 10)
    );
    const stepDx = totalDx / steps;
    const stepDy = totalDy / steps;

    player.onGround = false;
    player.standingPlatformId = null;
    for (let step = 0; step < steps; step += 1) {
        player.x += stepDx;
        resolvePlayerCollisions("x");
        resolveCuckooObstacleCollisions("x");

        player.y += stepDy;
        resolvePlayerCollisions("y");
        resolveCuckooObstacleCollisions("y");
    }

    // Ensure a descending cuckoo weight cannot pin the player on idle frames
    if (steps === 1 && stepDx === 0 && stepDy === 0) {
        resolveCuckooObstacleCollisions("x");
    }

    clampPlayerToRoomBounds();

    if (!player.onGround && player.vy >= 0) {
        player.onGround = detectGround(player);
    }

    if (player.onGround && player.surfaceFriction !== prevSurfaceFriction) {
        handleSurfaceFrictionTransition(prevSurfaceFriction, player.surfaceFriction);
    }

    // Landing detection
    if (!wasOnGround && player.onGround) {
        player.landTimer = 0.16;
        player.squashX = 1.22;
        player.squashY = 0.82;
        spawnLandingPuffs(player.x + player.w * 0.5, player.y + player.h, 6);
        playTone(135, 0.06, "sine", 0.04);
    }

    if (player.landTimer > 0) {
        player.landTimer = Math.max(0, player.landTimer - dt);
    }

    // Animation state machine: idle, walk, jump, land
    if (!player.onGround) {
        player.animState = "jump";
    } else if (player.landTimer > 0) {
        player.animState = "land";
    } else if (Math.abs(player.vx) > 12) {
        player.animState = "walk";
    } else {
        player.animState = "idle";
    }

    if (player.animState === "walk") {
        const speedRatio = clamp(Math.abs(player.vx) / player.maxSpeed, 0.25, 1);
        player.walkCycle += dt * (7 + speedRatio * 7.5);
        player.stepDustTimer += dt * speedRatio;
        if (player.stepDustTimer >= 0.24) {
            player.stepDustTimer = 0;
            const puffRgb =
                player.surfaceFriction === "zero" ? "148, 218, 248" : "229, 198, 146";
            spawnLandingPuffs(
                player.x + player.w * 0.5 - player.facing * 8,
                player.y + player.h,
                2,
                puffRgb
            );
        }
    } else {
        player.walkCycle = 0;
        player.stepDustTimer = 0;
    }

    // Smooth squash-and-stretch recovery
    const recover = Math.min(1, dt * 13);
    player.squashX += (1 - player.squashX) * recover;
    player.squashY += (1 - player.squashY) * recover;

    updateLandingPuffs(dt);

    // Activate Chrono Checkpoints when the player reaches them safely
    if (state.checkpoints.length > 0 && player.onGround) {
        const playerCenterX = player.x + player.w * 0.5;
        const playerBottom = player.y + player.h;
        for (const cp of state.checkpoints) {
            if (
                !cp.activated &&
                Math.abs(playerCenterX - cp.x) <= 30 &&
                Math.abs(playerBottom - cp.y) <= 22
            ) {
                cp.activated = true;
                state.activeCheckpoint = cp;
                playCuckooChime();
                spawnLandingPuffs(cp.x, cp.y, 10, "245, 212, 134");
                showHudStatusBanner(
                    `${cp.label} activated — safe respawn locked!`,
                    "success",
                    2.2
                );
            }
        }
    }

    // Smooth camera follow for multi-screen levels (Level 3)
    const maxCameraX = Math.max(0, getActiveWorldWidth() - WORLD.width);
    const targetCameraX = clamp(player.x + player.w * 0.5 - WORLD.width * 0.45, 0, maxCameraX);
    state.cameraX += (targetCameraX - state.cameraX) * Math.min(1, dt * 6.5);
}

function drawAtticRoomBackground(ctx, elapsedTime) {
    const worldW = getActiveWorldWidth();
    const wallGrad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    wallGrad.addColorStop(0, "#15100c");
    wallGrad.addColorStop(0.55, "#1f1711");
    wallGrad.addColorStop(1, "#120d0a");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, worldW, WORLD.height);

    // Vertical timber wall boards
    ctx.lineWidth = 1;
    for (let x = 80; x < worldW; x += 80) {
        ctx.strokeStyle = "rgba(7, 5, 4, 0.52)";
        ctx.beginPath();
        ctx.moveTo(x, 68);
        ctx.lineTo(x, 652);
        ctx.stroke();

        ctx.strokeStyle = "rgba(229, 190, 115, 0.035)";
        ctx.beginPath();
        ctx.moveTo(x + 2, 68);
        ctx.lineTo(x + 2, 652);
        ctx.stroke();
    }

    // Angled attic roof beams in background
    ctx.save();
    ctx.strokeStyle = "rgba(182, 137, 66, 0.14)";
    ctx.fillStyle = "rgba(14, 10, 8, 0.72)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(36, 68);
    ctx.lineTo(420, 68);
    ctx.lineTo(36, 250);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(worldW - 36, 68);
    ctx.lineTo(worldW - 420, 68);
    ctx.lineTo(worldW - 36, 250);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Attic arched windows & moonlight shafts across single or multi-screen rooms
    const windowXs = worldW > WORLD.width ? [520, 1140, 1740] : [640];
    for (const winX of windowXs) {
        const winY = 172;
        const winR = 46;
        const glow = ctx.createRadialGradient(winX, winY, 10, winX, winY, 260);
        glow.addColorStop(0, "rgba(164, 194, 224, 0.16)");
        glow.addColorStop(0.5, "rgba(229, 190, 115, 0.06)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(winX - 260, winY - 120, 520, 420);

        ctx.fillStyle = "#16212c";
        ctx.strokeStyle = "rgba(229, 190, 115, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(winX, winY, winR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(18, 13, 9, 0.9)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(winX - winR, winY);
        ctx.lineTo(winX + winR, winY);
        ctx.moveTo(winX, winY - winR);
        ctx.lineTo(winX, winY + winR);
        ctx.stroke();
    }

    // Warm swaying hanging lantern light over attic & vault wings
    const lanternXs = worldW > WORLD.width ? [320, 1220, 1920] : [320];
    for (const baseLx of lanternXs) {
        const lanternX = baseLx + Math.sin(elapsedTime * 0.7) * 6;
        const lanternGrad = ctx.createRadialGradient(lanternX, 135, 8, lanternX, 135, 290);
        lanternGrad.addColorStop(0, "rgba(246, 192, 98, 0.2)");
        lanternGrad.addColorStop(0.45, "rgba(218, 138, 52, 0.08)");
        lanternGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = lanternGrad;
        ctx.fillRect(baseLx - 320, 68, 660, 460);
    }

    ctx.restore();
}

function drawLevelGears(ctx, gears) {
    for (const gear of gears) {
        ctx.save();
        drawGear(ctx, gear);
        ctx.fillStyle = CONFIG.palette.brassDark;
        ctx.strokeStyle = "rgba(229, 190, 115, 0.48)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(gear.x, gear.y, gear.innerRadius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

function drawLevelRopes(ctx, ropes, elapsedTime) {
    ctx.save();
    for (const rope of ropes) {
        const sway = Math.sin(elapsedTime * 1.4 + rope.swayPhase) * 6;
        const midY = (rope.topY + rope.bottomY) * 0.5;
        const endX = rope.x + sway;

        // Pulley bracket at ceiling
        ctx.fillStyle = "#3b2c1d";
        ctx.strokeStyle = "rgba(229, 190, 115, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rope.x, rope.topY + 10, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Braided rope body
        ctx.strokeStyle = "#8c6d45";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(rope.x, rope.topY + 12);
        ctx.quadraticCurveTo(rope.x + sway * 0.45, midY, endX, rope.bottomY);
        ctx.stroke();

        ctx.strokeStyle = "#caa36b";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(rope.x, rope.topY + 12);
        ctx.quadraticCurveTo(rope.x + sway * 0.45, midY, endX, rope.bottomY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Rope end ornament
        if (rope.endStyle === "weight") {
            ctx.fillStyle = CONFIG.palette.brassMid;
            ctx.strokeStyle = CONFIG.palette.brassLight;
            ctx.lineWidth = 1.2;
            drawRoundedRectPath(ctx, endX - 8, rope.bottomY, 16, 22, 4);
            ctx.fill();
            ctx.stroke();
        } else if (rope.endStyle === "tassel") {
            ctx.fillStyle = CONFIG.palette.brassLight;
            ctx.beginPath();
            ctx.arc(endX, rope.bottomY + 4, 6, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = "#a68254";
            ctx.beginPath();
            ctx.arc(endX, rope.bottomY + 2, 6, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

function drawSmallClockHands(ctx, cx, cy, radius, speedFactor = 1) {
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    const min = now.getMinutes() + sec / 60;
    const hour = (now.getHours() % 12) + min / 60;

    const hourA = (hour / 12) * Math.PI * 2 - Math.PI * 0.5;
    const minA = (min / 60) * Math.PI * 2 - Math.PI * 0.5;
    const secA = ((sec * speedFactor) / 60) * Math.PI * 2 - Math.PI * 0.5;

    ctx.strokeStyle = CONFIG.palette.brassLight;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourA) * radius * 0.5, cy + Math.sin(hourA) * radius * 0.5);
    ctx.stroke();

    ctx.strokeStyle = CONFIG.palette.ivory;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minA) * radius * 0.72, cy + Math.sin(minA) * radius * 0.72);
    ctx.stroke();

    ctx.strokeStyle = "#d97b54";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(secA) * radius * 0.78, cy + Math.sin(secA) * radius * 0.78);
    ctx.stroke();

    ctx.fillStyle = CONFIG.palette.brassLight;
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
}

function drawLevelAntiqueClocks(ctx, clocks, elapsedTime) {
    ctx.save();

    for (const clock of clocks) {
        if (clock.style === "grandfather") {
            const { x, y, w, h } = clock;
            const dialX = x + w * 0.5;
            const dialY = y + 40;
            const dialR = 23;

            // Tall mahogany cabinet
            ctx.fillStyle = "#2b1c12";
            ctx.strokeStyle = "rgba(229, 190, 115, 0.45)";
            ctx.lineWidth = 2;
            ctx.fillRect(x, y + 18, w, h - 18);
            ctx.strokeRect(x, y + 18, w, h - 18);

            // Crown arch
            ctx.beginPath();
            ctx.arc(dialX, y + 20, w * 0.5, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Clock dial
            ctx.fillStyle = "#efe3cb";
            ctx.strokeStyle = CONFIG.palette.brassMid;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "#2b1c12";
            ctx.lineWidth = 1.2;
            for (let i = 0; i < 12; i += 1) {
                const a = (i / 12) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(dialX + Math.cos(a) * (dialR - 5), dialY + Math.sin(a) * (dialR - 5));
                ctx.lineTo(dialX + Math.cos(a) * (dialR - 1), dialY + Math.sin(a) * (dialR - 1));
                ctx.stroke();
            }

            // Smooth continuously sweeping hands on ivory dial
            const now = new Date();
            const sec = now.getSeconds() + now.getMilliseconds() / 1000;
            const min = now.getMinutes() + sec / 60;
            const aSec = (sec / 60) * Math.PI * 2 - Math.PI * 0.5;
            const aMin = (min / 60) * Math.PI * 2 - Math.PI * 0.5;
            ctx.strokeStyle = "#1b140f";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(dialX, dialY);
            ctx.lineTo(dialX + Math.cos(aSec) * 16, dialY + Math.sin(aSec) * 16);
            ctx.moveTo(dialX, dialY);
            ctx.lineTo(dialX + Math.cos(aMin) * 11, dialY + Math.sin(aMin) * 11);
            ctx.stroke();

            // Subtle sweeping brass second center pin
            ctx.fillStyle = CONFIG.palette.brassMid;
            ctx.beginPath();
            ctx.arc(dialX, dialY, 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Glass pendulum chamber
            const winX = x + 13;
            const winY = y + 76;
            const winW = w - 26;
            const winH = h - 98;
            ctx.fillStyle = "#110c09";
            ctx.strokeStyle = "rgba(182, 137, 66, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.fillRect(winX, winY, winW, winH);
            ctx.strokeRect(winX, winY, winW, winH);

            // Inner miniature pendulum
            const bobX = dialX + Math.sin(state.pendulumPhase) * 11;
            ctx.strokeStyle = CONFIG.palette.brassMid;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(dialX, winY + 6);
            ctx.lineTo(bobX, winY + winH - 22);
            ctx.stroke();

            ctx.fillStyle = CONFIG.palette.brassLight;
            ctx.beginPath();
            ctx.arc(bobX, winY + winH - 18, 7, 0, Math.PI * 2);
            ctx.fill();
        } else if (clock.style === "cuckoo") {
            const { x, y, r } = clock;

            // Carved chalet housing
            ctx.fillStyle = "#2c1e14";
            ctx.strokeStyle = "rgba(229, 190, 115, 0.48)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y - r * 1.45);
            ctx.lineTo(x + r * 1.28, y - r * 0.72);
            ctx.lineTo(x + r * 1.12, y + r * 1.25);
            ctx.lineTo(x - r * 1.12, y + r * 1.25);
            ctx.lineTo(x - r * 1.28, y - r * 0.72);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Hanging swinging brass pine-cone weights
            const leftChainX = x - r * 0.55;
            const rightChainX = x + r * 0.55;
            const swayL = Math.sin(elapsedTime * 1.9) * 3.2;
            const swayR = Math.sin(elapsedTime * 1.9 + 1.1) * 3.2;
            const bobYOffset = Math.sin(elapsedTime * 1.15) * 4;
            ctx.strokeStyle = "rgba(182, 137, 66, 0.55)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(leftChainX, y + r * 1.25);
            ctx.lineTo(leftChainX + swayL, y + r * 2.1 + bobYOffset);
            ctx.moveTo(rightChainX, y + r * 1.25);
            ctx.lineTo(rightChainX + swayR, y + r * 1.9 - bobYOffset);
            ctx.stroke();

            ctx.fillStyle = CONFIG.palette.brassMid;
            ctx.beginPath();
            ctx.ellipse(leftChainX + swayL, y + r * 2.18 + bobYOffset, 5, 11, 0, 0, Math.PI * 2);
            ctx.ellipse(rightChainX + swayR, y + r * 1.98 - bobYOffset, 5, 11, 0, 0, Math.PI * 2);
            ctx.fill();

            // Dial
            ctx.fillStyle = "#16100c";
            ctx.strokeStyle = CONFIG.palette.brassLight;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x, y + 6, r * 0.72, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            drawSmallClockHands(ctx, x, y + 6, r * 0.68, 1);
        } else {
            const { x, y, r } = clock;
            ctx.fillStyle = "#17110d";
            ctx.strokeStyle = CONFIG.palette.brassMid;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "rgba(229, 190, 115, 0.25)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
            ctx.stroke();

            drawSmallClockHands(ctx, x, y, r * 0.78, 1);

            if (clock.isGrandmasterClock) {
                const plaqueW = 132;
                const plaqueH = 20;
                ctx.fillStyle = "rgba(18, 13, 9, 0.92)";
                ctx.strokeStyle = CONFIG.palette.brassLight;
                ctx.lineWidth = 1.4;
                drawRoundedRectPath(ctx, x - plaqueW * 0.5, y + r + 8, plaqueW, plaqueH, 4);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = CONFIG.palette.brassLight;
                ctx.font = '700 10px Georgia, "Times New Roman", serif';
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("GRANDMASTER CLOCK", x, y + r + 18.5);
            }
        }
    }

    ctx.restore();
}

function drawLevelPendulums(ctx, pendulums) {
    ctx.save();

    for (const p of pendulums) {
        const mechId = p.mechanismId || "mechA";
        const mechDef = getMechanismDef(mechId);
        const mech = getMechanismState(mechId);
        const isSelectedMech =
            isMultiMechanismLevel() && p.isMetronome && state.activeMechanismId === mechId;
        const accentColor = p.isMetronome ? mechDef.accent : CONFIG.palette.brassLight;

        const angle = getPendulumAngle(p);
        const basePhase = getPendulumPhase(p);
        const angularVel = Math.cos(basePhase * (p.speedScale || 1) + p.phaseOffset);
        const onBeatPulse = !state.isPaused && Math.abs(Math.sin(basePhase)) < 0.24;
        const bobX = p.pivotX + Math.sin(angle) * p.length;
        const bobY = p.pivotY + Math.cos(angle) * p.length;

        // Fixed pivot ceiling mounting plate & axle
        ctx.fillStyle = "#2b1d13";
        ctx.strokeStyle = isSelectedMech ? accentColor : "rgba(229, 190, 115, 0.55)";
        ctx.lineWidth = isSelectedMech ? 2 : 1.4;
        drawRoundedRectPath(ctx, p.pivotX - 18, p.pivotY - 8, 36, 16, 4);
        ctx.fill();
        ctx.stroke();

        // Mounting bolts on fixed pivot
        ctx.fillStyle = accentColor;
        for (const boltX of [p.pivotX - 12, p.pivotX + 12]) {
            ctx.beginPath();
            ctx.arc(boltX, p.pivotY, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Animated escapement pivot wheel that rotates subtly with pendulum swing
        ctx.save();
        ctx.translate(p.pivotX, p.pivotY + 6);
        ctx.rotate(angle * 3.2);
        ctx.fillStyle = "#4b361f";
        ctx.strokeStyle = onBeatPulse ? "#fff1c7" : accentColor;
        ctx.lineWidth = isSelectedMech || onBeatPulse ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 228, 168, 0.65)";
        ctx.lineWidth = 1.2;
        for (let rIdx = 0; rIdx < 4; rIdx += 1) {
            const ra = (rIdx / 4) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ra) * 4, Math.sin(ra) * 4);
            ctx.lineTo(Math.cos(ra) * 10, Math.sin(ra) * 10);
            ctx.stroke();
        }

        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Lightweight motion-blur arc trail when swinging past center
        if (Math.abs(angularVel) > 0.35) {
            const trailAngle = angle - angularVel * 0.045;
            const trailX = p.pivotX + Math.sin(trailAngle) * p.length;
            const trailY = p.pivotY + Math.cos(trailAngle) * p.length;
            ctx.fillStyle = p.isMetronome ? mechDef.accentGlow : "rgba(229, 190, 115, 0.14)";
            ctx.globalAlpha = 0.24 * Math.abs(angularVel);
            ctx.beginPath();
            ctx.arc(trailX, trailY, p.bobRadius * 0.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        // Multi-mechanism nameplate at pivot ("A · 116 BPM", active halo)
        if (isMultiMechanismLevel() && p.isMetronome) {
            const plateW = 86;
            const plateH = 18;
            const plateX = p.pivotX - plateW * 0.5;
            const plateY = p.pivotY - 29;
            ctx.fillStyle = isSelectedMech ? "rgba(26, 20, 14, 0.94)" : "rgba(16, 12, 9, 0.84)";
            ctx.strokeStyle = isSelectedMech ? accentColor : "rgba(229, 190, 115, 0.35)";
            ctx.lineWidth = isSelectedMech ? 1.8 : 1;
            drawRoundedRectPath(ctx, plateX, plateY, plateW, plateH, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = accentColor;
            ctx.font = '700 10px Georgia, "Times New Roman", serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(
                `${mechDef.shortCode} · ${Math.round(mech.currentBpm)} BPM`,
                p.pivotX,
                plateY + plateH * 0.54
            );
        }

        // Swing arc guide & graduated tempo ticks for metronome pendulums
        ctx.strokeStyle = isSelectedMech
            ? mechDef.accentGlow
            : p.isMetronome
                ? "rgba(229, 190, 115, 0.22)"
                : "rgba(229, 190, 115, 0.1)";
        ctx.lineWidth = isSelectedMech ? 1.4 : 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(
            p.pivotX,
            p.pivotY,
            p.length,
            Math.PI * 0.5 - p.maxAngle,
            Math.PI * 0.5 + p.maxAngle
        );
        ctx.stroke();
        ctx.setLineDash([]);

        if (p.isMetronome) {
            for (let i = -2; i <= 2; i += 1) {
                const tickA = (i / 2) * p.maxAngle;
                const innerR = p.length - 10;
                const outerR = p.length + 6;
                ctx.strokeStyle =
                    i === 0 ? "rgba(229, 190, 115, 0.45)" : "rgba(229, 190, 115, 0.22)";
                ctx.lineWidth = i === 0 ? 1.8 : 1;
                ctx.beginPath();
                ctx.moveTo(
                    p.pivotX + Math.sin(tickA) * innerR,
                    p.pivotY + Math.cos(tickA) * innerR
                );
                ctx.lineTo(
                    p.pivotX + Math.sin(tickA) * outerR,
                    p.pivotY + Math.cos(tickA) * outerR
                );
                ctx.stroke();
            }
        }

        // Swinging brass pendulum rod
        ctx.strokeStyle = isSelectedMech ? accentColor : CONFIG.palette.brassMid;
        ctx.lineWidth = p.isMetronome ? 5 : 4;
        ctx.beginPath();
        ctx.moveTo(p.pivotX, p.pivotY + 6);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        // Metronome mechanisms: slide track, adjustable weight nodes & visible sliding weight
        if (p.isMetronome) {
            const nodes = getActiveWeightNodes(mechId);
            const fastNode = nodes[0];
            const slowNode = nodes[nodes.length - 1];
            const startPos = getWeightNodeWorldPos(p, fastNode.ratio);
            const endPos = getWeightNodeWorldPos(p, slowNode.ratio);

            // Grooved brass slide rail between permitted nodes
            ctx.strokeStyle =
                isMultiMechanismLevel() ? mechDef.accentGlow : "rgba(255, 229, 158, 0.55)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(startPos.x, startPos.y);
            ctx.lineTo(endPos.x, endPos.y);
            ctx.stroke();

            for (const node of nodes) {
                const nodePos = getWeightNodeWorldPos(p, node.ratio);
                const isActive = mech.activeNodeIndex === node.id;
                const isHovered =
                    state.metronome.hoveredMechId === mechId &&
                    state.metronome.hoveredNodeIndex === node.id;

                // Highlight selected node with pulsing aura
                if (isActive) {
                    const auraRadius = (isSelectedMech ? 15 : 13) + Math.sin(state.elapsedTime * 5) * 2;
                    ctx.strokeStyle =
                        isMultiMechanismLevel() ? mechDef.accentGlow : "rgba(255, 231, 168, 0.45)";
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(nodePos.x, nodePos.y, auraRadius, 0, Math.PI * 2);
                    ctx.stroke();
                }

                // Outer ring highlight for clickable node
                ctx.strokeStyle = isHovered
                    ? "#fff6d6"
                    : isActive
                        ? accentColor
                        : "rgba(229, 190, 115, 0.52)";
                ctx.lineWidth = isHovered || isActive ? 2.2 : 1.4;
                ctx.beginPath();
                ctx.arc(nodePos.x, nodePos.y, isHovered ? 12 : 9.5, 0, Math.PI * 2);
                ctx.stroke();

                // Node detent socket
                ctx.fillStyle = isActive ? accentColor : "#2d2015";
                ctx.beginPath();
                ctx.arc(nodePos.x, nodePos.y, 4.5, 0, Math.PI * 2);
                ctx.fill();

                // Compact node badge ("1" / "2" / "3" + BPM when selected or hovered)
                ctx.fillStyle = isActive || isHovered ? "#fff2c6" : "rgba(240, 228, 205, 0.75)";
                ctx.font = '700 10px Georgia, "Times New Roman", serif';
                ctx.textAlign = "left";
                ctx.textBaseline = "middle";
                const nodeText =
                    isActive || isHovered ? `${node.tag} (${node.bpm})` : `${node.tag}`;
                ctx.fillText(nodeText, nodePos.x + 14, nodePos.y);
            }

            // Visible sliding brass metronome weight clamped along rod
            const safeRatio = clampWeightRatio(mech.weightRatio, mechId);
            const weightDist = p.length * safeRatio;
            const flash = mech.interactionFlash || 0;
            const isDraggingThis =
                state.metronome.isDragging && state.metronome.draggingMechId === mechId;
            const isHoveredWeight =
                state.metronome.hoveredMechId === mechId && state.metronome.hoveredWeight;

            ctx.save();
            ctx.translate(p.pivotX, p.pivotY);
            ctx.rotate(-angle);
            ctx.translate(0, weightDist);

            if (flash > 0 || isHoveredWeight || isDraggingThis || isSelectedMech) {
                const glowAlpha = Math.max(
                    flash * 0.65,
                    isDraggingThis ? 0.55 : isHoveredWeight ? 0.4 : 0.28
                );
                ctx.strokeStyle = accentColor;
                ctx.globalAlpha = glowAlpha;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(-13, -15);
                ctx.lineTo(13, -15);
                ctx.lineTo(18, 15);
                ctx.lineTo(-18, 15);
                ctx.closePath();
                ctx.stroke();
                ctx.globalAlpha = 1;
            }

            const weightGrad = ctx.createLinearGradient(-15, -13, 15, 13);
            weightGrad.addColorStop(0, "#fae0a2");
            weightGrad.addColorStop(0.5, CONFIG.palette.brassMid);
            weightGrad.addColorStop(1, CONFIG.palette.brassDark);

            ctx.fillStyle = weightGrad;
            ctx.strokeStyle = isSelectedMech ? accentColor : "#fff0c2";
            ctx.lineWidth = isSelectedMech ? 2.1 : 1.6;
            ctx.beginPath();
            ctx.moveTo(-11, -13);
            ctx.lineTo(11, -13);
            ctx.lineTo(16, 13);
            ctx.lineTo(-16, 13);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Center clasp & thumbscrew
            ctx.fillStyle = "#261a10";
            ctx.fillRect(-10, -2, 20, 4);
            ctx.fillStyle = accentColor;
            ctx.beginPath();
            ctx.arc(17, 0, 3.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        // Polished pendulum bob at rod tip
        const bobGrad = ctx.createRadialGradient(
            bobX - p.bobRadius * 0.3,
            bobY - p.bobRadius * 0.3,
            2,
            bobX,
            bobY,
            p.bobRadius
        );
        bobGrad.addColorStop(0, "#fae2a8");
        bobGrad.addColorStop(0.55, CONFIG.palette.brassMid);
        bobGrad.addColorStop(1, CONFIG.palette.brassDark);

        ctx.fillStyle = bobGrad;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = isSelectedMech ? 2.3 : 1.8;
        ctx.beginPath();
        ctx.arc(bobX, bobY, p.bobRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    // Draw interaction snap ripples & floating BPM feedback
    for (const fx of state.metronome.snapEffects) {
        const progress = clamp(fx.life / fx.maxLife, 0, 1);
        const alpha = 1 - progress;
        const radius = 10 + progress * 26;

        ctx.strokeStyle = fx.color || "#ffe8a6";
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = fx.color || "#fff0c4";
        ctx.globalAlpha = alpha;
        ctx.font = '700 12px Georgia, "Times New Roman", serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(fx.text, fx.x, fx.y - 16 - progress * 14);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
}

function drawCuckooObstacles(ctx, obstacles) {
    const isActiveLevel = getActiveLevelConfig().cuckooObstaclesActive;
    ctx.save();

    for (const obs of obstacles) {
        const obsState = isActiveLevel
            ? getCuckooObstacleState(obs, state.cuckooClockTime)
            : {
                phase: "inactive",
                cycleProgress: 0,
                progress: 0,
                isBlocking: false,
                rect: {
                    x: obs.anchorX - obs.weightW * 0.5,
                    y: obs.raisedY,
                    w: obs.weightW,
                    h: obs.weightH
                }
            };
        const box = obsState.rect;
        const isWarning = isActiveLevel && obsState.phase === "warning";
        const isBlocking =
            isActiveLevel && (obsState.phase === "blocking" || obsState.phase === "descending");
        const pulse = 0.5 + 0.5 * Math.sin(state.elapsedTime * 14);

        // Drop-zone warning lane & floor hazard stripe before/during descent
        if (isWarning || isBlocking) {
            const laneAlpha = isWarning ? 0.14 + pulse * 0.2 : 0.12;
            ctx.fillStyle = `rgba(229, 120, 68, ${laneAlpha.toFixed(3)})`;
            ctx.fillRect(
                box.x - 2,
                obs.anchorY + obs.housingH,
                box.w + 4,
                obs.floorY - (obs.anchorY + obs.housingH)
            );

            ctx.strokeStyle = isWarning
                ? `rgba(255, 168, 92, ${(0.5 + pulse * 0.4).toFixed(3)})`
                : "rgba(229, 130, 82, 0.35)";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(box.x, obs.anchorY + obs.housingH);
            ctx.lineTo(box.x, obs.floorY);
            ctx.moveTo(box.x + box.w, obs.anchorY + obs.housingH);
            ctx.lineTo(box.x + box.w, obs.floorY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Floor caution bar
            ctx.fillStyle = isWarning
                ? `rgba(255, 160, 84, ${(0.55 + pulse * 0.35).toFixed(3)})`
                : "rgba(214, 112, 68, 0.55)";
            ctx.fillRect(box.x - 4, obs.floorY - 4, box.w + 8, 4);
        }

        // Brass chain connecting cuckoo housing to moving weight (animated link scroll)
        ctx.strokeStyle = "rgba(216, 178, 108, 0.78)";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([4, 3]);
        ctx.lineDashOffset = -box.y * 0.6;
        ctx.beginPath();
        ctx.moveTo(obs.anchorX, obs.anchorY + obs.housingH);
        ctx.lineTo(obs.anchorX, box.y + 4);
        ctx.stroke();
        ctx.lineDashOffset = 0;
        ctx.setLineDash([]);

        // Carved cuckoo clock obstacle housing
        const hx = obs.anchorX - obs.housingW * 0.5;
        const hy = obs.anchorY;
        ctx.fillStyle = "#2b1c12";
        ctx.strokeStyle = !isActiveLevel
            ? "rgba(182, 137, 66, 0.35)"
            : isWarning
                ? "#ffaa5c"
                : obsState.phase === "safe"
                    ? "#8dc48a"
                    : CONFIG.palette.brassLight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(obs.anchorX, hy - 12);
        ctx.lineTo(hx + obs.housingW + 4, hy + 8);
        ctx.lineTo(hx + obs.housingW, hy + obs.housingH);
        ctx.lineTo(hx, hy + obs.housingH);
        ctx.lineTo(hx - 4, hy + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Status indicator light + cycle progress bar
        ctx.fillStyle = !isActiveLevel
            ? "rgba(180, 165, 140, 0.45)"
            : isWarning
                ? "#ff9e52"
                : isBlocking
                    ? "#cf766b"
                    : "#8dc48a";
        ctx.beginPath();
        ctx.arc(obs.anchorX, hy + 8, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 9px Georgia, "Times New Roman", serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = !isActiveLevel
            ? "rgba(220, 205, 180, 0.52)"
            : isWarning
                ? "#ffba75"
                : isBlocking
                    ? "#eba096"
                    : "#a9dba6";
        const statusTag = !isActiveLevel
            ? "INACTIVE"
            : isWarning
                ? "WARN"
                : isBlocking
                    ? "WAIT"
                    : "OPEN";
        ctx.fillText(statusTag, obs.anchorX, hy - 14);

        const barW = obs.housingW - 14;
        ctx.fillStyle = "rgba(10, 7, 5, 0.85)";
        ctx.fillRect(obs.anchorX - barW * 0.5, hy + obs.housingH - 8, barW, 4);
        ctx.fillStyle = isWarning ? "#ffaa5c" : CONFIG.palette.brassLight;
        ctx.fillRect(
            obs.anchorX - barW * 0.5,
            hy + obs.housingH - 8,
            barW * obsState.cycleProgress,
            4
        );

        // Animated wooden cuckoo chalet doors & peeking/flapping cuckoo bird
        const doorSlide = isWarning ? 6 : 0;
        ctx.fillStyle = "#3e2716";
        ctx.strokeStyle = "rgba(229, 190, 115, 0.5)";
        ctx.lineWidth = 1.1;
        ctx.fillRect(obs.anchorX - 9 - doorSlide, hy + 13, 8, 13);
        ctx.strokeRect(obs.anchorX - 9 - doorSlide, hy + 13, 8, 13);
        ctx.fillRect(obs.anchorX + 1 + doorSlide, hy + 13, 8, 13);
        ctx.strokeRect(obs.anchorX + 1 + doorSlide, hy + 13, 8, 13);

        if (isWarning) {
            const peekOffset = Math.sin(state.elapsedTime * 18) * 2.2;
            const wingFlap = Math.sin(state.elapsedTime * 28) * 3.5;
            ctx.fillStyle = "#e6b868";
            ctx.beginPath();
            ctx.arc(obs.anchorX, hy + 20 + peekOffset, 6, 0, Math.PI * 2);
            ctx.fill();

            // Animated wing flap
            ctx.fillStyle = "#c99242";
            ctx.beginPath();
            ctx.ellipse(obs.anchorX - 3, hy + 19 + peekOffset + wingFlap * 0.4, 4, 2.5, -0.3, 0, Math.PI * 2);
            ctx.fill();

            // Opening beak
            const beakOpen = Math.abs(Math.sin(state.elapsedTime * 14)) * 2.5;
            ctx.fillStyle = "#ff8547";
            ctx.beginPath();
            ctx.moveTo(obs.anchorX + 5, hy + 19 + peekOffset);
            ctx.lineTo(obs.anchorX + 13, hy + 20 - beakOpen + peekOffset);
            ctx.lineTo(obs.anchorX + 5, hy + 22 + beakOpen + peekOffset);
            ctx.closePath();
            ctx.fill();
        }

        // Moving pine-cone / cuckoo counterweight obstacle
        const wtGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
        wtGrad.addColorStop(0, isBlocking ? "#d99252" : "#e5be73");
        wtGrad.addColorStop(0.55, isBlocking ? "#9e542a" : "#9c7032");
        wtGrad.addColorStop(1, "#4a2a14");

        ctx.fillStyle = wtGrad;
        ctx.strokeStyle = isBlocking || isWarning ? "#ffcf96" : CONFIG.palette.brassLight;
        ctx.lineWidth = 1.8;
        drawRoundedRectPath(ctx, box.x, box.y, box.w, box.h, 8);
        ctx.fill();
        ctx.stroke();

        // Pine-cone brass scale ridges
        ctx.strokeStyle = "rgba(24, 15, 9, 0.55)";
        ctx.lineWidth = 1.3;
        for (let ry = box.y + 13; ry < box.y + box.h - 8; ry += 11) {
            ctx.beginPath();
            ctx.moveTo(box.x + 5, ry);
            ctx.lineTo(box.x + box.w - 5, ry);
            ctx.stroke();
        }

        // Top loop ring
        ctx.strokeStyle = CONFIG.palette.brassLight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(obs.anchorX, box.y, 4.5, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();
}

function drawLevelWallsAndFloor(ctx, solids) {
    ctx.save();

    for (const solid of solids) {
        if (solid.type === "floor") {
            const isZeroFriction = (solid.frictionMode || state.frictionMode) === "zero";
            const floorGrad = ctx.createLinearGradient(0, solid.y, 0, solid.y + solid.h);
            if (isZeroFriction) {
                floorGrad.addColorStop(0, "#2f434e");
                floorGrad.addColorStop(0.22, "#1f2c34");
                floorGrad.addColorStop(1, "#10161a");
            } else {
                floorGrad.addColorStop(0, "#3b291b");
                floorGrad.addColorStop(0.18, "#2a1d13");
                floorGrad.addColorStop(1, "#140e0a");
            }
            ctx.fillStyle = floorGrad;
            ctx.fillRect(solid.x, solid.y, solid.w, solid.h);

            // Top floorboard trim (oiled sheen on zero-friction sections)
            ctx.fillStyle = isZeroFriction ? "#5d879e" : "#563b25";
            ctx.fillRect(solid.x, solid.y, solid.w, 6);
            ctx.strokeStyle = isZeroFriction
                ? "rgba(156, 219, 250, 0.68)"
                : "rgba(229, 190, 115, 0.38)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(solid.x, solid.y);
            ctx.lineTo(solid.x + solid.w, solid.y);
            ctx.stroke();

            // Floorboard plank seams & brass nails
            ctx.strokeStyle = "rgba(10, 7, 5, 0.65)";
            ctx.lineWidth = 1.5;
            for (let px = solid.x + 64; px < solid.x + solid.w; px += 96) {
                ctx.beginPath();
                ctx.moveTo(px, solid.y + 6);
                ctx.lineTo(px, solid.y + solid.h);
                ctx.stroke();

                ctx.fillStyle = isZeroFriction
                    ? "rgba(156, 219, 250, 0.55)"
                    : "rgba(229, 190, 115, 0.45)";
                ctx.beginPath();
                ctx.arc(px - 8, solid.y + 14, 1.8, 0, Math.PI * 2);
                ctx.arc(px + 8, solid.y + 14, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }

            // Brass seam divider if floor splits into mixed friction sections
            if (solid.x > 0) {
                ctx.fillStyle = CONFIG.palette.brassMid;
                ctx.fillRect(solid.x - 2, solid.y, 4, solid.h);
            }
        } else if (solid.type === "wall") {
            ctx.fillStyle = "#1b130e";
            ctx.fillRect(solid.x, solid.y, solid.w, solid.h);

            ctx.strokeStyle = "rgba(182, 137, 66, 0.34)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(solid.x + 0.5, solid.y + 0.5, solid.w - 1, solid.h - 1);

            // Timber cross-grain lines
            ctx.strokeStyle = "rgba(8, 6, 4, 0.65)";
            ctx.lineWidth = 1;
            if (solid.w > solid.h) {
                for (let x = 80; x < solid.w; x += 120) {
                    ctx.beginPath();
                    ctx.moveTo(x, solid.y);
                    ctx.lineTo(x, solid.y + solid.h);
                    ctx.stroke();
                }
            } else {
                for (let y = 80; y < solid.h; y += 90) {
                    ctx.beginPath();
                    ctx.moveTo(solid.x, y);
                    ctx.lineTo(solid.x + solid.w, y);
                    ctx.stroke();
                }
            }
        }
    }

    ctx.restore();
}

function drawMovingPlatformTracks(ctx, solids) {
    ctx.save();

    for (const solid of solids) {
        if (!solid.isMoving) {
            continue;
        }

        const startX = solid.baseX - (solid.ampX || 0) + solid.w * 0.5;
        const endX = solid.baseX + (solid.ampX || 0) + solid.w * 0.5;
        const startY = solid.baseY - (solid.ampY || 0) + solid.h * 0.5;
        const endY = solid.baseY + (solid.ampY || 0) + solid.h * 0.5;

        const mechDef =
            isMultiMechanismLevel() && solid.mechanismId
                ? getMechanismDef(solid.mechanismId)
                : null;
        const drivePhase =
            isMultiMechanismLevel() && solid.mechanismId
                ? getMechanismState(solid.mechanismId).phase
                : state.pendulumPhase;
        ctx.strokeStyle = mechDef ? mechDef.accentGlow : "rgba(229, 190, 115, 0.28)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -drivePhase * 12;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.lineDashOffset = 0;
        ctx.setLineDash([]);

        // Rotating track endpoint pulley sprockets
        const pulleyColor = mechDef ? mechDef.accent : CONFIG.palette.brassMid;
        for (const [ex, ey] of [
            [startX, startY],
            [endX, endY]
        ]) {
            ctx.save();
            ctx.translate(ex, ey);
            ctx.rotate(drivePhase * 1.4);
            ctx.fillStyle = "#2b1d13";
            ctx.strokeStyle = pulleyColor;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-5, 0);
            ctx.lineTo(5, 0);
            ctx.moveTo(0, -5);
            ctx.lineTo(0, 5);
            ctx.stroke();
            ctx.restore();
        }
    }

    ctx.restore();
}

function drawWoodenPlatforms(ctx, solids) {
    ctx.save();

    for (const solid of solids) {
        if (solid.type !== "platform") {
            continue;
        }

        const { x, y, w, h } = solid;

        // Support brackets beneath static platforms
        if (!solid.isMoving) {
            ctx.fillStyle = "#21160e";
            ctx.strokeStyle = "rgba(182, 137, 66, 0.25)";
            ctx.lineWidth = 1.2;
            const bracketInset = 18;
            for (const bx of [x + bracketInset, x + w - bracketInset - 14]) {
                ctx.beginPath();
                ctx.moveTo(bx, y + h);
                ctx.lineTo(bx + 14, y + h);
                ctx.lineTo(bx + 7, y + h + 16);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        // Wooden or oiled-steel plank body
        const isZeroFriction = (solid.frictionMode || state.frictionMode) === "zero";
        const platGrad = ctx.createLinearGradient(x, y, x, y + h);
        if (isZeroFriction) {
            platGrad.addColorStop(0, "#4f7285");
            platGrad.addColorStop(0.28, "#314754");
            platGrad.addColorStop(1, "#1b272e");
        } else {
            platGrad.addColorStop(0, "#5c3f26");
            platGrad.addColorStop(0.25, "#422c1b");
            platGrad.addColorStop(1, "#261910");
        }
        ctx.fillStyle = platGrad;
        drawRoundedRectPath(ctx, x, y, w, h, 4);
        ctx.fill();

        // Top bevel edge & trim
        ctx.strokeStyle = isZeroFriction
            ? "rgba(156, 219, 250, 0.72)"
            : solid.isMoving
                ? "#ffe39f"
                : "rgba(229, 190, 115, 0.52)";
        ctx.lineWidth = solid.isMoving ? 1.8 : 1.5;
        drawRoundedRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4);
        ctx.stroke();

        // Center gear / mechanism badge on moving platforms
        if (solid.isMoving) {
            const mechDef =
                isMultiMechanismLevel() && solid.mechanismId
                    ? getMechanismDef(solid.mechanismId)
                    : null;
            if (mechDef) {
                ctx.fillStyle = "rgba(18, 13, 9, 0.88)";
                ctx.strokeStyle = mechDef.accent;
                ctx.lineWidth = 1.2;
                drawRoundedRectPath(ctx, x + w * 0.5 - 24, y + 3, 48, h - 6, 4);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = mechDef.accent;
                ctx.font = '700 9px Georgia, "Times New Roman", serif';
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(`SYNC ${mechDef.shortCode}`, x + w * 0.5, y + h * 0.5 + 0.5);
            } else {
                const cogRot = state.pendulumPhase * 2.2;
                ctx.save();
                ctx.translate(x + w * 0.5, y + h * 0.5);
                ctx.rotate(cogRot);
                ctx.fillStyle = CONFIG.palette.brassLight;
                ctx.beginPath();
                ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "#2a1b10";
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(-4, 0);
                ctx.lineTo(4, 0);
                ctx.moveTo(0, -4);
                ctx.lineTo(0, 4);
                ctx.stroke();
                ctx.restore();
            }
        }

        // Plank joint seams & corner rivets
        ctx.strokeStyle = "rgba(12, 8, 5, 0.6)";
        ctx.lineWidth = 1.2;
        for (let sx = x + 64; sx < x + w - 20; sx += 64) {
            ctx.beginPath();
            ctx.moveTo(sx, y + 2);
            ctx.lineTo(sx, y + h - 2);
            ctx.stroke();
        }

        ctx.fillStyle = CONFIG.palette.brassLight;
        for (const rx of [x + 10, x + w - 10]) {
            ctx.beginPath();
            ctx.arc(rx, y + h * 0.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.restore();
}

function drawExitDoor(ctx, door, elapsedTime) {
    const { x, y, w, h } = door;
    const centerX = x + w * 0.5;
    const archRadius = w * 0.5;
    const pulse = 0.18 + Math.sin(elapsedTime * 2.4) * 0.06;

    ctx.save();

    // Warm invitation glow around exit door
    const doorGlow = ctx.createRadialGradient(
        centerX,
        y + h * 0.5,
        10,
        centerX,
        y + h * 0.5,
        w * 1.45
    );
    doorGlow.addColorStop(0, `rgba(244, 194, 102, ${pulse.toFixed(3)})`);
    doorGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = doorGlow;
    ctx.fillRect(x - w, y - 48, w * 3, h + 70);

    // Outer doorframe
    ctx.fillStyle = "#3a2819";
    ctx.strokeStyle = CONFIG.palette.brassLight;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.lineTo(x - 6, y + archRadius);
    ctx.arc(centerX, y + archRadius, archRadius + 6, Math.PI, 0);
    ctx.lineTo(x + w + 6, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Oak door slab
    const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
    doorGrad.addColorStop(0, "#4f341f");
    doorGrad.addColorStop(0.5, "#674428");
    doorGrad.addColorStop(1, "#3f2918");
    ctx.fillStyle = doorGrad;
    ctx.strokeStyle = "rgba(229, 190, 115, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + archRadius);
    ctx.arc(centerX, y + archRadius, archRadius, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vertical door plank lines
    ctx.strokeStyle = "rgba(18, 12, 8, 0.55)";
    ctx.lineWidth = 1.4;
    for (const offset of [0.28, 0.5, 0.72]) {
        const px = x + w * offset;
        ctx.beginPath();
        ctx.moveTo(px, y + 18);
        ctx.lineTo(px, y + h - 4);
        ctx.stroke();
    }

    // Small glowing peep window
    const exitUnlocked = isLevelExitUnlocked();
    ctx.fillStyle = exitUnlocked ? "#f4c975" : "#5a4632";
    ctx.strokeStyle = CONFIG.palette.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, y + 44, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brass handle & hinges
    ctx.fillStyle = CONFIG.palette.brassLight;
    ctx.beginPath();
    ctx.arc(x + w - 15, y + h * 0.62, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CONFIG.palette.brassMid;
    ctx.fillRect(x + 2, y + 48, 8, 5);
    ctx.fillRect(x + 2, y + h - 28, 8, 5);

    // EXIT / LOCKED plaque above door
    const plaqueW = isMultiMechanismLevel() && !exitUnlocked ? 96 : 68;
    const plaqueH = 20;
    const plaqueX = centerX - plaqueW * 0.5;
    const plaqueY = y - 28;
    ctx.fillStyle = "#1a130d";
    ctx.strokeStyle = exitUnlocked ? CONFIG.palette.brassLight : "#b87a52";
    ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = exitUnlocked ? CONFIG.palette.brassLight : "#e6a77e";
    ctx.font = '700 11px Georgia, "Times New Roman", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const plaqueLabel = exitUnlocked
        ? "EXIT"
        : state.activeLevel === 3
            ? "SYNC B=C"
            : state.activeLevel === 2
                ? "TUNE 2 MECHS"
                : "LOCKED";
    ctx.fillText(plaqueLabel, centerX, plaqueY + plaqueH * 0.53);

    ctx.restore();
}

function drawLandingPuffs(ctx, puffs) {
    if (puffs.length === 0) {
        return;
    }

    ctx.save();
    for (const puff of puffs) {
        const alpha = clamp(1 - puff.life / puff.maxLife, 0, 1) * 0.55;
        const rgb = puff.rgb || "235, 206, 152";
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

function drawPlayer(ctx, player, elapsedTime) {
    const cx = player.x + player.w * 0.5;
    const bottomY = player.y + player.h;
    const isWalking = player.animState === "walk";
    const isJumping = player.animState === "jump";
    const isLanding = player.animState === "land";

    const idleBob = player.animState === "idle" ? Math.sin(elapsedTime * 3.1) * 1.35 : 0;
    const walkBob = isWalking ? Math.abs(Math.sin(player.walkCycle)) * 2.6 : 0;
    const bob = idleBob + walkBob;

    const stride = isWalking ? Math.sin(player.walkCycle) * 5.2 : isLanding ? 2.2 : 0;
    const leftBootLift = isWalking
        ? Math.max(0, Math.sin(player.walkCycle)) * 3.8
        : isJumping
            ? (player.vy < 0 ? 5 : 2)
            : 0;
    const rightBootLift = isWalking
        ? Math.max(0, -Math.sin(player.walkCycle)) * 3.8
        : isJumping
            ? (player.vy < 0 ? 2 : 5)
            : 0;

    const armSwing = isWalking
        ? Math.sin(player.walkCycle) * 4.2
        : isJumping
            ? clamp(-player.vy * 0.014, -5, 4)
            : Math.sin(elapsedTime * 2.2) * 1.1;

    const lean = isJumping
        ? clamp(player.vx * 0.00032, -0.075, 0.075)
        : clamp(player.vx * 0.00038, -0.085, 0.085);

    ctx.save();

    // Ground shadow (shrinks subtly while jumping)
    const shadowScale = isJumping ? 0.65 : isLanding ? 1.15 : 1;
    ctx.fillStyle = isJumping ? "rgba(0, 0, 0, 0.24)" : "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(cx, bottomY, 15 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    drawLandingPuffs(ctx, state.landingPuffs);

    // Anchor squash/stretch & lean around feet
    ctx.translate(cx, bottomY);
    ctx.scale(player.squashX, player.squashY);
    ctx.rotate(lean);

    const bodyTop = -player.h;

    // Brass wind-up key on character's back
    const keyRate = isJumping ? 7.5 : isWalking ? 5.8 : 2.6;
    const keyX = -player.facing * 15;
    const keyY = bodyTop + 30 - bob;
    const keySpin = Math.cos(elapsedTime * keyRate);
    ctx.strokeStyle = CONFIG.palette.brassLight;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-player.facing * 8, keyY);
    ctx.lineTo(keyX, keyY);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
        keyX - player.facing * 4,
        keyY,
        3.5,
        Math.max(2, Math.abs(keySpin) * 6),
        0,
        0,
        Math.PI * 2
    );
    ctx.stroke();

    // Boots (animated per idle/walk/jump/land)
    ctx.fillStyle = "#2b1d14";
    ctx.strokeStyle = CONFIG.palette.brassMid;
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, -11 + stride, -10 - leftBootLift, 9, 10, 3);
    ctx.fill();
    ctx.stroke();
    drawRoundedRectPath(ctx, 2 - stride, -10 - rightBootLift, 9, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Clockmaker coat / torso
    const coatGrad = ctx.createLinearGradient(-12, bodyTop + 20, 12, -8);
    coatGrad.addColorStop(0, "#8f6132");
    coatGrad.addColorStop(1, "#4e3319");
    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = CONFIG.palette.brassLight;
    ctx.lineWidth = 1.5;
    drawRoundedRectPath(ctx, -12, bodyTop + 21 - bob, 24, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Brass chest dial button
    ctx.fillStyle = CONFIG.palette.brassLight;
    ctx.beginPath();
    ctx.arc(player.facing * 3, bodyTop + 33 - bob, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated brass coat arm (sways on idle, swings when walking, raises on jump)
    ctx.strokeStyle = "#7a5128";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(player.facing * 2, bodyTop + 26 - bob);
    ctx.lineTo(
        player.facing * 6 + armSwing * 0.7,
        bodyTop + 38 - bob + (isJumping ? -5 : 0)
    );
    ctx.stroke();

    ctx.fillStyle = CONFIG.palette.brassLight;
    ctx.beginPath();
    ctx.arc(
        player.facing * 6 + armSwing * 0.7,
        bodyTop + 38 - bob + (isJumping ? -5 : 0),
        2.3,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Warm amber scarf tail (lifts during jump, flutters during walk)
    const scarfSpeed = isWalking ? 8.5 : 3.2;
    const scarfLift = isJumping ? clamp(-player.vy * 0.012, -6, 6) : 0;
    const scarfWave = Math.sin(elapsedTime * scarfSpeed) * (isWalking ? 3.5 : 2.2) + scarfLift;
    ctx.fillStyle = "#c95b3c";
    ctx.beginPath();
    ctx.moveTo(-player.facing * 6, bodyTop + 21 - bob);
    ctx.lineTo(-player.facing * 17, bodyTop + 27 + scarfWave - bob);
    ctx.lineTo(-player.facing * 12, bodyTop + 33 + scarfWave - bob);
    ctx.closePath();
    ctx.fill();

    // Head / brass automaton hood
    ctx.fillStyle = "#d9b478";
    ctx.strokeStyle = CONFIG.palette.brassDark;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, bodyTop + 13 - bob, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clockmaker cap / visor brim
    ctx.fillStyle = "#3c2818";
    ctx.beginPath();
    ctx.arc(0, bodyTop + 10 - bob, 12, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-12 + player.facing * 3, bodyTop + 8 - bob, 20, 3.5);

    // Glowing brass goggles / eyes
    const eyeX = player.facing * 4.5;
    const eyeY = bodyTop + 14 - bob;
    ctx.fillStyle = "#1c130d";
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isLanding ? "#fff4be" : "#ffe596";
    ctx.globalAlpha = 0.86 + Math.sin(elapsedTime * 3.4) * 0.14;
    ctx.beginPath();
    ctx.arc(eyeX + player.facing * 0.8, eyeY, isLanding ? 2.8 : 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();
}

function drawStartPoint(ctx, spawn) {
    const cx = spawn.x + 16;
    const floorY = 652;

    ctx.save();

    // Brass floor plate at starting point
    ctx.fillStyle = "#2e2015";
    ctx.strokeStyle = CONFIG.palette.brassLight;
    ctx.lineWidth = 1.6;
    drawRoundedRectPath(ctx, cx - 28, floorY - 6, 56, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Small engraved START signpost plaque on left side of spawn
    const signX = cx - 44;
    const signY = floorY - 38;
    ctx.fillStyle = "#1b130d";
    ctx.strokeStyle = CONFIG.palette.brassMid;
    ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, signX, signY, 50, 18, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CONFIG.palette.brassLight;
    ctx.font = '700 10px Georgia, "Times New Roman", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("START", signX + 25, signY + 9.5);

    ctx.restore();
}

function drawLevelTutorialHints(ctx) {
    if (state.activeLevel === 3) {
        const l3Hints = [
            { x: 430, y: 318, text: "1. Tune Mech A (1-3 or Drag) -> Ride Bridge" },
            { x: 896, y: 344, text: "Checkpoint 1: Wait for Cuckoo & Tune Mech B" },
            { x: 1626, y: 368, text: "Checkpoint 2: Match Mech B = Mech C Nodes -> Open Exit" },
            { x: 1990, y: 248, text: "Grandmaster Clock Chamber: Wait for Vault Cuckoo" }
        ];

        ctx.save();
        ctx.font = '600 11px Georgia, "Times New Roman", serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const hint of l3Hints) {
            const textW = ctx.measureText(hint.text).width;
            const boxW = textW + 18;
            const boxH = 22;
            ctx.fillStyle = "rgba(15, 11, 8, 0.86)";
            ctx.strokeStyle = "rgba(229, 190, 115, 0.5)";
            ctx.lineWidth = 1.2;
            drawRoundedRectPath(ctx, hint.x - boxW * 0.5, hint.y - boxH * 0.5, boxW, boxH, 5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = CONFIG.palette.ivory;
            ctx.fillText(hint.text, hint.x, hint.y + 0.5);
        }
        ctx.restore();
        return;
    }

    if (!getActiveLevelConfig().showTutorialHints) {
        return;
    }

    const hints = [
        { x: 212, y: 492, text: "1. Move (A/D or ←/→) & Jump (Space)" },
        { x: 522, y: 336, text: "2. Slide Weight (1/2 or Drag) for Tempo" },
        { x: 640, y: 634, text: "HIGH FRICTION   |   ZERO FRICTION (Glide!)" },
        { x: 877, y: 304, text: "3. Ride lift to EXIT Door" }
    ];

    ctx.save();
    ctx.font = '600 11px Georgia, "Times New Roman", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const hint of hints) {
        const textW = ctx.measureText(hint.text).width;
        const boxW = textW + 18;
        const boxH = 22;
        const boxX = hint.x - boxW * 0.5;
        const boxY = hint.y - boxH * 0.5;

        ctx.fillStyle = "rgba(15, 11, 8, 0.84)";
        ctx.strokeStyle = "rgba(229, 190, 115, 0.45)";
        ctx.lineWidth = 1.2;
        drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = CONFIG.palette.ivory;
        ctx.fillText(hint.text, hint.x, hint.y + 0.5);
    }

    ctx.restore();
}

function drawCheckpoints(ctx, checkpoints, elapsedTime) {
    if (!checkpoints || checkpoints.length === 0) {
        return;
    }

    ctx.save();
    for (const cp of checkpoints) {
        const isLit = Boolean(cp.activated);
        const pulse = isLit ? 0.55 + Math.sin(elapsedTime * 4) * 0.2 : 0.2;

        // Brass pedestal post
        ctx.fillStyle = "#2b1d13";
        ctx.strokeStyle = isLit ? "#ffe39f" : "rgba(182, 137, 66, 0.5)";
        ctx.lineWidth = 1.5;
        drawRoundedRectPath(ctx, cp.x - 4, cp.y - 36, 8, 36, 3);
        ctx.fill();
        ctx.stroke();

        // Lantern beacon atop pedestal
        if (isLit) {
            const halo = ctx.createRadialGradient(cp.x, cp.y - 42, 4, cp.x, cp.y - 42, 34);
            halo.addColorStop(0, `rgba(255, 224, 140, ${pulse.toFixed(2)})`);
            halo.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cp.x, cp.y - 42, 34, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = isLit ? "#ffe394" : "#4a3726";
        ctx.strokeStyle = isLit ? "#fff5d2" : CONFIG.palette.brassMid;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y - 42, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isLit ? "#fff3cf" : "rgba(240, 228, 205, 0.68)";
        ctx.font = '700 9px Georgia, "Times New Roman", serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(isLit ? "SAVED" : "CHECKPOINT", cp.x, cp.y - 54);
    }
    ctx.restore();
}

function drawLevel2RoomDividers(ctx) {
    if (!isMultiMechanismLevel()) {
        return;
    }

    const dividers =
        state.activeLevel === 3
            ? [
                { x: 740, leftLabel: "HIGH FRICTION", rightLabel: "ZERO FRICTION" },
                { x: 1500, leftLabel: "ZERO FRICTION", rightLabel: "HIGH FRICTION" }
            ]
            : [
                { x: 460, leftLabel: "HIGH FRICTION", rightLabel: "ZERO FRICTION" },
                { x: 900, leftLabel: "ZERO FRICTION", rightLabel: "HIGH FRICTION" }
            ];

    ctx.save();
    for (const div of dividers) {
        ctx.strokeStyle = "rgba(182, 137, 66, 0.24)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(div.x, 68);
        ctx.lineTo(div.x, 652);
        ctx.stroke();
        ctx.setLineDash([]);

        // Subtle engraved zone tag near floor
        ctx.fillStyle = "rgba(15, 11, 8, 0.78)";
        ctx.strokeStyle = "rgba(182, 137, 66, 0.35)";
        ctx.lineWidth = 1;
        drawRoundedRectPath(ctx, div.x - 108, 624, 216, 20, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = CONFIG.palette.ivory;
        ctx.font = '600 10px Georgia, "Times New Roman", serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${div.leftLabel}  |  ${div.rightLabel}`, div.x, 634);
    }
    ctx.restore();
}

function renderAtticLevel(ctx) {
    const { width, height, elapsedTime } = state;
    const { scale, offsetX, offsetY } = getWorldTransform(width, height);
    const activeSolids = getActiveSolids();
    const activePendulums = getActivePendulums();
    const activeCuckoos = getActiveCuckooObstacles();

    // Fill outer letterbox areas seamlessly with dark attic timber
    ctx.fillStyle = "#0b0806";
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.beginPath();
    ctx.rect(offsetX, offsetY, WORLD.width * scale, WORLD.height * scale);
    ctx.clip();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    ctx.translate(-state.cameraX, 0);

    drawAtticRoomBackground(ctx, elapsedTime);
    drawLevel2RoomDividers(ctx);
    drawLevelGears(ctx, state.levelGears);
    drawLevelRopes(ctx, getActiveRopes(), elapsedTime);
    drawLevelAntiqueClocks(ctx, getActiveClocks(), elapsedTime);
    drawMovingPlatformTracks(ctx, activeSolids);
    drawCuckooObstacles(ctx, activeCuckoos);
    drawLevelPendulums(ctx, activePendulums);
    drawLevelWallsAndFloor(ctx, activeSolids);
    drawWoodenPlatforms(ctx, activeSolids);
    drawCheckpoints(ctx, state.checkpoints, elapsedTime);
    drawStartPoint(ctx, LEVEL_ATTIC_LAYOUT.playerSpawn);
    drawExitDoor(ctx, getActiveExitDoor(), elapsedTime);
    drawLevelTutorialHints(ctx);
    drawPlayer(ctx, state.player, elapsedTime);

    ctx.restore();

    drawDustMotes(ctx, state.dustMotes, elapsedTime);
    drawVignette(ctx, width, height);
}

/* -------------------------------------------------------------------------- */
/* Gameplay HUD, Pause/Resume/Restart & Success/Failure Outcomes              */
/* -------------------------------------------------------------------------- */

function getFrictionState() {
    const levelCfg = getActiveLevelConfig();
    const activeMode =
        levelCfg.hasMixedFrictionSections && state.player.onGround
            ? state.player.surfaceFriction || state.frictionMode
            : state.frictionMode;
    const profile =
        CONFIG.frictionProfiles[activeMode] || CONFIG.frictionProfiles.high;
    return {
        key: profile.key,
        text: profile.label,
        cls: profile.cls
    };
}

function areLevel1PreExitObjectivesComplete() {
    const obj = state.level1Objectives;
    return (
        obj.learnedPendulum &&
        obj.movedBothNodes &&
        obj.syncedPlatforms &&
        obj.crossedFriction
    );
}

function getNextLevel1ObjectiveLabel() {
    const obj = state.level1Objectives;
    if (!obj.learnedPendulum) {
        return "Learn pendulum (slide weight 1/2)";
    }
    if (!obj.movedBothNodes) {
        return "Move weight between both nodes";
    }
    if (!obj.syncedPlatforms) {
        return "Ride a synchronized moving platform";
    }
    if (!obj.crossedFriction) {
        return "Cross into Zero-Friction section";
    }
    if (!obj.reachedExit) {
        return "Reach the Exit Door!";
    }
    return "All Level 1 Objectives Complete!";
}

function updateLevel1ObjectiveItem(el, isDone) {
    if (!el) {
        return;
    }
    el.classList.toggle("is-done", isDone);
    const check = el.querySelector(".obj-check");
    if (check) {
        check.textContent = isDone ? "✓" : "○";
    }
}

function setObjectivesPanelVisible(visible) {
    state.objectivesPanelVisible = Boolean(visible);
    const isLevel1 = state.activeLevel === 1;
    const isLevel3 = state.activeLevel === 3;
    const hasObjectives = isLevel1 || isLevel3;

    if (state.ui.hudObjectivesPanel) {
        state.ui.hudObjectivesPanel.hidden = !hasObjectives || !state.objectivesPanelVisible;
    }
    if (state.ui.btnShowObjectives) {
        state.ui.btnShowObjectives.hidden = !hasObjectives || state.objectivesPanelVisible;
        state.ui.btnShowObjectives.classList.toggle("is-level3", isLevel3);
    }
    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }
}

function updateLevel1ObjectivesUI() {
    const isLevel1 = state.activeLevel === 1;
    const isLevel3 = state.activeLevel === 3;
    const showPanel = isLevel1 || isLevel3;

    if (state.ui.hudObjectivesPanel) {
        state.ui.hudObjectivesPanel.hidden = !showPanel || !state.objectivesPanelVisible;
        state.ui.hudObjectivesPanel.classList.toggle("is-level3", isLevel3);
    }
    if (state.ui.btnShowObjectives) {
        state.ui.btnShowObjectives.hidden = !showPanel || state.objectivesPanelVisible;
        state.ui.btnShowObjectives.classList.toggle("is-level3", isLevel3);
    }
    if (state.ui.objectivesListLevel1) {
        state.ui.objectivesListLevel1.hidden = !isLevel1;
    }
    if (state.ui.objectivesListLevel3) {
        state.ui.objectivesListLevel3.hidden = !isLevel3;
    }
    if (state.ui.hudObjectivesTitle) {
        state.ui.hudObjectivesTitle.textContent = isLevel3 ? "VAULT OBJECTIVES" : "OBJECTIVES";
    }

    if (isLevel3) {
        const obj3 = state.level3Objectives;
        const flags = [
            obj3.activatePendulum,
            obj3.adjustWeights,
            obj3.syncFirstPlatform,
            obj3.enterHighFriction,
            obj3.navigateZeroFriction,
            obj3.avoidCuckoos,
            obj3.operateMultipleMechs,
            obj3.syncFinalPlatforms,
            obj3.reachGrandmasterClock,
            obj3.openFinalExit
        ];
        const signature3 = flags.map((f) => (f ? "1" : "0")).join("");
        if (obj3.lastSignature === signature3) {
            return;
        }
        obj3.lastSignature = signature3;

        const doneCount3 = flags.reduce((acc, f) => acc + (f ? 1 : 0), 0);
        if (state.ui.hudObjectivesProgress) {
            state.ui.hudObjectivesProgress.textContent = `${doneCount3} / 10`;
        }
        for (let i = 0; i < state.ui.obj3Items.length; i += 1) {
            updateLevel1ObjectiveItem(state.ui.obj3Items[i], Boolean(flags[i]));
        }
        return;
    }

    if (!isLevel1) {
        return;
    }

    const obj = state.level1Objectives;
    const signature = [
        obj.learnedPendulum ? 1 : 0,
        obj.movedBothNodes ? 1 : 0,
        obj.syncedPlatforms ? 1 : 0,
        obj.crossedFriction ? 1 : 0,
        obj.reachedExit ? 1 : 0
    ].join("");

    if (obj.lastSignature === signature) {
        return;
    }
    obj.lastSignature = signature;

    const doneCount =
        (obj.learnedPendulum ? 1 : 0) +
        (obj.movedBothNodes ? 1 : 0) +
        (obj.syncedPlatforms ? 1 : 0) +
        (obj.crossedFriction ? 1 : 0) +
        (obj.reachedExit ? 1 : 0);

    if (state.ui.hudObjectivesProgress) {
        state.ui.hudObjectivesProgress.textContent = `${doneCount} / 5`;
    }

    updateLevel1ObjectiveItem(state.ui.objPendulum, obj.learnedPendulum);
    updateLevel1ObjectiveItem(state.ui.objNodes, obj.movedBothNodes);
    updateLevel1ObjectiveItem(state.ui.objPlatforms, obj.syncedPlatforms);
    updateLevel1ObjectiveItem(state.ui.objFriction, obj.crossedFriction);
    updateLevel1ObjectiveItem(state.ui.objExit, obj.reachedExit);

    if (state.ui.hudObjective && state.levelOutcome === null) {
        state.ui.hudObjective.textContent = getNextLevel1ObjectiveLabel();
    }
}

function updateLevel1ObjectiveProgress(dt) {
    if (state.activeLevel !== 1) {
        return;
    }

    const obj = state.level1Objectives;
    if (obj.exitWarnCooldown > 0) {
        obj.exitWarnCooldown = Math.max(0, obj.exitWarnCooldown - dt);
    }

    if (state.player.onGround) {
        const surfaceMode = state.player.surfaceFriction || state.frictionMode;
        if (surfaceMode === "high") {
            obj.visitedFriction.high = true;
        } else if (surfaceMode === "zero") {
            obj.visitedFriction.zero = true;
        }

        if (obj.visitedFriction.high && obj.visitedFriction.zero) {
            obj.crossedFriction = true;
        }

        if (state.player.standingPlatformId) {
            const stoodSolid = getActiveSolids().find(
                (solid) => solid.id === state.player.standingPlatformId
            );
            if (stoodSolid && stoodSolid.isMoving) {
                obj.syncedPlatforms = true;
            }
        }
    }

    updateLevel1ObjectivesUI();
}

function updateLevel3ObjectiveProgress(dt) {
    if (state.activeLevel !== 3) {
        return;
    }

    const obj3 = state.level3Objectives;
    if (state.player.onGround) {
        const surfaceMode = state.player.surfaceFriction || state.frictionMode;
        if (surfaceMode === "high") {
            obj3.enterHighFriction = true;
        } else if (surfaceMode === "zero") {
            obj3.navigateZeroFriction = true;
        }

        if (state.player.standingPlatformId) {
            const stoodSolid = getActiveSolids().find(
                (solid) => solid.id === state.player.standingPlatformId
            );
            if (stoodSolid && stoodSolid.isMoving) {
                obj3.syncFirstPlatform = true;
            }
        }
    }

    if (state.player.x >= 836) {
        obj3.avoidCuckoos = true;
    }

    const tunedCount = getRepositionedMechanismCount();
    if (tunedCount >= 1) {
        obj3.adjustWeights = true;
    }
    if (tunedCount >= 2) {
        obj3.operateMultipleMechs = true;
    }
    if (tunedCount >= 3 && areLevel3PlatformsSynchronized()) {
        obj3.syncFinalPlatforms = true;
    }
    if (state.player.x >= 1740 && !obj3.reachGrandmasterClock) {
        obj3.reachGrandmasterClock = true;
        playCuckooChime();
        showHudStatusBanner(
            "Reached the Grandmaster Clock Chamber! Clear the Vault Cuckoo to exit.",
            "info",
            2.2
        );
    }

    updateLevel1ObjectivesUI();
}

function updateHudTelemetry() {
    const activeMech = getMechanismState(state.activeMechanismId);
    if (state.ui.hudLevelBpm) {
        const roundedBpm = Math.round(activeMech.currentBpm);
        if (state.metronome.lastDisplayedBpm !== roundedBpm) {
            state.metronome.lastDisplayedBpm = roundedBpm;
            state.ui.hudLevelBpm.textContent = `${roundedBpm} BPM`;
        }
    }

    if (state.ui.hudFriction) {
        const friction = getFrictionState();
        if (state.lastFrictionKey !== friction.key) {
            const hadPrevious = state.lastFrictionKey !== "";
            state.lastFrictionKey = friction.key;
            state.ui.hudFriction.textContent = friction.text;
            state.ui.hudFriction.classList.remove("is-high", "is-zero", "is-braking", "is-low");
            state.ui.hudFriction.classList.add(friction.cls);
            if (hadPrevious && getActiveLevelConfig().hasMixedFrictionSections) {
                state.frictionPulseTimer = 0.55;
                state.ui.hudFriction.classList.add("is-friction-changed");
            }
        }
    }

    if (state.ui.hudTempoDot) {
        const phase = isMultiMechanismLevel() ? activeMech.phase : state.pendulumPhase;
        const onBeat = !state.isPaused && Math.abs(Math.sin(phase)) < 0.28;
        state.ui.hudTempoDot.classList.toggle("is-beat", onBeat);
    }

    if (state.activeLevel === 2 && state.ui.hudObjective && state.levelOutcome === null) {
        const tuned = getRepositionedMechanismCount();
        state.ui.hudObjective.textContent =
            tuned >= 2
                ? "Mechanisms tuned — wait for cuckoo weights & reach Exit!"
                : `Tune at least 2 mechanisms (${tuned}/2) via Q or click weights`;
    } else if (state.activeLevel === 3 && state.ui.hudObjective && state.levelOutcome === null) {
        const tuned = getRepositionedMechanismCount();
        const synced = areLevel3PlatformsSynchronized();
        if (tuned >= 3 && synced) {
            state.ui.hudObjective.textContent =
                "Time Vault synchronized! Reach the East Exit Door!";
        } else {
            state.ui.hudObjective.textContent = `Tune all 3 mechs (${tuned}/3) & match Mech B = C nodes (${synced ? "Synced" : "Unsynced"})`;
        }
    }

    updateLevel1ObjectivesUI();
}

function updateLevel3ObjectiveProgress(dt) {
    if (state.activeLevel !== 3) {
        return;
    }

    const obj3 = state.level3Objectives;
    if (state.player.onGround) {
        const surfaceMode = state.player.surfaceFriction || state.frictionMode;
        if (surfaceMode === "high") {
            obj3.enterHighFriction = true;
        } else if (surfaceMode === "zero") {
            obj3.navigateZeroFriction = true;
        }

        if (state.player.standingPlatformId) {
            const stoodSolid = getActiveSolids().find(
                (solid) => solid.id === state.player.standingPlatformId
            );
            if (stoodSolid && stoodSolid.isMoving) {
                obj3.syncFirstPlatform = true;
            }
        }
    }

    if (state.player.x >= 836) {
        obj3.avoidCuckoos = true;
    }

    const tunedCount = getRepositionedMechanismCount();
    if (tunedCount >= 1) {
        obj3.adjustWeights = true;
    }
    if (tunedCount >= 2) {
        obj3.operateMultipleMechs = true;
    }
    if (tunedCount >= 3 && areLevel3PlatformsSynchronized()) {
        obj3.syncFinalPlatforms = true;
    }
    if (state.player.x >= 1740 && !obj3.reachGrandmasterClock) {
        obj3.reachGrandmasterClock = true;
        playCuckooChime();
        showHudStatusBanner(
            "Reached the Grandmaster Clock Chamber! Clear the Vault Cuckoo to exit.",
            "info",
            2.2
        );
    }

    updateLevel1ObjectivesUI();
}

function showHudStatusBanner(message, variant = "info", duration = 2.6) {
    const banner = state.ui.hudStatusBanner;
    if (!banner) {
        return;
    }

    banner.textContent = message;
    banner.classList.remove("is-success", "is-failure", "is-info");
    banner.classList.add(`is-${variant}`, "is-visible");
    state.statusBannerTimer = duration;
}

function hideHudStatusBanner() {
    const banner = state.ui.hudStatusBanner;
    if (!banner) {
        return;
    }

    banner.classList.remove("is-visible", "is-success", "is-failure", "is-info");
    state.statusBannerTimer = 0;
}

function spawnVictoryCelebration(isGrandFinale = false) {
    const { width, height } = state;
    const cx = width * 0.5;
    const cy = height * 0.45;
    const count = isGrandFinale ? 68 : 34;

    state.victoryParticles = [];
    state.victoryRings = [];

    for (let i = 0; i < count; i += 1) {
        const angle = randomRange(0, Math.PI * 2);
        const speed = randomRange(isGrandFinale ? 90 : 70, isGrandFinale ? 310 : 210);
        const colors = isGrandFinale
            ? ["#ffe8a6", "#f4c464", "#fff4d2", "#8fd1c8"]
            : ["#ffe39f", "#d9b066", "#cde8ca"];
        state.victoryParticles.push({
            x: cx + randomRange(-24, 24),
            y: cy + randomRange(-24, 24),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - randomRange(40, 110),
            size: randomRange(2.5, isGrandFinale ? 5.5 : 4.2),
            color: colors[i % colors.length],
            life: 0,
            maxLife: randomRange(1.4, isGrandFinale ? 2.8 : 2.0)
        });
    }

    const ringCount = isGrandFinale ? 3 : 2;
    for (let r = 0; r < ringCount; r += 1) {
        state.victoryRings.push({
            x: cx,
            y: cy,
            radius: 16,
            maxRadius: isGrandFinale ? 260 + r * 70 : 190 + r * 55,
            delay: r * 0.18,
            life: 0,
            maxLife: 1.25
        });
    }
}

function updateVictoryCelebration(dt) {
    for (let i = state.victoryParticles.length - 1; i >= 0; i -= 1) {
        const p = state.victoryParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
            state.victoryParticles.splice(i, 1);
            continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.vx *= Math.pow(0.28, dt);
    }

    for (let i = state.victoryRings.length - 1; i >= 0; i -= 1) {
        const ring = state.victoryRings[i];
        if (ring.delay > 0) {
            ring.delay = Math.max(0, ring.delay - dt);
            continue;
        }
        ring.life += dt;
        if (ring.life >= ring.maxLife) {
            state.victoryRings.splice(i, 1);
            continue;
        }
        const progress = clamp(ring.life / ring.maxLife, 0, 1);
        ring.radius = 16 + (ring.maxRadius - 16) * (1 - Math.pow(1 - progress, 2));
    }
}

function drawVictoryCelebration(ctx) {
    if (state.victoryRings.length === 0 && state.victoryParticles.length === 0) {
        return;
    }

    ctx.save();
    for (const ring of state.victoryRings) {
        if (ring.delay > 0) {
            continue;
        }
        const alpha = (1 - clamp(ring.life / ring.maxLife, 0, 1)) * 0.55;
        ctx.strokeStyle = `rgba(255, 232, 166, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
    }

    for (const p of state.victoryParticles) {
        const alpha = clamp(1 - p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function showHudModal(mode, eyebrow, title, message) {
    const modal = state.ui.hudOverlayModal;
    if (!modal) {
        return;
    }

    if (state.ui.hudModalEyebrow) {
        state.ui.hudModalEyebrow.textContent = eyebrow;
    }
    if (state.ui.hudModalTitle) {
        state.ui.hudModalTitle.textContent = title;
    }
    if (state.ui.hudModalMessage) {
        state.ui.hudModalMessage.textContent = message;
    }
    if (state.ui.btnResume) {
        state.ui.btnResume.hidden = mode !== "pause";
    }
    if (state.ui.btnNextLevel) {
        const nextLevelId = state.activeLevel + 1;
        const hasNextRoom = mode === "success" && isLevelUnlocked(nextLevelId);
        state.ui.btnNextLevel.hidden = !hasNextRoom;
        const nextLabel = state.ui.btnNextLevel.querySelector(".btn-label");
        if (nextLabel && hasNextRoom) {
            nextLabel.textContent = `Continue to Level ${nextLevelId}`;
        }
    }
    if (state.ui.btnPlayAgain) {
        state.ui.btnPlayAgain.hidden = !(mode === "success" && state.activeLevel === 3);
    }
    if (state.ui.btnOverlayRestart) {
        const restartLabel = state.ui.btnOverlayRestart.querySelector(".btn-label");
        if (restartLabel) {
            restartLabel.textContent = mode === "success" ? "Replay Level" : "Restart";
        }
    }

    modal.classList.remove("is-success", "is-failure", "is-grand-victory");
    if (mode === "success") {
        modal.classList.add("is-success");
        if (state.activeLevel === 3) {
            modal.classList.add("is-grand-victory");
        }
    } else if (mode === "failure") {
        modal.classList.add("is-failure");
    }

    modal.classList.add("is-visible");
    modal.setAttribute("aria-hidden", "false");
}

function hideHudModal() {
    const modal = state.ui.hudOverlayModal;
    if (!modal) {
        return;
    }

    modal.classList.remove("is-visible", "is-success", "is-failure", "is-grand-victory");
    modal.setAttribute("aria-hidden", "true");
}

function updatePauseButtonUI() {
    if (!state.ui.btnPause) {
        return;
    }

    state.ui.btnPause.textContent = state.isPaused ? "Resume" : "Pause";
    state.ui.btnPause.setAttribute("aria-pressed", String(state.isPaused));
    state.ui.btnPause.classList.toggle("is-active-toggle", state.isPaused);
}

function pauseGame() {
    if (state.currentScreen !== "level" || state.levelOutcome !== null || state.isPaused) {
        return;
    }

    state.isPaused = true;
    clearInputKeys();
    updatePauseButtonUI();
    playMenuClickSound();
    showHudStatusBanner("Game paused", "info", 1.8);
    showHudModal(
        "pause",
        "CLOCKWORK PAUSED",
        "Game Paused",
        "Take a breath, clockmaker. Resume when ready to keep the beat."
    );
    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }
}

function resumeGame() {
    if (state.currentScreen !== "level" || state.levelOutcome !== null || !state.isPaused) {
        return;
    }

    state.isPaused = false;
    updatePauseButtonUI();
    hideHudModal();
    playMenuClickSound();
    showHudStatusBanner("Game resumed — reach the Exit Door!", "info", 1.8);
    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }
}

function togglePause() {
    if (state.isPaused) {
        resumeGame();
    } else {
        pauseGame();
    }
}

function triggerLevelSuccess() {
    if (state.levelOutcome !== null) {
        return;
    }

    state.levelOutcome = "success";
    state.isPaused = true;
    clearInputKeys();
    updatePauseButtonUI();

    if (state.activeLevel === 1) {
        state.level1Objectives.reachedExit = true;
        updateLevel1ObjectivesUI();
    } else if (state.activeLevel === 3) {
        state.level3Objectives.openFinalExit = true;
        updateLevel1ObjectivesUI();
    }

    markLevelCompleted(state.activeLevel);

    if (state.ui.hudObjective) {
        state.ui.hudObjective.textContent = "Exit Door Reached!";
    }

    playLevelCompletionSound(state.activeLevel);

    const isLevel1 = state.activeLevel === 1;
    const isLevel2 = state.activeLevel === 2;
    const isLevel3 = state.activeLevel === 3;
    const eyebrow = isLevel1
        ? "LEVEL 1 VICTORY"
        : isLevel2
            ? "LEVEL 2 VICTORY"
            : isLevel3
                ? "FINAL GRANDMASTER VICTORY"
                : "CHAPTER COMPLETE";
    const title = isLevel1
        ? "THE CLOCKMAKER'S ATTIC COMPLETE"
        : isLevel2
            ? "THE UNSYNCHRONIZED CLOCKWORK COMPLETE"
            : isLevel3
                ? "YOU HAVE MASTERED THE CUCKOO METRONOME!"
                : "Success!";
    const message = isLevel1
        ? "All 5 Level 1 objectives completed! Level 2 (The Unsynchronized Clockwork) is now unlocked."
        : isLevel2
            ? "You conquered the unsynchronized pendulums, mixed friction chambers, and cuckoo weights! Level 3 (The Grandmaster's Time Vault) is now unlocked."
            : isLevel3
                ? "All three clockwork chapters complete! The Grandmaster's Time Vault has been synchronized and conquered."
                : "You navigated the clockmaker's attic and reached the Exit Door.";

    spawnVictoryCelebration(isLevel3);

    showHudStatusBanner(
        isLevel1
            ? "LEVEL 1 VICTORY! Level 2 unlocked."
            : isLevel2
                ? "LEVEL 2 VICTORY! Level 3 unlocked."
                : isLevel3
                    ? "YOU HAVE MASTERED THE CUCKOO METRONOME!"
                    : "SUCCESS! You reached the attic exit door.",
        "success",
        0
    );
    showHudModal("success", eyebrow, title, message);
}

function triggerLevelFailure(reason) {
    if (state.levelOutcome !== null) {
        return;
    }

    state.levelOutcome = "failure";
    state.isPaused = true;
    clearInputKeys();
    updatePauseButtonUI();

    if (state.ui.hudObjective) {
        state.ui.hudObjective.textContent = "Failed — Restart to Retry";
    }

    playTone(196, 0.16, "sawtooth", 0.05, 0);
    playTone(146.83, 0.24, "sawtooth", 0.05, 0.14);

    showHudStatusBanner(`FAILURE! ${reason}`, "failure", 0);
    showHudModal(
        "failure",
        "RHYTHM BROKEN",
        "Failure",
        `${reason} Press Restart to try again.`
    );
}

function restoreAtCheckpointOrFail(reason) {
    if (state.activeLevel === 3 && state.activeCheckpoint) {
        const cp = state.activeCheckpoint;
        state.player.x = cp.respawnX;
        state.player.y = cp.respawnY;
        state.player.vx = 0;
        state.player.vy = 0;
        state.player.onGround = true;
        state.player.standingPlatformId = null;
        detectGround(state.player);
        state.player.onGround = true;
        clearInputKeys();
        playCuckooChime();
        spawnLandingPuffs(cp.respawnX + 16, cp.respawnY + 56, 8, "245, 212, 134");
        showHudStatusBanner(
            `Restored at ${cp.label}!`,
            "info",
            1.9
        );
        return;
    }

    triggerLevelFailure(reason);
}

function checkLevelObjectivesAndHazards(dt = 0) {
    if (isMultiMechanismLevel() && state.level1Objectives.exitWarnCooldown > 0 && dt > 0) {
        state.level1Objectives.exitWarnCooldown = Math.max(
            0,
            state.level1Objectives.exitWarnCooldown - dt
        );
    }

    if (aabbOverlaps(state.player, getActiveExitDoor())) {
        if (state.activeLevel === 1 && !areLevel1PreExitObjectivesComplete()) {
            if (state.level1Objectives.exitWarnCooldown <= 0) {
                state.level1Objectives.exitWarnCooldown = 2.0;
                playTone(240, 0.07, "triangle", 0.04);
                showHudStatusBanner(
                    `Exit locked — ${getNextLevel1ObjectiveLabel()}`,
                    "info",
                    2.0
                );
            }
        } else if (state.activeLevel === 2 && !isLevelExitUnlocked()) {
            if (state.level1Objectives.exitWarnCooldown <= 0) {
                state.level1Objectives.exitWarnCooldown = 2.0;
                const tuned = getRepositionedMechanismCount();
                playTone(240, 0.07, "triangle", 0.04);
                showHudStatusBanner(
                    `Exit locked — reposition ${2 - tuned} more mechanism weight(s)!`,
                    "info",
                    2.0
                );
            }
        } else if (state.activeLevel === 3 && !isLevelExitUnlocked()) {
            if (state.level1Objectives.exitWarnCooldown <= 0) {
                state.level1Objectives.exitWarnCooldown = 2.0;
                const tuned = getRepositionedMechanismCount();
                const synced = areLevel3PlatformsSynchronized();
                playTone(240, 0.07, "triangle", 0.04);
                const msg =
                    tuned < 3
                        ? `Vault locked — tune all 3 mechanisms (${tuned}/3)!`
                        : !synced
                            ? "Vault locked — set Mech B & Mech C to the same node to synchronize platforms!"
                            : "Vault locked!";
                showHudStatusBanner(msg, "info", 2.2);
            }
        } else {
            triggerLevelSuccess();
            return;
        }
    }

    if (state.player.y > WORLD.height) {
        restoreAtCheckpointOrFail("You fell out of the attic.");
        return;
    }

    for (const p of getActivePendulums()) {
        const angle = getPendulumAngle(p);
        const bobX = p.pivotX + Math.sin(angle) * p.length;
        const bobY = p.pivotY + Math.cos(angle) * p.length;
        if (circleOverlapsRect(bobX, bobY, p.bobRadius * 0.8, state.player)) {
            restoreAtCheckpointOrFail("Struck by a swinging pendulum.");
            return;
        }
    }
}

function restartLevel() {
    openLevel(state.activeLevel, true);
    showHudStatusBanner("Level restarted — reach the Exit Door!", "info", 2.2);
}

function updateMetronome(dt) {
    const mechIds = isMultiMechanismLevel()
        ? CONFIG.metronome.mechanismOrder
        : ["mechA"];

    for (const mechId of mechIds) {
        const mech = getMechanismState(mechId);
        const nodes = getActiveWeightNodes(mechId);
        const isDraggingThis =
            state.metronome.isDragging &&
            (!isMultiMechanismLevel() || state.metronome.draggingMechId === mechId);

        if (isDraggingThis) {
            mech.weightRatio = clampWeightRatio(mech.weightRatio, mechId);
        } else {
            const targetNode =
                nodes[mech.activeNodeIndex] || nodes[getDefaultWeightNodeIndex(mechId)];
            const ratioStep = Math.min(1, dt * 10);
            const nextRatio = mech.weightRatio + (targetNode.ratio - mech.weightRatio) * ratioStep;
            mech.weightRatio = clampWeightRatio(nextRatio, mechId);
        }

        mech.currentBpm = computeBpmFromWeightRatio(mech.weightRatio, mechId);

        const prevPhase = mech.phase;
        const angularSpeed = (mech.currentBpm / 60) * Math.PI;
        mech.phase += angularSpeed * dt;

        // Tick audio follows the active selected mechanism to stay clean in multi-pendulum rooms
        if (mechId === state.activeMechanismId || !isMultiMechanismLevel()) {
            const prevSin = Math.sin(prevPhase);
            const currSin = Math.sin(mech.phase);
            if ((prevSin < 0 && currSin >= 0) || (prevSin > 0 && currSin <= 0)) {
                const isTick = prevSin < 0 && currSin >= 0;
                const mechIndex = CONFIG.metronome.mechanismOrder.indexOf(mechId);
                playPendulumTickSound(isTick, Math.max(0, mechIndex));
            }
        }
    }

    state.pendulumPhase = getMechanismState(state.activeMechanismId).phase;
    syncActiveMetronomeMirrors();
    updateSnapEffects(dt);
}

function updateCuckooObstacles(dt) {
    state.cuckooClockTime += dt;
    if (state.cuckooBlockCooldown > 0) {
        state.cuckooBlockCooldown = Math.max(0, state.cuckooBlockCooldown - dt);
    }

    for (const obs of getActiveCuckooObstacles()) {
        const obsState = getCuckooObstacleState(obs, state.cuckooClockTime);
        const prevPhase = state.cuckooLastPhases[obs.id];
        if (prevPhase && prevPhase !== obsState.phase && obsState.phase === "warning") {
            playCuckooWarningChime();
        }
        state.cuckooLastPhases[obs.id] = obsState.phase;
    }
}

/* -------------------------------------------------------------------------- */
/* Core Update & Render Loop                                                  */
/* -------------------------------------------------------------------------- */

function update(dt) {
    state.elapsedTime += dt;
    updateClockworkAmbience(dt);

    const targetClockXRatio =
        state.currentScreen === "menu" && state.width >= 860 ? 0.31 : 0.5;
    state.clockCenterXRatio +=
        (targetClockXRatio - state.clockCenterXRatio) * Math.min(1, dt * 7);

    if (state.currentScreen === "level") {
        if (state.statusBannerTimer > 0) {
            state.statusBannerTimer = Math.max(0, state.statusBannerTimer - dt);
            if (state.statusBannerTimer === 0 && state.levelOutcome === null) {
                hideHudStatusBanner();
            }
        }

        if (!state.isPaused && state.levelOutcome === null) {
            if (getActiveLevelConfig().cuckooObstaclesActive) {
                updateCuckooObstacles(dt);
            }
            updateMetronome(dt);
            updateMovingPlatforms(dt);

            const tempoGearScale = clamp(
                getMechanismState(state.activeMechanismId).currentBpm / 72,
                0.7,
                1.9
            );
            for (const gear of state.levelGears) {
                gear.rotation += gear.speed * tempoGearScale * dt;
            }

            updatePlayer(dt);
            updateLevel1ObjectiveProgress(dt);
            updateLevel3ObjectiveProgress(dt);
            checkLevelObjectivesAndHazards(dt);
        }

        if (state.levelOutcome === "success") {
            updateVictoryCelebration(dt);
        }

        updateHudTelemetry();
    } else {
        state.pendulumPhase += 2.05 * dt;
    }

    if (state.screenTransitionAlpha > 0) {
        state.screenTransitionAlpha = Math.max(0, state.screenTransitionAlpha - dt * 1.9);
    }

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

    if (state.currentScreen === "level") {
        renderAtticLevel(ctx);
        if (state.levelOutcome === "success") {
            drawVictoryCelebration(ctx);
        }
        if (state.screenTransitionAlpha > 0) {
            ctx.fillStyle = `rgba(10, 7, 5, ${state.screenTransitionAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, width, height);
        }
        return;
    }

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
    if (state.screenTransitionAlpha > 0) {
        ctx.fillStyle = `rgba(10, 7, 5, ${state.screenTransitionAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
    }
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

function isLevelUnlocked(levelNumber) {
    return Boolean(CONFIG.levels[levelNumber] && state.progress.unlockedLevels[levelNumber]);
}

function isLevelCompleted(levelNumber) {
    return Boolean(CONFIG.levels[levelNumber] && state.progress.completedLevels[levelNumber]);
}

function syncProgressToConfig() {
    for (const levelId of [1, 2, 3]) {
        if (CONFIG.levels[levelId]) {
            CONFIG.levels[levelId].unlocked =
                levelId === 1 ? true : Boolean(state.progress.unlockedLevels[levelId]);
        }
    }
}

function saveProgress() {
    try {
        window.localStorage.setItem(
            CONFIG.progressStorageKey,
            JSON.stringify(state.progress)
        );
    } catch (_err) {
        // Ignore storage quota / privacy mode errors cleanly
    }
}

function loadProgress() {
    let completed1 = false;
    let completed2 = false;
    let completed3 = false;

    try {
        const raw = window.localStorage.getItem(CONFIG.progressStorageKey);
        if (raw) {
            const parsed = JSON.parse(raw);
            completed1 = Boolean(parsed && parsed.completedLevels && parsed.completedLevels[1]);
            completed2 = Boolean(parsed && parsed.completedLevels && parsed.completedLevels[2]);
            completed3 = Boolean(parsed && parsed.completedLevels && parsed.completedLevels[3]);
        }
    } catch (_err) {
        completed1 = false;
        completed2 = false;
        completed3 = false;
    }

    const validCompleted2 = completed1 && completed2;
    const validCompleted3 = validCompleted2 && completed3;

    state.progress.completedLevels = {
        1: completed1,
        2: validCompleted2,
        3: validCompleted3
    };
    state.progress.unlockedLevels = {
        1: true,
        2: completed1,
        3: validCompleted2
    };
    syncProgressToConfig();
}

function markLevelCompleted(levelNumber) {
    if (!CONFIG.levels[levelNumber]) {
        return;
    }
    state.progress.completedLevels[levelNumber] = true;
    state.progress.unlockedLevels[1] = true;
    if (levelNumber === 1) {
        state.progress.unlockedLevels[2] = true;
    } else if (levelNumber === 2) {
        state.progress.unlockedLevels[2] = true;
        state.progress.unlockedLevels[3] = true;
    }
    syncProgressToConfig();
    saveProgress();
    renderLevelSelectionUI();
}

function renderLevelSelectionUI() {
    for (const levelId of [1, 2, 3]) {
        const unlocked = isLevelUnlocked(levelId);
        const completed = isLevelCompleted(levelId);
        const card = document.getElementById(`level-card-${levelId}`);
        const statePill = document.getElementById(`level-state-${levelId}`);
        const completionText = document.getElementById(`level-completion-${levelId}`);
        const actionBtn = document.getElementById(`btn-play-level-${levelId}`);

        if (card) {
            card.classList.toggle("is-unlocked", unlocked);
            card.classList.toggle("is-locked", !unlocked);
            card.classList.toggle("is-completed", completed);
            card.setAttribute("aria-disabled", String(!unlocked));
        }

        if (statePill) {
            statePill.classList.remove("is-unlocked", "is-locked", "is-completed");
            if (!unlocked) {
                statePill.textContent = "LOCKED";
                statePill.classList.add("is-locked");
            } else if (completed) {
                statePill.textContent = "COMPLETED";
                statePill.classList.add("is-completed");
            } else {
                statePill.textContent = "UNLOCKED";
                statePill.classList.add("is-unlocked");
            }
        }

        if (completionText) {
            if (!unlocked) {
                completionText.textContent = `Completion: Complete Level ${levelId - 1} to Unlock`;
            } else if (completed) {
                completionText.textContent = "Completion: Completed ✓";
            } else {
                completionText.textContent = "Completion: Not Completed";
            }
        }

        if (actionBtn) {
            actionBtn.disabled = !unlocked;
            actionBtn.setAttribute("aria-disabled", String(!unlocked));
            actionBtn.classList.toggle("menu-btn-primary", unlocked);

            const ornament = actionBtn.querySelector(".btn-ornament");
            const label = actionBtn.querySelector(".btn-label");
            if (!unlocked) {
                if (ornament) ornament.textContent = "\uD83D\uDD12";
                if (label) label.textContent = "Locked";
            } else if (completed) {
                if (ornament) ornament.textContent = "\u21BB";
                if (label) label.textContent = `Replay Level ${levelId}`;
            } else {
                if (ornament) ornament.textContent = "\u25B6";
                if (label) label.textContent = `Play Level ${levelId}`;
            }
        }
    }
}

function showScreen(screenName) {
    if (!state.ui.screens[screenName]) {
        return;
    }

    if (screenName !== "level") {
        clearInputKeys();
        state.isPaused = false;
        state.levelOutcome = null;
        state.victoryParticles = [];
        state.victoryRings = [];
        state.metronome.isDragging = false;
        state.metronome.draggingMechId = null;
        state.metronome.hoveredMechId = null;
        state.metronome.hoveredNodeIndex = -1;
        state.metronome.hoveredWeight = false;
        if (state.canvas) {
            state.canvas.classList.remove("is-pointer", "is-grabbing");
        }
        hideHudModal();
        hideHudStatusBanner();
        updatePauseButtonUI();
    }

    if (screenName === "levels") {
        renderLevelSelectionUI();
    }

    if (state.currentScreen !== screenName) {
        state.screenTransitionAlpha = screenName === "level" || state.currentScreen === "level" ? 0.55 : 0.24;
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
    const volumePct = Math.round(clamp(state.masterVolume, 0, 1) * 100);

    if (state.ui.btnSound) {
        state.ui.btnSound.setAttribute("aria-pressed", String(isOn));
    }

    if (state.ui.soundStatus) {
        state.ui.soundStatus.textContent = isOn ? "UNMUTED" : "MUTED";
        state.ui.soundStatus.classList.toggle("is-on", isOn);
        state.ui.soundStatus.classList.toggle("is-off", !isOn);
    }

    if (state.ui.btnHudSound) {
        state.ui.btnHudSound.textContent = isOn ? "Mute" : "Unmute";
        state.ui.btnHudSound.setAttribute("aria-pressed", String(!isOn));
        state.ui.btnHudSound.classList.toggle("is-active-toggle", !isOn);
    }

    if (state.ui.sliderMasterVolume) {
        state.ui.sliderMasterVolume.value = String(volumePct);
    }
    if (state.ui.menuVolumeValue) {
        state.ui.menuVolumeValue.textContent = isOn ? `${volumePct}%` : "Muted";
    }
    if (state.ui.sliderHudVolume) {
        state.ui.sliderHudVolume.value = String(volumePct);
    }
    if (state.ui.hudVolumeValue) {
        state.ui.hudVolumeValue.textContent = isOn ? `${volumePct}%` : "Mute";
    }
}

function setMasterVolume(normalizedVolume, fromGesture = false) {
    state.masterVolume = clamp(normalizedVolume, 0, 1);
    if (state.masterVolume > 0 && !state.soundEnabled && fromGesture) {
        state.soundEnabled = true;
    }
    if (fromGesture) {
        unlockAudioFromGesture();
    }
    applyMasterGain();
    updateSoundUI();
    saveAudioSettings();
}

function muteSound() {
    if (!state.soundEnabled) {
        return;
    }
    state.soundEnabled = false;
    applyMasterGain();
    updateSoundUI();
    saveAudioSettings();
}

function unmuteSound() {
    unlockAudioFromGesture();
    state.soundEnabled = true;
    if (state.masterVolume <= 0) {
        state.masterVolume = 0.5;
    }
    applyMasterGain();
    updateSoundUI();
    saveAudioSettings();
    playCuckooChime();
}

function toggleSound() {
    if (state.soundEnabled) {
        muteSound();
    } else {
        unmuteSound();
    }

    if (
        state.currentScreen === "level" &&
        document.activeElement &&
        typeof document.activeElement.blur === "function"
    ) {
        document.activeElement.blur();
    }
}

function openLevel(levelNumber, isRestart = false) {
    const levelConfig = CONFIG.levels[levelNumber];
    if (!levelConfig || !isLevelUnlocked(levelNumber)) {
        if (state.ui.levelFeedback) {
            state.ui.levelFeedback.textContent =
                levelNumber === 2
                    ? "Level 2 is locked! Complete Level 1 (The Clockmaker's Attic) first to unlock it."
                    : levelNumber === 3
                        ? "Level 3 is locked! Complete Level 2 (The Unsynchronized Clockwork) first to unlock it."
                        : "This level is locked or unavailable.";
        }
        playTone(220, 0.08, "sawtooth", 0.03);
        return;
    }

    state.activeLevel = levelConfig.id;
    state.pendulumPhase = 0;
    state.isPaused = false;
    state.levelOutcome = null;
    if (!isRestart) {
        state.objectivesPanelVisible = true;
    }
    applyRoomFrictionProfile(levelConfig.frictionMode);
    resetLevelEntities();
    hideHudModal();
    hideHudStatusBanner();
    updatePauseButtonUI();

    if (state.ui.screens.level) {
        state.ui.screens.level.setAttribute(
            "aria-label",
            `Level ${levelConfig.id}: ${levelConfig.title}`
        );
    }
    if (state.ui.hudLevelNumber) {
        state.ui.hudLevelNumber.textContent = String(levelConfig.id);
    }
    if (state.ui.hudLevelTitle) {
        state.ui.hudLevelTitle.textContent = levelConfig.title;
    }
    if (state.ui.hudObjective) {
        state.ui.hudObjective.textContent =
            levelConfig.id === 1 ? getNextLevel1ObjectiveLabel() : levelConfig.objective;
    }
    if (state.ui.hudLevelBpm) {
        state.ui.hudLevelBpm.textContent = `${Math.round(state.metronome.currentBpm)} BPM`;
    }

    updateLevel1ObjectivesUI();
    updateHudTelemetry();

    if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
    }

    if (isRestart) {
        playMenuClickSound();
    } else {
        playCuckooChime();
    }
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
        return;
    }

    if (state.currentScreen === "level") {
        if (
            document.activeElement &&
            (document.activeElement.type === "range" ||
                document.activeElement.tagName === "BUTTON") &&
            !state.isPaused &&
            state.levelOutcome === null &&
            typeof document.activeElement.blur === "function"
        ) {
            document.activeElement.blur();
        }
        if ((event.key === "p" || event.key === "P") && !event.repeat) {
            togglePause();
            return;
        }

        if ((event.key === "r" || event.key === "R") && !event.repeat) {
            restartLevel();
            return;
        }

        if (state.isPaused || state.levelOutcome !== null) {
            return;
        }

        if ((event.key === "1") && !event.repeat) {
            selectWeightNode(0);
            return;
        }

        if ((event.key === "2") && !event.repeat) {
            selectWeightNode(1);
            return;
        }

        if ((event.key === "3") && !event.repeat) {
            selectWeightNode(2);
            return;
        }

        if ((event.key === "ArrowUp" || event.key === "w" || event.key === "W") && !event.repeat) {
            event.preventDefault();
            stepWeightNode(-1);
            return;
        }

        if ((event.key === "ArrowDown" || event.key === "s" || event.key === "S") && !event.repeat) {
            event.preventDefault();
            stepWeightNode(1);
            return;
        }

        if ((event.key === "e" || event.key === "E") && !event.repeat) {
            toggleWeightNode();
            return;
        }

        if ((event.key === "q" || event.key === "Q") && !event.repeat) {
            cycleMechanism();
            return;
        }

        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
            event.preventDefault();
            state.keys.left = true;
        } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
            event.preventDefault();
            state.keys.right = true;
        } else if (event.code === "Space" || event.key === " ") {
            event.preventDefault();
            if (!event.repeat && !state.keys.jumpHeld) {
                state.keys.jumpQueued = true;
            }
            state.keys.jumpHeld = true;
        }
    }
}

function handleKeyUp(event) {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        state.keys.left = false;
    } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        state.keys.right = false;
    } else if (event.code === "Space" || event.key === " ") {
        state.keys.jumpHeld = false;
        state.keys.jumpQueued = false;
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
    state.ui.sliderMasterVolume = document.getElementById("slider-master-volume");
    state.ui.menuVolumeValue = document.getElementById("menu-volume-value");
    state.ui.btnLevelsBack = document.getElementById("btn-levels-back");
    state.ui.btnInstructionsBack = document.getElementById("btn-instructions-back");
    state.ui.btnLevelBack = document.getElementById("btn-level-back");
    state.ui.btnHudSound = document.getElementById("btn-hud-sound");
    state.ui.sliderHudVolume = document.getElementById("slider-hud-volume");
    state.ui.hudVolumeValue = document.getElementById("hud-volume-value");
    state.ui.btnPause = document.getElementById("btn-pause");
    state.ui.btnRestart = document.getElementById("btn-restart");
    state.ui.btnMechSelect = document.getElementById("btn-mech-select");
    state.ui.btnWeightNode = document.getElementById("btn-weight-node");
    state.ui.btnResume = document.getElementById("btn-resume");
    state.ui.btnNextLevel = document.getElementById("btn-next-level");
    state.ui.btnPlayAgain = document.getElementById("btn-play-again");
    state.ui.btnOverlayRestart = document.getElementById("btn-overlay-restart");
    state.ui.btnOverlayMenu = document.getElementById("btn-overlay-menu");
    state.ui.hudLevelNumber = document.getElementById("hud-level-number");
    state.ui.hudLevelTitle = document.getElementById("hud-level-title");
    state.ui.hudObjective = document.getElementById("hud-objective");
    state.ui.hudTempoDot = document.getElementById("hud-tempo-dot");
    state.ui.hudLevelBpm = document.getElementById("hud-level-bpm");
    state.ui.hudWeightLabel = document.getElementById("hud-weight-label");
    state.ui.hudFriction = document.getElementById("hud-friction");
    state.ui.hudObjectivesPanel = document.getElementById("hud-objectives-panel");
    state.ui.hudObjectivesTitle = document.getElementById("hud-objectives-title");
    state.ui.hudObjectivesProgress = document.getElementById("hud-objectives-progress");
    state.ui.btnHideObjectives = document.getElementById("btn-hide-objectives");
    state.ui.btnShowObjectives = document.getElementById("btn-show-objectives");
    state.ui.objectivesListLevel1 = document.getElementById("objectives-list-level1");
    state.ui.objectivesListLevel3 = document.getElementById("objectives-list-level3");
    state.ui.obj3Items = Array.from({ length: 10 }, (_, idx) =>
        document.getElementById(`obj3-${idx + 1}`)
    );
    state.ui.objPendulum = document.getElementById("obj-pendulum");
    state.ui.objNodes = document.getElementById("obj-nodes");
    state.ui.objPlatforms = document.getElementById("obj-platforms");
    state.ui.objFriction = document.getElementById("obj-friction");
    state.ui.objExit = document.getElementById("obj-exit");
    state.ui.hudStatusBanner = document.getElementById("hud-status-banner");
    state.ui.hudOverlayModal = document.getElementById("hud-overlay-modal");
    state.ui.hudModalEyebrow = document.getElementById("hud-modal-eyebrow");
    state.ui.hudModalTitle = document.getElementById("hud-modal-title");
    state.ui.hudModalMessage = document.getElementById("hud-modal-message");
    state.ui.levelFeedback = document.getElementById("level-feedback");
    state.ui.levelCards = Array.from(document.querySelectorAll(".level-card"));
    state.ui.levelActionButtons = Array.from(document.querySelectorAll("[data-level-action]"));
    state.ui.touchLeft = document.getElementById("touch-left");
    state.ui.touchRight = document.getElementById("touch-right");
    state.ui.touchJump = document.getElementById("touch-jump");
    state.ui.touchMech = document.getElementById("touch-mech");
    state.ui.touchWeight = document.getElementById("touch-weight");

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

    for (const slider of [state.ui.sliderMasterVolume, state.ui.sliderHudVolume]) {
        if (!slider) {
            continue;
        }
        slider.addEventListener("input", (event) => {
            const pct = Number(event.target.value);
            setMasterVolume(pct / 100, true);
        });
        slider.addEventListener("change", (event) => {
            playMenuClickSound();
            if (typeof event.target.blur === "function") {
                event.target.blur();
            }
        });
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

    if (state.ui.btnPause) {
        state.ui.btnPause.addEventListener("click", togglePause);
    }

    if (state.ui.btnHideObjectives) {
        state.ui.btnHideObjectives.addEventListener("click", () => {
            playMenuClickSound();
            setObjectivesPanelVisible(false);
        });
    }

    if (state.ui.btnShowObjectives) {
        state.ui.btnShowObjectives.addEventListener("click", () => {
            playMenuClickSound();
            setObjectivesPanelVisible(true);
        });
    }

    if (state.ui.btnRestart) {
        state.ui.btnRestart.addEventListener("click", () => {
            playMenuClickSound();
            restartLevel();
        });
    }

    if (state.ui.btnMechSelect) {
        state.ui.btnMechSelect.addEventListener("click", () => {
            playMenuClickSound();
            cycleMechanism();
        });
    }

    if (state.ui.btnWeightNode) {
        state.ui.btnWeightNode.addEventListener("click", () => {
            playMenuClickSound();
            toggleWeightNode();
        });
    }

    if (state.ui.btnResume) {
        state.ui.btnResume.addEventListener("click", resumeGame);
    }

    if (state.ui.btnNextLevel) {
        state.ui.btnNextLevel.addEventListener("click", () => {
            playMenuClickSound();
            openLevel(state.activeLevel + 1);
        });
    }

    if (state.ui.btnPlayAgain) {
        state.ui.btnPlayAgain.addEventListener("click", () => {
            playMenuClickSound();
            openLevel(1);
        });
    }

    if (state.ui.btnOverlayRestart) {
        state.ui.btnOverlayRestart.addEventListener("click", () => {
            playMenuClickSound();
            restartLevel();
        });
    }

    if (state.ui.btnOverlayMenu) {
        state.ui.btnOverlayMenu.addEventListener("click", () => {
            playMenuClickSound();
            showScreen("menu");
        });
    }

    for (const btn of state.ui.levelActionButtons) {
        btn.addEventListener("click", (event) => {
            event.stopPropagation();
            const levelNumber = Number(btn.dataset.levelAction);
            openLevel(levelNumber);
        });
    }

    for (const card of state.ui.levelCards) {
        card.addEventListener("click", () => {
            const levelNumber = Number(card.dataset.level);
            if (!isLevelUnlocked(levelNumber)) {
                openLevel(levelNumber);
            }
        });
    }

    const bindTouchHold = (btn, keyName) => {
        if (!btn) {
            return;
        }
        const press = (event) => {
            if (event.cancelable) {
                event.preventDefault();
            }
            unlockAudioFromGesture();
            if (state.currentScreen === "level" && !state.isPaused && state.levelOutcome === null) {
                state.keys[keyName] = true;
                btn.classList.add("is-pressed");
            }
        };
        const release = (event) => {
            if (event && event.cancelable) {
                event.preventDefault();
            }
            state.keys[keyName] = false;
            btn.classList.remove("is-pressed");
        };
        btn.addEventListener("touchstart", press, { passive: false });
        btn.addEventListener("touchend", release, { passive: false });
        btn.addEventListener("touchcancel", release, { passive: false });
        btn.addEventListener("mousedown", press);
        btn.addEventListener("mouseup", release);
        btn.addEventListener("mouseleave", release);
    };

    bindTouchHold(state.ui.touchLeft, "left");
    bindTouchHold(state.ui.touchRight, "right");

    if (state.ui.touchJump) {
        const triggerTouchJump = (event) => {
            if (event.cancelable) {
                event.preventDefault();
            }
            unlockAudioFromGesture();
            if (
                state.currentScreen === "level" &&
                !state.isPaused &&
                state.levelOutcome === null &&
                !state.keys.jumpHeld
            ) {
                state.keys.jumpQueued = true;
                state.keys.jumpHeld = true;
                state.ui.touchJump.classList.add("is-pressed");
            }
        };
        const releaseTouchJump = (event) => {
            if (event && event.cancelable) {
                event.preventDefault();
            }
            state.keys.jumpHeld = false;
            state.keys.jumpQueued = false;
            state.ui.touchJump.classList.remove("is-pressed");
        };
        state.ui.touchJump.addEventListener("touchstart", triggerTouchJump, { passive: false });
        state.ui.touchJump.addEventListener("touchend", releaseTouchJump, { passive: false });
        state.ui.touchJump.addEventListener("touchcancel", releaseTouchJump, { passive: false });
        state.ui.touchJump.addEventListener("mousedown", triggerTouchJump);
        state.ui.touchJump.addEventListener("mouseup", releaseTouchJump);
        state.ui.touchJump.addEventListener("mouseleave", releaseTouchJump);
    }

    if (state.ui.touchMech) {
        state.ui.touchMech.addEventListener("click", () => {
            playMenuClickSound();
            cycleMechanism();
        });
    }

    if (state.ui.touchWeight) {
        state.ui.touchWeight.addEventListener("click", () => {
            playMenuClickSound();
            toggleWeightNode();
        });
    }

    renderLevelSelectionUI();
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
        applyMasterGain();
        if (state.audioCtx && state.audioCtx.state === "running") {
            state.audioCtx.suspend().catch(() => { });
        }
        stopLoop();
    } else {
        if (state.audioCtx && state.audioUnlocked && state.soundEnabled) {
            state.audioCtx
                .resume()
                .then(() => applyMasterGain())
                .catch(() => { });
        }
        startLoop();
    }
}

function beginWeightDragAtClient(clientX, clientY) {
    if (state.currentScreen !== "level" || state.isPaused || state.levelOutcome !== null) {
        return false;
    }

    const worldPos = screenToWorld(clientX, clientY);
    const hit = findHoveredMechanismAndNode(worldPos.x, worldPos.y);

    if (hit.mechId && (hit.nodeIndex !== -1 || hit.onWeight)) {
        const mechId = isMultiMechanismLevel() ? hit.mechId : "mechA";
        if (isMultiMechanismLevel() && state.activeMechanismId !== mechId) {
            state.activeMechanismId = mechId;
        }
        const mech = getMechanismState(mechId);
        const mechDef = getMechanismDef(mechId);

        state.metronome.isDragging = true;
        state.metronome.draggingMechId = mechId;
        mech.weightRatio = projectPointerToRodRatio(worldPos.x, worldPos.y, mechId);
        mech.activeNodeIndex = nearestWeightNode(mech.weightRatio, mechId);
        if (mech.activeNodeIndex !== mechDef.defaultNodeIndex) {
            mech.repositioned = true;
        }
        syncActiveMetronomeMirrors();
        updateWeightNodeUI();
        if (state.canvas) {
            state.canvas.classList.add("is-grabbing");
        }
        return true;
    }

    return false;
}

function handleCanvasPointerDown(event) {
    if (event.button !== 0) {
        return;
    }
    beginWeightDragAtClient(event.clientX, event.clientY);
}

function moveWeightDragAtClient(clientX, clientY) {
    if (state.currentScreen !== "level" || state.isPaused || state.levelOutcome !== null) {
        state.metronome.hoveredMechId = null;
        state.metronome.hoveredNodeIndex = -1;
        state.metronome.hoveredWeight = false;
        if (state.canvas) {
            state.canvas.classList.remove("is-pointer", "is-grabbing");
        }
        return;
    }

    const worldPos = screenToWorld(clientX, clientY);
    if (state.metronome.isDragging) {
        const mechId = isMultiMechanismLevel()
            ? state.metronome.draggingMechId || state.activeMechanismId
            : "mechA";
        const mech = getMechanismState(mechId);
        const clampedRatio = projectPointerToRodRatio(worldPos.x, worldPos.y, mechId);
        mech.weightRatio = clampedRatio;
        mech.activeNodeIndex = nearestWeightNode(clampedRatio, mechId);
        syncActiveMetronomeMirrors();
        updateWeightNodeUI();
        return;
    }

    const hit = findHoveredMechanismAndNode(worldPos.x, worldPos.y);
    state.metronome.hoveredMechId = hit.mechId;
    state.metronome.hoveredNodeIndex = hit.nodeIndex;
    state.metronome.hoveredWeight = hit.onWeight;
    if (state.canvas) {
        state.canvas.classList.toggle("is-pointer", hit.mechId !== null);
    }
}

function handleCanvasPointerMove(event) {
    moveWeightDragAtClient(event.clientX, event.clientY);
}

function handleCanvasTouchStart(event) {
    document.body.classList.add("has-touch");
    unlockAudioFromGesture();
    if (!event.touches || event.touches.length === 0) {
        return;
    }
    const touch = event.touches[0];
    if (beginWeightDragAtClient(touch.clientX, touch.clientY) && event.cancelable) {
        event.preventDefault();
    }
}

function handleCanvasTouchMove(event) {
    if (!state.metronome.isDragging || !event.touches || event.touches.length === 0) {
        return;
    }
    if (event.cancelable) {
        event.preventDefault();
    }
    const touch = event.touches[0];
    moveWeightDragAtClient(touch.clientX, touch.clientY);
}

function finishWeightDrag() {
    if (!state.metronome.isDragging) {
        return;
    }

    const mechId = isMultiMechanismLevel()
        ? state.metronome.draggingMechId || state.activeMechanismId
        : "mechA";
    const mech = getMechanismState(mechId);

    state.metronome.isDragging = false;
    state.metronome.draggingMechId = null;
    if (state.canvas) {
        state.canvas.classList.remove("is-grabbing");
    }

    const targetNodeId = nearestWeightNode(mech.weightRatio, mechId);
    selectWeightNode(targetNodeId, true, mechId);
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
    loadProgress();
    loadAudioSettings();
    applyRoomFrictionProfile(CONFIG.levels[1].frictionMode);
    resetLevelEntities();
    bindUI();

    window.addEventListener("pointerdown", unlockAudioFromGesture, { passive: true });
    window.addEventListener("touchstart", () => {
        document.body.classList.add("has-touch");
        unlockAudioFromGesture();
    }, { passive: true });
    window.addEventListener("keydown", unlockAudioFromGesture, { passive: true });
    canvas.addEventListener("mousedown", handleCanvasPointerDown);
    canvas.addEventListener("mousemove", handleCanvasPointerMove);
    canvas.addEventListener("touchstart", handleCanvasTouchStart, { passive: false });
    canvas.addEventListener("touchmove", handleCanvasTouchMove, { passive: false });
    window.addEventListener("touchend", finishWeightDrag);
    window.addEventListener("touchcancel", finishWeightDrag);
    window.addEventListener("mouseup", finishWeightDrag);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", () => {
        clearInputKeys();
        finishWeightDrag();
    });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    startLoop();
}

window.addEventListener("DOMContentLoaded", init);
