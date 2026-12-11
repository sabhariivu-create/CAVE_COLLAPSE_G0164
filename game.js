(() => {
  "use strict";

  const BOOT_STEPS = [
    { progress: 34, label: "Mapping the entrance", note: "Carving out the world..." },
    { progress: 68, label: "Lighting the way", note: "Waking the lantern..." },
    { progress: 100, label: "Ready to descend", note: "All systems are online." }
  ];
  const MAX_HEALTH = 3;
  const TOOL_SCORE = 100;
  const CHECKPOINT_BONUS = 250;
  const LEVEL_TWO_SURVIVAL_SECONDS = 90;
  const TIMER_WARNING_SECONDS = 30;
  const TIMER_CRITICAL_SECONDS = 10;
  const TIMER_WARNING_INTERVAL_SECONDS = 5;
  const GAME_STATE_TRANSITIONS = {
    title: ["playing"],
    playing: ["paused", "completed", "victory", "gameover", "title"],
    paused: ["playing", "title"],
    completed: ["playing", "title"],
    victory: ["playing", "title"],
    gameover: ["playing", "title"]
  };

  const CAVE_WORLD = {
    name: "CAVE ESCAPE",
    difficulty: "EASY",
    floorY: 0.84,
    minX: 0.06,
    maxX: 0.94,
    start: { x: 0.12, y: 0.84 },
    exit: { x: 0.925, y: 0.84, radiusX: 0.04, radiusY: 0.045 },
    safeZones: [
      { x: 0.06, y: 0.84, width: 0.18 },
      { x: 0.49, y: 0.84, width: 0.13 },
      { x: 0.77, y: 0.84, width: 0.12 },
      { x: 0.89, y: 0.84, width: 0.05 }
    ],
    checkpoints: [
      { x: 0.12, y: 0.84, label: "ENTRANCE" },
      { x: 0.52, y: 0.84, label: "MOSS GROTTO" },
      { x: 0.82, y: 0.84, label: "EXIT APPROACH" }
    ],
    playerHalfWidth: 0.018,
    playerHeight: 0.105,
    platforms: [
      [0.25, 0.7, 0.16, 0.055],
      [0.43, 0.57, 0.16, 0.05],
      [0.25, 0.49, 0.13, 0.045],
      [0.62, 0.45, 0.12, 0.045],
      [0.56, 0.68, 0.18, 0.055],
      [0.78, 0.56, 0.12, 0.05]
    ],
    hazards: [
      [0.33, 0.84, 0.019], [0.44, 0.84, 0.02],
      [0.72, 0.84, 0.022]
    ],
    interactables: [
      { x: 0.54, y: 0.47, radiusX: 0.11, radiusY: 0.14, label: "the wall torch" },
      { x: 0.72, y: 0.75, radiusX: 0.11, radiusY: 0.14, label: "the glowing crystal" }
    ],
    tools: [
      { id: "torch", name: "Torch", x: 0.18, y: 0.84, radiusX: 0.075, radiusY: 0.13, color: "#f4a64d" },
      { id: "rope", name: "Rope", x: 0.5, y: 0.57, radiusX: 0.08, radiusY: 0.14, color: "#c5a475" },
      { id: "pickaxe", name: "Pickaxe", x: 0.85, y: 0.84, radiusX: 0.075, radiusY: 0.13, color: "#b9d1c8" }
    ],
    collapseZones: [
      { x: 0.38, ceilingY: 0.13, impactY: 0.7, radiusX: 0.023, radiusY: 0.026, triggerRadius: 0.17, triggerHeight: 0.12, warningDuration: 1.25, fallSpeed: 1.25, cooldown: 5.2 },
      { x: 0.66, ceilingY: 0.1, impactY: 0.45, radiusX: 0.022, radiusY: 0.024, triggerRadius: 0.15, triggerHeight: 0.19, warningDuration: 1.05, fallSpeed: 1.5, cooldown: 4.4 },
      { x: 0.84, ceilingY: 0.11, impactY: 0.56, radiusX: 0.024, radiusY: 0.026, triggerRadius: 0.14, triggerHeight: 0.18, warningDuration: 0.95, fallSpeed: 1.65, cooldown: 3.8 }
    ]
  };

  const FINAL_COLLAPSE_WORLD = {
    name: "FINAL COLLAPSE",
    difficulty: "HARD",
    floorY: 0.88,
    minX: 0.045,
    maxX: 0.955,
    start: { x: 0.08, y: 0.88 },
    exit: { x: 0.94, y: 0.88, radiusX: 0.038, radiusY: 0.045 },
    safeZones: [
      { x: 0.045, y: 0.88, width: 0.11 },
      { x: 0.43, y: 0.88, width: 0.12 },
      { x: 0.77, y: 0.88, width: 0.1 }
    ],
    checkpoints: [
      { x: 0.08, y: 0.88, label: "RIFT ENTRY" },
      { x: 0.49, y: 0.88, label: "SHATTERED BRIDGE" },
      { x: 0.79, y: 0.88, label: "CORE APPROACH" }
    ],
    playerHalfWidth: 0.018,
    playerHeight: 0.105,
    platforms: [
      [0.16, 0.73, 0.105, 0.028],
      [0.39, 0.54, 0.08, 0.026],
      [0.72, 0.51, 0.08, 0.026],
      [0.85, 0.7, 0.055, 0.026]
    ],
    movingPlatforms: [
      { id: "western-lift", x: 0.29, y: 0.62, width: 0.09, height: 0.025, amplitudeX: 0.035, amplitudeY: 0.025, speed: 1.1, phase: 0 },
      { id: "eastern-lift", x: 0.62, y: 0.63, width: 0.09, height: 0.025, amplitudeX: 0.035, amplitudeY: 0.035, speed: 1.45, phase: 1.4 }
    ],
    collapsingPlatforms: [
      { id: "fracture-ledge", platformIndex: 1, warningDuration: 1.05, fallSpeed: 2.7, recovery: 2.2 },
      { id: "shatter-shelf", platformIndex: 2, warningDuration: 1.05, fallSpeed: 2.9, recovery: 2.2 }
    ],
    movingObstacles: [
      { id: "west-roller", minX: 0.19, maxX: 0.28, y: 0.85, radiusX: 0.018, radiusY: 0.027, speed: 0.22, warningDuration: 0.85, initialDelay: 0 },
      { id: "rift-roller", minX: 0.6, maxX: 0.64, y: 0.85, radiusX: 0.018, radiusY: 0.027, speed: 0.16, warningDuration: 0.85, initialDelay: 0.45 }
    ],
    survivalItems: [
      { id: "medkit", name: "Field Medkit", x: 0.21, y: 0.73, radiusX: 0.06, radiusY: 0.12, color: "#f2737a" },
      { id: "air-filter", name: "Air Filter", x: 0.43, y: 0.54, radiusX: 0.06, radiusY: 0.12, color: "#6bcfe2" },
      { id: "emergency-flare", name: "Emergency Flare", x: 0.62, y: 0.63, radiusX: 0.075, radiusY: 0.13, color: "#ff934d" },
      { id: "crystal-cell", name: "Crystal Cell", x: 0.76, y: 0.51, radiusX: 0.06, radiusY: 0.12, color: "#bc94ff" },
      { id: "signal-beacon", name: "Signal Beacon", x: 0.875, y: 0.7, radiusX: 0.06, radiusY: 0.12, color: "#a5f278" }
    ],
    hazards: [
      [0.33, 0.88, 0.021], [0.57, 0.88, 0.022],
      [0.71, 0.88, 0.024], [0.86, 0.88, 0.021]
    ],
    collapseZones: [
      { x: 0.44, ceilingY: 0.12, impactY: 0.54, radiusX: 0.024, radiusY: 0.027, triggerRadius: 0.14, triggerHeight: 0.22, warningDuration: 0.9, fallSpeed: 2.2, cooldown: 2.5 },
      { x: 0.68, ceilingY: 0.08, impactY: 0.51, radiusX: 0.023, radiusY: 0.026, triggerRadius: 0.14, triggerHeight: 0.23, warningDuration: 0.85, fallSpeed: 2.4, cooldown: 2.2 },
      { x: 0.84, ceilingY: 0.1, impactY: 0.7, radiusX: 0.025, radiusY: 0.028, triggerRadius: 0.12, triggerHeight: 0.18, warningDuration: 0.8, fallSpeed: 2.6, cooldown: 2 }
    ]
  };

  const CRYSTAL_CAVERNS_WORLD = {
    name: "THE CRYSTAL CAVERNS",
    difficulty: "ADVANCED",
    objective: "Charge the ancient portal with four crystal cores.",
    itemLabel: "crystal cores",
    exitLabel: "Reach the crystal portal and press E.",
    exitType: "portal",
    theme: { background: "#111b2b", mid: "#263c56", glow: "#58c9e8", floor: "#26364a" },
    floorY: 0.89,
    minX: 0.045,
    maxX: 0.955,
    start: { x: 0.08, y: 0.89 },
    exit: { x: 0.93, y: 0.89, radiusX: 0.04, radiusY: 0.05 },
    safeZones: [{ x: 0.045, y: 0.89, width: 0.12 }, { x: 0.43, y: 0.89, width: 0.1 }, { x: 0.78, y: 0.89, width: 0.1 }],
    checkpoints: [{ x: 0.08, y: 0.89, label: "GEMFALL ENTRY" }, { x: 0.48, y: 0.89, label: "SHARD BRIDGE" }, { x: 0.81, y: 0.89, label: "PORTAL RIDGE" }],
    playerHalfWidth: 0.018,
    playerHeight: 0.105,
    platforms: [[0.17, 0.73, 0.11, 0.03], [0.39, 0.59, 0.1, 0.028], [0.62, 0.68, 0.1, 0.028], [0.79, 0.54, 0.09, 0.028]],
    movingPlatforms: [
      { id: "shard-drift", x: 0.3, y: 0.68, width: 0.085, height: 0.026, amplitudeX: 0.045, amplitudeY: 0.035, speed: 1.25, phase: 0.5 },
      { id: "geode-lift", x: 0.72, y: 0.62, width: 0.08, height: 0.026, amplitudeX: 0.025, amplitudeY: 0.055, speed: 1.5, phase: 2 }
    ],
    collapsingPlatforms: [{ id: "glass-ledge", platformIndex: 1, warningDuration: 0.9, fallSpeed: 3, recovery: 1.8 }],
    movingObstacles: [{ id: "crystal-wheel", minX: 0.52, maxX: 0.61, y: 0.86, radiusX: 0.02, radiusY: 0.03, speed: 0.24, warningDuration: 0.7, initialDelay: 0.4 }],
    survivalItems: [
      { id: "geode-core-a", name: "Azure Core", x: 0.22, y: 0.73, radiusX: 0.07, radiusY: 0.16, color: "#61d9f3" },
      { id: "geode-core-b", name: "Violet Core", x: 0.35, y: 0.68, radiusX: 0.07, radiusY: 0.17, color: "#bd8cff" },
      { id: "geode-core-c", name: "Rose Core", x: 0.67, y: 0.68, radiusX: 0.07, radiusY: 0.17, color: "#ff83c4" },
      { id: "geode-core-d", name: "Sunstone Core", x: 0.83, y: 0.54, radiusX: 0.07, radiusY: 0.18, color: "#ffd26e" }
    ],
    hazards: [[0.27, 0.89, 0.025], [0.49, 0.89, 0.028], [0.74, 0.89, 0.03]],
    collapseZones: [
      { x: 0.43, ceilingY: 0.08, impactY: 0.59, radiusX: 0.025, radiusY: 0.028, triggerRadius: 0.14, triggerHeight: 0.23, warningDuration: 0.85, fallSpeed: 2.3, cooldown: 2.7 },
      { x: 0.76, ceilingY: 0.06, impactY: 0.54, radiusX: 0.025, radiusY: 0.028, triggerRadius: 0.14, triggerHeight: 0.24, warningDuration: 0.8, fallSpeed: 2.5, cooldown: 2.4 }
    ]
  };

  const LAVA_CHAMBER_WORLD = {
    name: "THE LAVA CHAMBER",
    difficulty: "EXPERT",
    objective: "Recover four heat-shield tools and open the magma gate.",
    itemLabel: "heat-shield tools",
    exitLabel: "Reach the magma gate and press E.",
    exitType: "gate",
    theme: { background: "#241317", mid: "#54241d", glow: "#ff7138", floor: "#40201a" },
    floorY: 0.89,
    minX: 0.045,
    maxX: 0.955,
    start: { x: 0.08, y: 0.89 },
    exit: { x: 0.93, y: 0.89, radiusX: 0.04, radiusY: 0.05 },
    safeZones: [{ x: 0.045, y: 0.89, width: 0.1 }, { x: 0.42, y: 0.89, width: 0.09 }, { x: 0.77, y: 0.89, width: 0.09 }],
    checkpoints: [{ x: 0.08, y: 0.89, label: "ASH LANDING" }, { x: 0.46, y: 0.89, label: "BASALT SPINE" }, { x: 0.81, y: 0.89, label: "MAGMA GATE" }],
    playerHalfWidth: 0.018,
    playerHeight: 0.105,
    platforms: [[0.18, 0.69, 0.09, 0.027], [0.37, 0.57, 0.085, 0.027], [0.58, 0.67, 0.09, 0.027], [0.78, 0.55, 0.09, 0.027]],
    movingPlatforms: [
      { id: "basalt-drifter", x: 0.29, y: 0.69, width: 0.075, height: 0.025, amplitudeX: 0.035, amplitudeY: 0.035, speed: 1.55, phase: 1 },
      { id: "magma-step", x: 0.69, y: 0.64, width: 0.075, height: 0.025, amplitudeX: 0.03, amplitudeY: 0.045, speed: 1.8, phase: 2.5 }
    ],
    collapsingPlatforms: [
      { id: "cinder-bridge", platformIndex: 1, warningDuration: 0.7, fallSpeed: 3.5, recovery: 1.6 },
      { id: "ember-shelf", platformIndex: 3, warningDuration: 0.7, fallSpeed: 3.7, recovery: 1.5 }
    ],
    movingObstacles: [
      { id: "fire-wheel-west", minX: 0.28, maxX: 0.35, y: 0.86, radiusX: 0.022, radiusY: 0.032, speed: 0.28, warningDuration: 0.55, initialDelay: 0 },
      { id: "fire-wheel-east", minX: 0.64, maxX: 0.71, y: 0.86, radiusX: 0.022, radiusY: 0.032, speed: 0.3, warningDuration: 0.55, initialDelay: 0.3 }
    ],
    survivalItems: [
      { id: "lava-boots", name: "Basalt Boots", x: 0.21, y: 0.69, radiusX: 0.07, radiusY: 0.18, color: "#ff9b55" },
      { id: "heat-cloak", name: "Heat Cloak", x: 0.4, y: 0.57, radiusX: 0.07, radiusY: 0.2, color: "#ff6651" },
      { id: "steam-valve", name: "Steam Valve", x: 0.61, y: 0.67, radiusX: 0.07, radiusY: 0.18, color: "#ffd36e" },
      { id: "obsidian-key", name: "Obsidian Key", x: 0.82, y: 0.55, radiusX: 0.07, radiusY: 0.2, color: "#d7a1ff" }
    ],
    lavaPools: [[0.31, 0.89, 0.055], [0.53, 0.89, 0.06], [0.72, 0.89, 0.055]],
    hazards: [[0.31, 0.89, 0.055], [0.53, 0.89, 0.06], [0.72, 0.89, 0.055]],
    collapseZones: [
      { x: 0.39, ceilingY: 0.07, impactY: 0.57, radiusX: 0.027, radiusY: 0.03, triggerRadius: 0.14, triggerHeight: 0.25, warningDuration: 0.65, fallSpeed: 2.9, cooldown: 2 },
      { x: 0.8, ceilingY: 0.06, impactY: 0.55, radiusX: 0.027, radiusY: 0.03, triggerRadius: 0.13, triggerHeight: 0.25, warningDuration: 0.6, fallSpeed: 3, cooldown: 1.8 }
    ]
  };

  const FINAL_ESCAPE_WORLD = {
    name: "THE FINAL COLLAPSE",
    difficulty: "EXTREME",
    challengeSeconds: 75,
    objective: "Collect five escape charges and reach the lift before the cave seals.",
    itemLabel: "escape charges",
    exitLabel: "Reach the escape lift and press E.",
    exitType: "lift",
    theme: { background: "#17131d", mid: "#392338", glow: "#ff7c68", floor: "#30232d" },
    floorY: 0.9,
    minX: 0.04,
    maxX: 0.96,
    start: { x: 0.075, y: 0.9 },
    exit: { x: 0.94, y: 0.9, radiusX: 0.038, radiusY: 0.05 },
    safeZones: [{ x: 0.04, y: 0.9, width: 0.09 }, { x: 0.43, y: 0.9, width: 0.08 }, { x: 0.78, y: 0.9, width: 0.08 }],
    checkpoints: [{ x: 0.075, y: 0.9, label: "LAST SAFE ROOM" }, { x: 0.47, y: 0.9, label: "BROKEN SPAN" }, { x: 0.81, y: 0.9, label: "ASCENT LIFT" }],
    playerHalfWidth: 0.018,
    playerHeight: 0.105,
    platforms: [[0.14, 0.72, 0.075, 0.025], [0.35, 0.55, 0.07, 0.024], [0.57, 0.69, 0.07, 0.024], [0.77, 0.52, 0.07, 0.024], [0.87, 0.73, 0.055, 0.024]],
    movingPlatforms: [
      { id: "last-lift-west", x: 0.25, y: 0.63, width: 0.07, height: 0.024, amplitudeX: 0.04, amplitudeY: 0.055, speed: 1.8, phase: 0.2 },
      { id: "last-lift-east", x: 0.68, y: 0.61, width: 0.07, height: 0.024, amplitudeX: 0.035, amplitudeY: 0.06, speed: 2, phase: 1.7 }
    ],
    collapsingPlatforms: [
      { id: "last-ledge-west", platformIndex: 1, warningDuration: 0.55, fallSpeed: 4, recovery: 1.3 },
      { id: "last-ledge-east", platformIndex: 3, warningDuration: 0.55, fallSpeed: 4.2, recovery: 1.2 }
    ],
    movingObstacles: [
      { id: "boulder-west", minX: 0.2, maxX: 0.29, y: 0.87, radiusX: 0.025, radiusY: 0.035, speed: 0.33, warningDuration: 0.4, initialDelay: 0 },
      { id: "boulder-east", minX: 0.62, maxX: 0.73, y: 0.87, radiusX: 0.025, radiusY: 0.035, speed: 0.36, warningDuration: 0.4, initialDelay: 0.2 }
    ],
    survivalItems: [
      { id: "escape-charge-a", name: "Escape Charge I", x: 0.17, y: 0.72, radiusX: 0.065, radiusY: 0.18, color: "#ff9c6e" },
      { id: "escape-charge-b", name: "Escape Charge II", x: 0.25, y: 0.63, radiusX: 0.065, radiusY: 0.18, color: "#f8d36f" },
      { id: "escape-charge-c", name: "Escape Charge III", x: 0.6, y: 0.69, radiusX: 0.065, radiusY: 0.18, color: "#e795ff" },
      { id: "escape-charge-d", name: "Escape Charge IV", x: 0.68, y: 0.61, radiusX: 0.065, radiusY: 0.19, color: "#8fe8d2" },
      { id: "escape-charge-e", name: "Escape Charge V", x: 0.89, y: 0.73, radiusX: 0.06, radiusY: 0.18, color: "#fff18a" }
    ],
    hazards: [[0.32, 0.9, 0.035], [0.5, 0.9, 0.04], [0.74, 0.9, 0.04], [0.84, 0.9, 0.035]],
    collapseZones: [
      { x: 0.3, ceilingY: 0.05, impactY: 0.63, radiusX: 0.03, radiusY: 0.032, triggerRadius: 0.14, triggerHeight: 0.27, warningDuration: 0.5, fallSpeed: 3.4, cooldown: 1.6 },
      { x: 0.56, ceilingY: 0.04, impactY: 0.69, radiusX: 0.03, radiusY: 0.032, triggerRadius: 0.14, triggerHeight: 0.23, warningDuration: 0.45, fallSpeed: 3.7, cooldown: 1.4 },
      { x: 0.83, ceilingY: 0.05, impactY: 0.52, radiusX: 0.03, radiusY: 0.032, triggerRadius: 0.13, triggerHeight: 0.28, warningDuration: 0.42, fallSpeed: 4, cooldown: 1.2 }
    ]
  };

  const LEVEL_WORLDS = [CAVE_WORLD, FINAL_COLLAPSE_WORLD, CRYSTAL_CAVERNS_WORLD, LAVA_CHAMBER_WORLD, FINAL_ESCAPE_WORLD];

  function worldFor(levelNumber) {
    return LEVEL_WORLDS[levelNumber - 1] || CAVE_WORLD;
  }

  function requiredItemsForLevel(levelNumber) {
    const world = worldFor(levelNumber);
    return world.survivalItems || world.tools;
  }

  function createInventory() {
    return LEVEL_WORLDS.flatMap((world) => world.survivalItems || world.tools).reduce((inventory, item) => {
      inventory[item.id] = false;
      return inventory;
    }, {});
  }

  function readUnlockedLevel() {
    try {
      return Math.max(1, Math.min(LEVEL_WORLDS.length, Number(window.localStorage.getItem("cave-collapse-unlocked-level")) || 1));
    } catch (error) {
      console.warn("Level progress could not be loaded from this browser.", error);
      return 1;
    }
  }

  function saveUnlockedLevel(levelNumber) {
    try {
      window.localStorage.setItem("cave-collapse-unlocked-level", String(levelNumber));
    } catch (error) {
      console.warn("Level progress could not be saved in this browser.", error);
    }
  }

  function hasCollectedRequiredItems(state) {
    return requiredItemsForLevel(state.level.number).every((item) => state.inventory[item.id]);
  }

  function platformsForState(state) {
    const world = worldFor(state.level.number);
    const fixedPlatforms = world.platforms.map((platform, index) => {
      const collapse = state.collapsingPlatforms.find((item) => item.platformIndex === index);
      if (collapse && ["falling", "collapsed", "reforming"].includes(collapse.phase)) return null;
      return [
        platform[0], platform[1], platform[2], platform[3],
        collapse ? `collapsing-${collapse.id}` : `fixed-${index}`,
        false,
        collapse || null
      ];
    }).filter(Boolean);
    const movingPlatforms = state.movingPlatforms.map((platform) => [
      platform.x, platform.y, platform.width, platform.height, `moving-${platform.id}`, true, null
    ]);
    return fixedPlatforms.concat(movingPlatforms);
  }

  function createCollapseRocks(levelNumber = 1) {
    return worldFor(levelNumber).collapseZones.map((zone) => ({
      zone,
      phase: "idle",
      timer: 0,
      cooldown: 0,
      y: zone.ceilingY
    }));
  }

  function createMovingPlatforms(levelNumber = 1) {
    return (worldFor(levelNumber).movingPlatforms || []).map((platform) => ({
      ...platform,
      baseX: platform.x,
      baseY: platform.y,
      previousX: platform.x,
      previousY: platform.y
    }));
  }

  function createCollapsingPlatforms(levelNumber = 1) {
    return (worldFor(levelNumber).collapsingPlatforms || []).map((platform) => ({
      ...platform,
      phase: "stable",
      timer: 0,
      fallOffset: 0,
      fallVelocity: 0
    }));
  }

  function createMovingObstacles(levelNumber = 1) {
    return (worldFor(levelNumber).movingObstacles || []).map((obstacle) => ({
      ...obstacle,
      x: obstacle.minX,
      direction: 1,
      phase: "warning",
      timer: obstacle.warningDuration + (obstacle.initialDelay || 0),
      roll: 0
    }));
  }

  function createPlayer(start = CAVE_WORLD.start) {
    return {
      x: start.x,
      y: start.y,
      health: MAX_HEALTH,
      vx: 0,
      vy: 0,
      grounded: true,
      platformId: null,
      facing: 1,
      moving: false,
      animation: "idle",
      previousAnimation: "idle",
      animationTime: 0,
      previousAnimationTime: 0,
      transition: 1,
      damageTimer: 0,
      invulnerability: 0
    };
  }

  class CaveRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.context = canvas.getContext("2d");
      this.width = 0;
      this.height = 0;
      this.pixelRatio = 1;
      this.motes = [];
      this.explorerPoseFrom = {};
      this.explorerPoseTo = {};
      this.explorerPose = {};
      this.stalactites = [
        [0.08, 0.075, 0.2], [0.2, 0.052, 0.13], [0.34, 0.04, 0.1],
        [0.47, 0.065, 0.16], [0.61, 0.045, 0.11], [0.9, 0.08, 0.21]
      ];
      this.stalagmites = [
        [0.08, 0.1, 0.16], [0.29, 0.06, 0.1], [0.73, 0.075, 0.13], [0.94, 0.11, 0.18]
      ];
      this.torches = [
        [0.54, 0.47, 0.9, 0.2], [0.78, 0.54, 1, 2.4]
      ];
      this.crystals = [
        [0.17, 0.82, 0.08], [0.83, 0.81, 0.1], [0.72, 0.75, 0.055]
      ];
      this.rockMarks = [
        [0.04, 0.12, 0.012, 0.14], [0.13, 0.2, 0.008, 0.11],
        [0.07, 0.3, 0.01, 0.12], [0.18, 0.4, 0.007, 0.16],
        [0.035, 0.53, 0.011, 0.12], [0.14, 0.63, 0.009, 0.15],
        [0.08, 0.75, 0.012, 0.11], [0.19, 0.72, 0.006, 0.16]
      ];

      if (!this.context) {
        throw new Error("This browser could not create a 2D canvas context.");
      }
    }

    resize() {
      const bounds = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, bounds.width);
      this.height = Math.max(1, bounds.height);
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.pixelRatio);
      this.canvas.height = Math.round(this.height * this.pixelRatio);
      this.context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
      this.motes = Array.from({ length: Math.max(18, Math.round(this.width / 13)) }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.9,
        radius: 0.7 + Math.random() * 1.6,
        drift: 3 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2
      }));
    }

    draw(state) {
      const ctx = this.context;
      const w = this.width;
      const h = this.height;
      if (!w || !h) return;

      const elapsed = state.elapsed;
      ctx.clearRect(0, 0, w, h);

      const atmosphere = ctx.createLinearGradient(0, 0, w * 0.75, h);
      atmosphere.addColorStop(0, "#1a251e");
      atmosphere.addColorStop(0.44, "#29372c");
      atmosphere.addColorStop(1, "#101612");
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.59, h * 0.43, 2, w * 0.59, h * 0.43, Math.max(w, h) * 0.62);
      glow.addColorStop(0, "rgba(190, 207, 129, 0.19)");
      glow.addColorStop(0.5, "rgba(111, 143, 88, 0.08)");
      glow.addColorStop(1, "rgba(8, 12, 9, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const maxShake = state.level.number === 2 ? 0.55 : 0.28;
      const shakeEnabled = !(state.level.number === 2 && state.reducedMotion);
      const shakeOffset = shakeEnabled && state.collapseShake > 0
        ? Math.sin((maxShake - state.collapseShake) * 95) * state.collapseShake *
          (state.level.number === 2 ? 30 : 18)
        : 0;
      const shakeOffsetY = shakeEnabled && state.level.number === 2 && state.collapseShake > 0
        ? Math.cos((maxShake - state.collapseShake) * 118) * state.collapseShake * 12
        : 0;
      ctx.save();
      ctx.translate(shakeOffset, shakeOffsetY);
      if (state.level.number === 2) {
        this.drawFinalCollapseScene(ctx, w, h, state);
        this.drawDamageVignette(ctx, w, h, state.healthDamageTimer);
        ctx.restore();
        return;
      }
      if (state.level.number >= 3) {
        this.drawExpeditionScene(ctx, w, h, state);
        this.drawDamageVignette(ctx, w, h, state.healthDamageTimer);
        ctx.restore();
        return;
      }

      this.drawDepthLayers(ctx, w, h);
      this.drawCaveWalls(ctx, w, h);
      this.drawStalactites(ctx, w, h);
      this.drawTorchGlow(ctx, w, h, elapsed);
      this.drawPlatforms(ctx, w, h, state);
      this.drawFloor(ctx, w, h, state);
      this.drawHazards(ctx, w, h, state);
      this.drawStalagmites(ctx, w, h);
      this.drawCrystals(ctx, w, h, elapsed);
      this.drawTorches(ctx, w, h, elapsed);
      this.drawLevelFeatures(ctx, w, h, state);
      this.drawCollapseHazards(ctx, w, h, state);
      this.drawCollectibles(ctx, w, h, state);
      this.drawExplorer(ctx, w, h, state.player, elapsed);
      this.drawCollectionEffect(ctx, w, h, state.collectionEffect);
      this.drawCollapseEffects(ctx, w, h, state);
      this.drawFog(ctx, w, h, elapsed);
      this.drawMotes(ctx, elapsed);
      this.drawDamageVignette(ctx, w, h, state.healthDamageTimer);
      ctx.restore();
    }

    drawExpeditionScene(ctx, w, h, state) {
      const theme = worldFor(state.level.number).theme;
      const atmosphere = ctx.createLinearGradient(0, 0, w * 0.72, h);
      atmosphere.addColorStop(0, theme.background);
      atmosphere.addColorStop(0.52, theme.mid);
      atmosphere.addColorStop(1, "#090b10");
      ctx.fillStyle = atmosphere;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.58, h * 0.48, 0, w * 0.58, h * 0.48, Math.max(w, h) * 0.65);
      glow.addColorStop(0, `${theme.glow}35`);
      glow.addColorStop(1, `${theme.glow}00`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      this.drawDepthLayers(ctx, w, h);
      this.drawCaveWalls(ctx, w, h);
      this.drawStalactites(ctx, w, h);
      this.drawPlatforms(ctx, w, h, state);
      this.drawFloor(ctx, w, h, state);
      this.drawLavaPools(ctx, w, h, state);
      this.drawCollapsingPlatforms(ctx, w, h, state);
      this.drawHazards(ctx, w, h, state);
      this.drawMovingObstacles(ctx, w, h, state);
      this.drawStalagmites(ctx, w, h);
      this.drawCrystals(ctx, w, h, state.elapsed);
      this.drawLevelFeatures(ctx, w, h, state);
      this.drawCollapseHazards(ctx, w, h, state);
      this.drawCollectibles(ctx, w, h, state);
      this.drawExplorer(ctx, w, h, state.player, state.elapsed);
      this.drawCollectionEffect(ctx, w, h, state.collectionEffect);
      this.drawCollapseEffects(ctx, w, h, state);
      this.drawFog(ctx, w, h, state.elapsed);
      this.drawMotes(ctx, state.elapsed);
    }

    drawDamageVignette(ctx, w, h, damageTimer) {
      if (damageTimer <= 0) return;
      const intensity = Math.min(1, damageTimer / 0.48);
      const radius = Math.max(w, h) * 0.78;
      const vignette = ctx.createRadialGradient(w / 2, h / 2, radius * 0.2, w / 2, h / 2, radius);
      vignette.addColorStop(0, "rgba(110, 17, 15, 0)");
      vignette.addColorStop(0.58, `rgba(145, 28, 22, ${0.035 * intensity})`);
      vignette.addColorStop(1, `rgba(145, 28, 22, ${0.34 * intensity})`);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    }

    drawFinalCollapseScene(ctx, w, h, state) {
      this.drawFinalCollapseBackground(ctx, w, h, state.elapsed);
      this.drawPlatforms(ctx, w, h, state);
      this.drawFloor(ctx, w, h, state);
      this.drawCollapsingPlatforms(ctx, w, h, state);
      this.drawHazards(ctx, w, h, state);
      this.drawMovingObstacles(ctx, w, h, state);
      this.drawFinalCollapseCrystals(ctx, w, h, state.elapsed);
      this.drawLevelFeatures(ctx, w, h, state);
      this.drawCollectibles(ctx, w, h, state);
      this.drawCollapseHazards(ctx, w, h, state);
      this.drawExplorer(ctx, w, h, state.player, state.elapsed);
      this.drawCollectionEffect(ctx, w, h, state.collectionEffect);
      this.drawCollapseEffects(ctx, w, h, state);
      this.drawFinalCollapseFog(ctx, w, h, state.elapsed);
      this.drawMotes(ctx, state.elapsed);
    }

    drawFinalCollapseBackground(ctx, w, h, elapsed) {
      const depth = ctx.createLinearGradient(0, 0, w * 0.3, h);
      depth.addColorStop(0, "#080b13");
      depth.addColorStop(0.42, "#17202c");
      depth.addColorStop(0.72, "#0b111c");
      depth.addColorStop(1, "#05070d");
      ctx.fillStyle = depth;
      ctx.fillRect(0, 0, w, h);

      const abyssGlow = ctx.createRadialGradient(w * 0.54, h * 0.72, 0, w * 0.54, h * 0.72, w * 0.58);
      abyssGlow.addColorStop(0, "rgba(54, 118, 143, 0.19)");
      abyssGlow.addColorStop(0.42, "rgba(32, 63, 91, 0.12)");
      abyssGlow.addColorStop(1, "rgba(4, 8, 15, 0)");
      ctx.fillStyle = abyssGlow;
      ctx.fillRect(0, h * 0.18, w, h * 0.82);

      ctx.fillStyle = "rgba(3, 6, 12, 0.78)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.53);
      ctx.lineTo(w * 0.1, h * 0.45);
      ctx.lineTo(w * 0.2, h * 0.51);
      ctx.lineTo(w * 0.32, h * 0.4);
      ctx.lineTo(w * 0.42, h * 0.49);
      ctx.lineTo(w * 0.54, h * 0.34);
      ctx.lineTo(w * 0.68, h * 0.48);
      ctx.lineTo(w * 0.8, h * 0.39);
      ctx.lineTo(w * 0.91, h * 0.48);
      ctx.lineTo(w, h * 0.42);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(15, 25, 38, 0.78)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.7);
      ctx.lineTo(w * 0.13, h * 0.62);
      ctx.lineTo(w * 0.27, h * 0.68);
      ctx.lineTo(w * 0.4, h * 0.58);
      ctx.lineTo(w * 0.56, h * 0.7);
      ctx.lineTo(w * 0.71, h * 0.59);
      ctx.lineTo(w * 0.86, h * 0.68);
      ctx.lineTo(w, h * 0.58);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(95, 155, 181, 0.16)";
      ctx.lineWidth = Math.max(1, w * 0.0015);
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.12);
      ctx.lineTo(w * 0.19, h * 0.29);
      ctx.lineTo(w * 0.15, h * 0.4);
      ctx.moveTo(w * 0.88, h * 0.1);
      ctx.lineTo(w * 0.79, h * 0.25);
      ctx.lineTo(w * 0.84, h * 0.37);
      ctx.moveTo(w * 0.36, h * 0.2);
      ctx.lineTo(w * 0.4, h * 0.3);
      ctx.moveTo(w * 0.62, h * 0.13);
      ctx.lineTo(w * 0.58, h * 0.29);
      ctx.stroke();

      for (let index = 0; index < 6; index += 1) {
        const x = w * (0.12 + index * 0.15);
        const pulse = 0.55 + Math.sin(elapsed * 1.4 + index) * 0.18;
        const glow = ctx.createRadialGradient(x, h * (0.53 + (index % 2) * 0.08), 0, x, h * 0.58, h * 0.13);
        glow.addColorStop(0, `rgba(77, 186, 202, ${0.1 * pulse})`);
        glow.addColorStop(1, "rgba(35, 101, 139, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x - h * 0.13, h * 0.43, h * 0.26, h * 0.3);
      }
    }

    drawFinalCollapseCrystals(ctx, w, h, elapsed) {
      [[0.12, 0.82, 0.08], [0.3, 0.69, 0.045], [0.67, 0.82, 0.09], [0.88, 0.63, 0.055]].forEach(([x, y, size], index) => {
        const centerX = w * x;
        const baseY = h * y;
        const crystalHeight = h * size;
        const flicker = 0.84 + Math.sin(elapsed * 2.8 + index) * 0.16;
        const glow = ctx.createRadialGradient(centerX, baseY - crystalHeight * 0.45, 0, centerX, baseY, crystalHeight * 1.9);
        glow.addColorStop(0, `rgba(92, 207, 220, ${0.21 * flicker})`);
        glow.addColorStop(1, "rgba(31, 119, 164, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(centerX - crystalHeight * 2, baseY - crystalHeight * 2, crystalHeight * 4, crystalHeight * 2.4);

        ctx.fillStyle = index % 2 ? "#387f95" : "#4a91a4";
        ctx.beginPath();
        ctx.moveTo(centerX - crystalHeight * 0.16, baseY);
        ctx.lineTo(centerX - crystalHeight * 0.08, baseY - crystalHeight * 0.68);
        ctx.lineTo(centerX + crystalHeight * 0.02, baseY - crystalHeight);
        ctx.lineTo(centerX + crystalHeight * 0.16, baseY - crystalHeight * 0.45);
        ctx.lineTo(centerX + crystalHeight * 0.2, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(179, 246, 239, 0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX + crystalHeight * 0.02, baseY - crystalHeight * 0.9);
        ctx.lineTo(centerX - crystalHeight * 0.03, baseY - crystalHeight * 0.12);
        ctx.stroke();
      });
    }

    drawFinalCollapseFog(ctx, w, h, elapsed) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const fog = ctx.createLinearGradient(0, h * 0.64, 0, h);
      fog.addColorStop(0, "rgba(54, 111, 139, 0)");
      fog.addColorStop(0.45, "rgba(59, 126, 149, 0.07)");
      fog.addColorStop(1, "rgba(41, 93, 126, 0.15)");
      ctx.fillStyle = fog;
      ctx.fillRect(0, h * 0.64, w, h * 0.36);

      [0.28, 0.72].forEach((x, index) => {
        const centerX = w * (x + Math.sin(elapsed * 0.18 + index) * 0.025);
        const centerY = h * (0.75 + index * 0.05);
        const radius = w * 0.24;
        const drift = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        drift.addColorStop(0, "rgba(79, 159, 182, 0.09)");
        drift.addColorStop(1, "rgba(39, 93, 127, 0)");
        ctx.fillStyle = drift;
        ctx.fillRect(centerX - radius, centerY - radius * 0.5, radius * 2, radius);
      });
      ctx.restore();
    }

    drawDepthLayers(ctx, w, h) {
      const distantGlow = ctx.createRadialGradient(w * 0.55, h * 0.51, 0, w * 0.55, h * 0.51, w * 0.38);
      distantGlow.addColorStop(0, "rgba(145, 169, 112, 0.14)");
      distantGlow.addColorStop(1, "rgba(20, 29, 22, 0)");
      ctx.fillStyle = distantGlow;
      ctx.fillRect(w * 0.18, h * 0.18, w * 0.7, h * 0.58);

      ctx.fillStyle = "rgba(14, 21, 17, 0.48)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.68);
      ctx.lineTo(w * 0.12, h * 0.57);
      ctx.lineTo(w * 0.21, h * 0.63);
      ctx.lineTo(w * 0.33, h * 0.55);
      ctx.lineTo(w * 0.45, h * 0.64);
      ctx.lineTo(w * 0.57, h * 0.56);
      ctx.lineTo(w * 0.68, h * 0.62);
      ctx.lineTo(w * 0.81, h * 0.54);
      ctx.lineTo(w, h * 0.65);
      ctx.lineTo(w, h * 0.82);
      ctx.lineTo(0, h * 0.82);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(38, 49, 39, 0.42)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.73);
      ctx.lineTo(w * 0.16, h * 0.66);
      ctx.lineTo(w * 0.28, h * 0.71);
      ctx.lineTo(w * 0.4, h * 0.63);
      ctx.lineTo(w * 0.55, h * 0.72);
      ctx.lineTo(w * 0.7, h * 0.64);
      ctx.lineTo(w * 0.86, h * 0.71);
      ctx.lineTo(w, h * 0.64);
      ctx.lineTo(w, h * 0.86);
      ctx.lineTo(0, h * 0.86);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(129, 148, 112, 0.13)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.68);
      ctx.lineTo(w * 0.16, h * 0.64);
      ctx.lineTo(w * 0.22, h * 0.67);
      ctx.moveTo(w * 0.72, h * 0.68);
      ctx.lineTo(w * 0.82, h * 0.63);
      ctx.lineTo(w * 0.91, h * 0.68);
      ctx.stroke();
    }

    drawCaveWalls(ctx, w, h) {
      const leftWall = ctx.createLinearGradient(0, 0, w * 0.34, h * 0.45);
      leftWall.addColorStop(0, "#101511");
      leftWall.addColorStop(0.58, "#1a221b");
      leftWall.addColorStop(1, "#111812");
      ctx.fillStyle = leftWall;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.38, 0);
      ctx.bezierCurveTo(w * 0.32, h * 0.08, w * 0.38, h * 0.14, w * 0.31, h * 0.24);
      ctx.bezierCurveTo(w * 0.25, h * 0.34, w * 0.36, h * 0.37, w * 0.28, h * 0.51);
      ctx.bezierCurveTo(w * 0.23, h * 0.63, w * 0.31, h * 0.7, w * 0.23, h * 0.82);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      const rightWall = ctx.createLinearGradient(w, 0, w * 0.68, h * 0.5);
      rightWall.addColorStop(0, "#101511");
      rightWall.addColorStop(0.6, "#1b231c");
      rightWall.addColorStop(1, "#111812");
      ctx.fillStyle = rightWall;
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w * 0.68, 0);
      ctx.bezierCurveTo(w * 0.72, h * 0.1, w * 0.65, h * 0.2, w * 0.72, h * 0.32);
      ctx.bezierCurveTo(w * 0.78, h * 0.43, w * 0.68, h * 0.52, w * 0.76, h * 0.66);
      ctx.bezierCurveTo(w * 0.81, h * 0.76, w * 0.73, h * 0.83, w * 0.79, h);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(89, 105, 78, 0.13)";
      [
        [[0.02, 0.1], [0.25, 0.04], [0.3, 0.12], [0.14, 0.19]],
        [[0.01, 0.36], [0.24, 0.27], [0.28, 0.36], [0.12, 0.45]],
        [[0.02, 0.62], [0.22, 0.53], [0.26, 0.63], [0.1, 0.71]],
        [[0.98, 0.16], [0.76, 0.08], [0.71, 0.18], [0.88, 0.24]],
        [[0.99, 0.45], [0.78, 0.36], [0.74, 0.47], [0.9, 0.54]],
        [[0.98, 0.72], [0.8, 0.62], [0.76, 0.72], [0.91, 0.8]]
      ].forEach((facet) => {
        ctx.beginPath();
        ctx.moveTo(w * facet[0][0], h * facet[0][1]);
        facet.slice(1).forEach(([x, y]) => ctx.lineTo(w * x, h * y));
        ctx.closePath();
        ctx.fill();
      });

      this.rockMarks.forEach(([x, y, size, alpha]) => {
        [x, 1 - x].forEach((sideX) => {
          const centerX = w * sideX;
          const centerY = h * y;
          const radius = w * size;
          ctx.fillStyle = `rgba(125, 143, 108, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(centerX - radius, centerY - radius * 0.12);
          ctx.lineTo(centerX - radius * 0.32, centerY - radius * 0.72);
          ctx.lineTo(centerX + radius * 0.86, centerY - radius * 0.25);
          ctx.lineTo(centerX + radius * 0.48, centerY + radius * 0.36);
          ctx.lineTo(centerX - radius * 0.44, centerY + radius * 0.58);
          ctx.closePath();
          ctx.fill();
        });
      });

      const ceiling = ctx.createLinearGradient(0, 0, 0, h * 0.32);
      ceiling.addColorStop(0, "rgba(9, 13, 10, 0.82)");
      ceiling.addColorStop(1, "rgba(17, 23, 19, 0)");
      ctx.fillStyle = ceiling;
      ctx.fillRect(w * 0.26, 0, w * 0.54, h * 0.36);

      ctx.strokeStyle = "rgba(167, 187, 124, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.25);
      ctx.lineTo(w * 0.19, h * 0.31);
      ctx.lineTo(w * 0.17, h * 0.38);
      ctx.lineTo(w * 0.21, h * 0.43);
      ctx.moveTo(w * 0.85, h * 0.2);
      ctx.lineTo(w * 0.81, h * 0.28);
      ctx.lineTo(w * 0.84, h * 0.35);
      ctx.lineTo(w * 0.8, h * 0.4);
      ctx.moveTo(w * 0.06, h * 0.52);
      ctx.lineTo(w * 0.12, h * 0.49);
      ctx.lineTo(w * 0.16, h * 0.54);
      ctx.stroke();

      ctx.strokeStyle = "rgba(115, 132, 102, 0.12)";
      ctx.beginPath();
      ctx.moveTo(w * 0.04, h * 0.14);
      ctx.quadraticCurveTo(w * 0.17, h * 0.19, w * 0.27, h * 0.11);
      ctx.moveTo(w * 0.02, h * 0.76);
      ctx.quadraticCurveTo(w * 0.12, h * 0.69, w * 0.22, h * 0.75);
      ctx.moveTo(w * 0.98, h * 0.59);
      ctx.quadraticCurveTo(w * 0.86, h * 0.52, w * 0.75, h * 0.59);
      ctx.stroke();
    }

    drawStalactites(ctx, w, h) {
      this.stalactites.forEach(([x, width, length], index) => {
        const center = w * x;
        const baseY = h * (index % 2 === 0 ? 0.015 : 0.04);
        const tipY = baseY + h * length;
        const halfWidth = w * width * 0.5;
        const stone = ctx.createLinearGradient(center - halfWidth, 0, center + halfWidth, 0);
        stone.addColorStop(0, "#111713");
        stone.addColorStop(0.45, "#354034");
        stone.addColorStop(1, "#151b16");
        ctx.fillStyle = stone;
        ctx.beginPath();
        ctx.moveTo(center - halfWidth, baseY);
        ctx.lineTo(center + halfWidth, baseY);
        ctx.lineTo(center + halfWidth * 0.65, baseY + (tipY - baseY) * 0.58);
        ctx.lineTo(center + halfWidth * 0.22, tipY - h * 0.018);
        ctx.lineTo(center, tipY);
        ctx.lineTo(center - halfWidth * 0.38, baseY + (tipY - baseY) * 0.63);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(169, 183, 142, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(center - halfWidth * 0.62, baseY + h * 0.025);
        ctx.lineTo(center - halfWidth * 0.24, tipY - h * 0.025);
        ctx.stroke();
      });
    }

    drawTorchGlow(ctx, w, h, elapsed) {
      this.torches.forEach(([x, y, size, phase]) => {
        const flicker = 0.92 + Math.sin(elapsed * 8 + phase) * 0.08;
        const cx = w * x;
        const cy = h * y;
        const radius = h * 0.25 * size * flicker;
        const light = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
        light.addColorStop(0, "rgba(255, 190, 103, 0.24)");
        light.addColorStop(0.22, "rgba(225, 133, 66, 0.12)");
        light.addColorStop(1, "rgba(174, 98, 48, 0)");
        ctx.fillStyle = light;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      });
    }

    drawPlatforms(ctx, w, h, state) {
      const theme = worldFor(state.level.number).theme;
      platformsForState(state).forEach(([x, y, width, height, id, moving], index) => {
        const left = w * x;
        const top = h * y;
        const span = w * width;
        const depth = h * height;
        const rock = ctx.createLinearGradient(0, top, 0, top + depth);
        rock.addColorStop(0, moving ? "#73c7ca" : theme ? `${theme.glow}aa` : state.level.number === 2 ? "#4c5869" : index % 2 === 0 ? "#485343" : "#374236");
        rock.addColorStop(0.22, theme ? theme.background : state.level.number === 2 ? "#2d3747" : "#303a30");
        rock.addColorStop(1, theme ? "#12131a" : "#151c17");
        ctx.fillStyle = rock;
        ctx.beginPath();
        ctx.moveTo(left, top + depth * 0.28);
        ctx.lineTo(left + span * 0.18, top);
        ctx.lineTo(left + span * 0.76, top + depth * 0.08);
        ctx.lineTo(left + span, top + depth * 0.32);
        ctx.lineTo(left + span * 0.91, top + depth * 0.72);
        ctx.lineTo(left + span * 0.13, top + depth);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = moving
          ? "rgba(164, 248, 238, 0.8)"
          : theme ? `${theme.glow}80` : state.level.number === 2 ? "rgba(146, 186, 202, 0.3)" : "rgba(179, 194, 146, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left + span * 0.18, top + 1);
        ctx.lineTo(left + span * 0.76, top + depth * 0.08);
        ctx.lineTo(left + span, top + depth * 0.32);
        ctx.moveTo(left + span * 0.48, top + depth * 0.4);
        ctx.lineTo(left + span * 0.4, top + depth * 0.78);
        ctx.stroke();

        if (moving) {
          ctx.save();
          ctx.shadowColor = "#62dbe0";
          ctx.shadowBlur = Math.max(4, h * 0.012);
          ctx.strokeStyle = "rgba(117, 244, 241, 0.85)";
          ctx.lineWidth = Math.max(1.5, h * 0.0025);
          ctx.beginPath();
          ctx.moveTo(left + span * 0.24, top + depth * 0.18);
          ctx.lineTo(left + span * 0.76, top + depth * 0.18);
          ctx.stroke();
          ctx.restore();
        }
      });
    }

    drawCollapsingPlatforms(ctx, w, h, state) {
      const world = worldFor(state.level.number);
      state.collapsingPlatforms.forEach((platformState) => {
        const platform = world.platforms[platformState.platformIndex];
        if (!platform || platformState.phase === "stable" || platformState.phase === "collapsed") return;

        const left = w * platform[0];
        const top = h * (platform[1] + platformState.fallOffset);
        const span = w * platform[2];
        const depth = h * platform[3];
        const pulse = 0.5 + Math.sin(state.elapsed * 16) * 0.5;

        ctx.save();
        if (platformState.phase === "warning") {
          ctx.globalAlpha = 0.65 + pulse * 0.35;
          ctx.shadowColor = "#ff8067";
          ctx.shadowBlur = Math.max(5, h * 0.018);
          ctx.strokeStyle = "#ff9b72";
          ctx.lineWidth = Math.max(1.5, h * 0.0025);
          ctx.beginPath();
          ctx.moveTo(left + span * 0.18, top + depth * 0.08);
          ctx.lineTo(left + span * 0.44, top + depth * 0.76);
          ctx.lineTo(left + span * 0.56, top + depth * 0.45);
          ctx.lineTo(left + span * 0.8, top + depth * 0.82);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#ffd19a";
          ctx.font = `bold ${Math.max(11, h * 0.022)}px Consolas, "Courier New", monospace`;
          ctx.textAlign = "center";
          ctx.fillText("!", left + span * 0.5, top - h * 0.01);
        } else {
          ctx.globalAlpha = platformState.phase === "reforming"
            ? 0.3 + pulse * 0.25
            : Math.max(0.2, 1 - platformState.fallOffset * 3);
          ctx.fillStyle = "#495665";
          ctx.beginPath();
          ctx.moveTo(left, top + depth * 0.28);
          ctx.lineTo(left + span * 0.18, top);
          ctx.lineTo(left + span * 0.76, top + depth * 0.08);
          ctx.lineTo(left + span, top + depth * 0.32);
          ctx.lineTo(left + span * 0.91, top + depth * 0.72);
          ctx.lineTo(left + span * 0.13, top + depth);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#9c786f";
          ctx.lineWidth = Math.max(1, h * 0.0018);
          ctx.stroke();
          if (platformState.phase === "reforming") {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = "rgba(120, 226, 230, 0.78)";
            ctx.strokeRect(left, top, span, depth);
          }
        }
        ctx.restore();
      });
    }

    drawMovingObstacles(ctx, w, h, state) {
      state.movingObstacles.forEach((obstacle) => {
        const startX = w * obstacle.minX;
        const endX = w * obstacle.maxX;
        const x = w * obstacle.x;
        const y = h * obstacle.y;
        const radiusX = w * obstacle.radiusX;
        const radiusY = h * obstacle.radiusY;
        const pulse = 0.5 + Math.sin(state.elapsed * 14) * 0.5;

        ctx.save();
        ctx.strokeStyle = obstacle.phase === "warning"
          ? `rgba(255, 139, 102, ${0.38 + pulse * 0.5})`
          : "rgba(112, 213, 219, 0.24)";
        ctx.lineWidth = Math.max(1, h * 0.002);
        ctx.setLineDash(obstacle.phase === "warning" ? [5, 6] : [2, 8]);
        ctx.beginPath();
        ctx.moveTo(startX, y + radiusY * 1.2);
        ctx.lineTo(endX, y + radiusY * 1.2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (obstacle.phase === "warning") {
          ctx.fillStyle = "#ffb18b";
          ctx.beginPath();
          ctx.moveTo(x, y - radiusY * 2.4);
          ctx.lineTo(x - radiusX * 0.58, y - radiusY * 1.2);
          ctx.lineTo(x + radiusX * 0.58, y - radiusY * 1.2);
          ctx.closePath();
          ctx.fill();
          ctx.font = `${Math.max(8, h * 0.011)}px Consolas, "Courier New", monospace`;
          ctx.textAlign = "center";
          ctx.fillText("ROLLING ROCK", x, y - radiusY * 2.8);
        } else {
          const stone = ctx.createRadialGradient(
            x - radiusX * 0.35, y - radiusY * 0.38, 1,
            x, y, radiusX * 1.25
          );
          stone.addColorStop(0, "#b0a896");
          stone.addColorStop(0.42, "#697382");
          stone.addColorStop(1, "#252d3a");
          ctx.translate(x, y);
          ctx.rotate(obstacle.roll);
          ctx.fillStyle = stone;
          ctx.strokeStyle = "#bac1c4";
          ctx.lineWidth = Math.max(1, h * 0.0016);
          ctx.beginPath();
          ctx.moveTo(-radiusX, -radiusY * 0.2);
          ctx.lineTo(-radiusX * 0.58, -radiusY);
          ctx.lineTo(radiusX * 0.48, -radiusY * 0.84);
          ctx.lineTo(radiusX, radiusY * 0.08);
          ctx.lineTo(radiusX * 0.53, radiusY * 0.82);
          ctx.lineTo(-radiusX * 0.62, radiusY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "rgba(28, 35, 44, 0.82)";
          ctx.beginPath();
          ctx.moveTo(-radiusX * 0.42, -radiusY * 0.58);
          ctx.lineTo(radiusX * 0.28, radiusY * 0.46);
          ctx.moveTo(radiusX * 0.52, -radiusY * 0.54);
          ctx.lineTo(-radiusX * 0.38, radiusY * 0.5);
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    drawFloor(ctx, w, h, state) {
      const world = worldFor(state.level.number);
      const floorY = h * world.floorY;
      if (state.level.number === 2) {
        const floor = ctx.createLinearGradient(0, floorY, 0, h);
        floor.addColorStop(0, "#313b49");
        floor.addColorStop(0.24, "#1a2433");
        floor.addColorStop(1, "#080c14");
        ctx.fillStyle = floor;
        ctx.beginPath();
        ctx.moveTo(0, floorY + h * 0.035);
        ctx.lineTo(w * 0.12, floorY - h * 0.006);
        ctx.lineTo(w * 0.26, floorY + h * 0.02);
        ctx.lineTo(w * 0.42, floorY - h * 0.01);
        ctx.lineTo(w * 0.6, floorY + h * 0.012);
        ctx.lineTo(w * 0.77, floorY - h * 0.008);
        ctx.lineTo(w, floorY + h * 0.02);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(69, 186, 198, 0.25)";
        ctx.lineWidth = Math.max(1, w * 0.0014);
        ctx.beginPath();
        ctx.moveTo(w * 0.2, floorY + h * 0.045);
        ctx.lineTo(w * 0.24, floorY + h * 0.075);
        ctx.lineTo(w * 0.22, floorY + h * 0.105);
        ctx.moveTo(w * 0.62, floorY + h * 0.04);
        ctx.lineTo(w * 0.58, floorY + h * 0.075);
        ctx.lineTo(w * 0.65, floorY + h * 0.12);
        ctx.stroke();
        return;
      }

      const theme = world.theme;
      const floor = ctx.createLinearGradient(0, floorY, 0, h);
      floor.addColorStop(0, theme ? theme.floor : "#303a2e");
      floor.addColorStop(0.22, theme ? theme.background : "#202a21");
      floor.addColorStop(1, "#101511");
      ctx.fillStyle = floor;
      ctx.beginPath();
      ctx.moveTo(0, floorY + h * 0.06);
      ctx.bezierCurveTo(w * 0.25, floorY - h * 0.04, w * 0.35, floorY + h * 0.04, w * 0.52, floorY);
      ctx.bezierCurveTo(w * 0.7, floorY - h * 0.02, w * 0.82, floorY + h * 0.05, w, floorY - h * 0.01);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(8, 12, 9, 0.48)";
      [[0.08, 0.87, 0.12], [0.26, 0.92, 0.08], [0.78, 0.88, 0.14], [0.94, 0.93, 0.1]].forEach(([x, y, size]) => {
        ctx.beginPath();
        ctx.ellipse(w * x, h * y, w * size, h * size * 0.31, 0, Math.PI, 0);
        ctx.fill();
      });

      ctx.strokeStyle = theme ? `${theme.glow}35` : "rgba(161, 181, 121, 0.2)";
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.87);
      ctx.lineTo(w * 0.4, h * 0.86);
      ctx.lineTo(w * 0.45, h * 0.85);
      ctx.moveTo(w * 0.6, h * 0.9);
      ctx.lineTo(w * 0.69, h * 0.88);
      ctx.moveTo(w * 0.81, h * 0.84);
      ctx.lineTo(w * 0.85, h * 0.86);
      ctx.stroke();
    }

    drawLavaPools(ctx, w, h, state) {
      const pools = worldFor(state.level.number).lavaPools || [];
      pools.forEach(([x, y, radius], index) => {
        const centerX = w * x;
        const surfaceY = h * y;
        const width = w * radius;
        const pulse = 0.82 + Math.sin(state.elapsed * 3 + index) * 0.12;
        const glow = ctx.createRadialGradient(centerX, surfaceY, 0, centerX, surfaceY, width * 2.2);
        glow.addColorStop(0, `rgba(255, 104, 35, ${0.38 * pulse})`);
        glow.addColorStop(1, "rgba(255, 75, 25, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(centerX - width * 2.2, surfaceY - width, width * 4.4, width * 2);
        ctx.fillStyle = "#401712";
        ctx.beginPath();
        ctx.ellipse(centerX, surfaceY, width, h * 0.018, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 116, 35, ${0.75 * pulse})`;
        ctx.beginPath();
        ctx.ellipse(centerX, surfaceY - h * 0.003, width * 0.82, h * 0.009, 0, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 218, 112, 0.8)";
        ctx.lineWidth = Math.max(1, h * 0.002);
        ctx.beginPath();
        ctx.moveTo(centerX - width * 0.55, surfaceY - h * 0.006);
        ctx.quadraticCurveTo(centerX, surfaceY - h * (0.012 + pulse * 0.006), centerX + width * 0.48, surfaceY - h * 0.004);
        ctx.stroke();
      });
    }

    drawHazards(ctx, w, h, state) {
      const world = worldFor(state.level.number);
      if (world.lavaPools) return;
      world.hazards.forEach(([x, y, radius], index) => {
        const centerX = w * x;
        const baseY = h * (y + 0.015);
        const halfWidth = w * radius;
        const height = h * (state.level.number === 2 ? 0.052 : index === 0 ? 0.038 : 0.045);
        ctx.fillStyle = world.theme ? "#17131b" : state.level.number === 2 ? "#171b25" : "#202a21";
        ctx.beginPath();
        ctx.moveTo(centerX - halfWidth, baseY);
        ctx.lineTo(centerX - halfWidth * 0.64, baseY - height * 0.6);
        ctx.lineTo(centerX - halfWidth * 0.18, baseY - height * 0.42);
        ctx.lineTo(centerX + halfWidth * 0.22, baseY - height);
        ctx.lineTo(centerX + halfWidth * 0.53, baseY - height * 0.36);
        ctx.lineTo(centerX + halfWidth, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = world.theme ? `${world.theme.glow}a0` : state.level.number === 2
          ? "rgba(245, 126, 91, 0.58)"
          : "rgba(172, 188, 137, 0.32)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX - halfWidth * 0.56, baseY - height * 0.59);
        ctx.lineTo(centerX - halfWidth * 0.18, baseY - height * 0.42);
        ctx.lineTo(centerX + halfWidth * 0.22, baseY - height);
        ctx.stroke();
      });
    }

    drawStalagmites(ctx, w, h) {
      this.stalagmites.forEach(([x, width, height], index) => {
        const center = w * x;
        const baseY = h * (0.93 + (index % 2) * 0.02);
        const tipY = baseY - h * height;
        const halfWidth = w * width * 0.5;
        const stone = ctx.createLinearGradient(center - halfWidth, tipY, center + halfWidth, baseY);
        stone.addColorStop(0, "#303c30");
        stone.addColorStop(0.52, "#4a5542");
        stone.addColorStop(1, "#151b16");
        ctx.fillStyle = stone;
        ctx.beginPath();
        ctx.moveTo(center - halfWidth, baseY);
        ctx.lineTo(center - halfWidth * 0.52, tipY + h * 0.025);
        ctx.lineTo(center, tipY);
        ctx.lineTo(center + halfWidth * 0.4, tipY + h * 0.035);
        ctx.lineTo(center + halfWidth, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(184, 197, 149, 0.2)";
        ctx.beginPath();
        ctx.moveTo(center - halfWidth * 0.38, baseY - h * 0.02);
        ctx.lineTo(center - halfWidth * 0.14, tipY + h * 0.045);
        ctx.stroke();
      });
    }

    drawCrystals(ctx, w, h, elapsed) {
      this.crystals.forEach(([x, y, size], index) => {
        const cx = w * x;
        const baseY = h * y;
        const height = h * size;
        const glowRadius = height * 2.5;
        const pulse = 0.78 + Math.sin(elapsed * 2.7 + index) * 0.22;
        const glow = ctx.createRadialGradient(cx, baseY - height * 0.45, 0, cx, baseY - height * 0.45, glowRadius);
        glow.addColorStop(0, `rgba(173, 235, 137, ${0.28 * pulse})`);
        glow.addColorStop(0.38, `rgba(92, 176, 120, ${0.13 * pulse})`);
        glow.addColorStop(1, "rgba(51, 117, 81, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(cx - glowRadius, baseY - glowRadius, glowRadius * 2, glowRadius * 2);

        const glintX = cx + Math.sin(elapsed * 1.8 + index * 2) * height * 0.46;
        const glintY = baseY - height * (0.46 + Math.cos(elapsed * 1.4 + index) * 0.12);
        ctx.save();
        ctx.shadowColor = "#dcffc0";
        ctx.shadowBlur = height * 0.16;
        ctx.fillStyle = `rgba(231, 255, 202, ${0.42 + pulse * 0.42})`;
        ctx.beginPath();
        ctx.arc(glintX, glintY, Math.max(1, height * 0.018), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const shards = [
          [-0.28, 0.34, 0.32, 0.74],
          [0.02, 0.08, 0.28, 0.83],
          [0.31, 0.29, 0.22, 0.7],
          [-0.04, 0.5, 0.19, 0.62]
        ];
        shards.forEach(([offset, top, width, heightFactor], shardIndex) => {
          const center = cx + h * offset * size;
          const shardHeight = height * heightFactor;
          const halfWidth = height * width * 0.22;
          const crystal = ctx.createLinearGradient(center - halfWidth, baseY, center + halfWidth, baseY - shardHeight);
          crystal.addColorStop(0, "#347b5a");
          crystal.addColorStop(0.46, shardIndex % 2 === 0 ? "#a4db91" : "#72c39b");
          crystal.addColorStop(1, "#d0f0a2");
          ctx.fillStyle = crystal;
          ctx.beginPath();
          ctx.moveTo(center - halfWidth, baseY);
          ctx.lineTo(center - halfWidth * 0.68, baseY - shardHeight * 0.76);
          ctx.lineTo(center, baseY - shardHeight);
          ctx.lineTo(center + halfWidth * 0.72, baseY - shardHeight * top);
          ctx.lineTo(center + halfWidth, baseY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "rgba(224, 255, 193, 0.58)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(center, baseY - shardHeight * 0.94);
          ctx.lineTo(center - halfWidth * 0.36, baseY - shardHeight * 0.12);
          ctx.stroke();
        });
      });
    }

    drawTorches(ctx, w, h, elapsed) {
      this.torches.forEach(([x, y, size, phase]) => {
        const cx = w * x;
        const cy = h * y;
        const scale = Math.max(0.65, h / 560) * size;
        const flicker = 0.9 + Math.sin(elapsed * 13 + phase) * 0.1;
        const flameHeight = h * 0.027 * flicker * size;

        ctx.strokeStyle = "#5f5137";
        ctx.lineWidth = Math.max(2, 4 * scale);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy + h * 0.045 * size);
        ctx.lineTo(cx, cy);
        ctx.moveTo(cx - w * 0.012, cy + h * 0.036 * size);
        ctx.lineTo(cx + w * 0.012, cy + h * 0.036 * size);
        ctx.stroke();
        ctx.lineCap = "butt";

        ctx.fillStyle = "#f4a64d";
        ctx.beginPath();
        ctx.moveTo(cx, cy - flameHeight);
        ctx.quadraticCurveTo(cx + flameHeight * 0.68 * flicker, cy - flameHeight * 0.38, cx + flameHeight * 0.25, cy);
        ctx.quadraticCurveTo(cx, cy + flameHeight * 0.18, cx - flameHeight * 0.24, cy);
        ctx.quadraticCurveTo(cx - flameHeight * 0.64, cy - flameHeight * 0.42, cx, cy - flameHeight);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 232, 161, 0.9)";
        ctx.beginPath();
        ctx.ellipse(cx, cy - flameHeight * 0.22, flameHeight * 0.16, flameHeight * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    drawLevelFeatures(ctx, w, h, state) {
      ctx.save();
      const world = worldFor(state.level.number);
      const finalCollapse = state.level.number === 2;
      const checkpointColor = finalCollapse ? "#63dbe2" : world.theme ? world.theme.glow : "#d5f36b";

      world.safeZones.forEach((zone, index) => {
        const centerX = w * (zone.x + zone.width / 2);
        const surfaceY = h * zone.y;
        const radiusX = w * zone.width * 0.72;
        const glow = ctx.createRadialGradient(centerX, surfaceY, 0, centerX, surfaceY, radiusX);
        glow.addColorStop(0, finalCollapse ? "rgba(68, 185, 206, 0.16)" : "rgba(172, 210, 117, 0.16)");
        glow.addColorStop(0.55, finalCollapse ? "rgba(53, 121, 164, 0.09)" : "rgba(115, 160, 94, 0.09)");
        glow.addColorStop(1, finalCollapse ? "rgba(31, 76, 110, 0)" : "rgba(70, 116, 72, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(centerX - radiusX, surfaceY - h * 0.06, radiusX * 2, h * 0.12);

        ctx.strokeStyle = finalCollapse
          ? index === 1 ? "rgba(111, 226, 233, 0.33)" : "rgba(90, 163, 199, 0.22)"
          : index === 1 ? "rgba(198, 226, 130, 0.3)" : "rgba(153, 191, 118, 0.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(centerX, surfaceY, w * zone.width * 0.4, h * 0.012, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      world.checkpoints.forEach((checkpoint, index) => {
        const x = w * checkpoint.x;
        const floorY = h * checkpoint.y;
        const active = index <= state.level.checkpointIndex;
        const pulse = 0.88 + Math.sin(state.elapsed * 2 + index) * 0.12;
        const beaconY = floorY - h * 0.085;
        const radius = h * (active ? 0.055 : 0.038);
        const beacon = ctx.createRadialGradient(x, beaconY, 0, x, beaconY, radius);
        beacon.addColorStop(0, active
          ? finalCollapse ? `rgba(99, 219, 226, ${0.25 * pulse})` : `rgba(211, 243, 107, ${0.22 * pulse})`
          : finalCollapse ? "rgba(126, 158, 177, 0.12)" : "rgba(159, 173, 131, 0.12)");
        beacon.addColorStop(1, finalCollapse ? "rgba(50, 119, 160, 0)" : "rgba(125, 157, 89, 0)");
        ctx.fillStyle = beacon;
        ctx.fillRect(x - radius, beaconY - radius, radius * 2, radius * 2);

        ctx.fillStyle = active ? checkpointColor : finalCollapse ? "#596774" : "#68715b";
        ctx.fillRect(x - w * 0.003, beaconY, w * 0.006, floorY - beaconY);
        ctx.fillStyle = active ? checkpointColor : finalCollapse ? "#7a8995" : "#8a927a";
        ctx.beginPath();
        ctx.arc(x, beaconY, h * 0.012, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = active ? "#d9e8ba" : finalCollapse ? "rgba(170, 192, 206, 0.6)" : "rgba(200, 206, 185, 0.6)";
        ctx.font = `${Math.max(8, h * 0.012)}px Consolas, "Courier New", monospace`;
        ctx.textAlign = "center";
        ctx.fillText(checkpoint.label, x, floorY - h * 0.13);
      });

      const exit = world.exit;
      const exitX = w * exit.x;
      const exitFloor = h * exit.y;
      const doorWidth = w * 0.06;
      const doorHeight = h * 0.17;
      const doorTop = exitFloor - doorHeight;
      const exitUnlocked = hasCollectedRequiredItems(state);
      const doorGlow = ctx.createRadialGradient(exitX, doorTop + doorHeight * 0.6, 0, exitX, doorTop + doorHeight * 0.6, w * 0.12);
      doorGlow.addColorStop(0, state.level.complete || exitUnlocked
        ? finalCollapse ? "rgba(84, 212, 226, 0.32)" : "rgba(211, 243, 107, 0.3)"
        : "rgba(196, 177, 108, 0.18)");
      doorGlow.addColorStop(1, finalCollapse ? "rgba(29, 100, 145, 0)" : "rgba(113, 132, 81, 0)");
      ctx.fillStyle = doorGlow;
      ctx.fillRect(exitX - w * 0.12, doorTop - h * 0.03, w * 0.24, doorHeight + h * 0.08);

      ctx.fillStyle = finalCollapse ? "#101722" : "#182019";
      ctx.strokeStyle = state.level.complete || exitUnlocked ? checkpointColor : "#a8a06a";
      ctx.lineWidth = Math.max(2, w * 0.002);
      ctx.beginPath();
      ctx.moveTo(exitX - doorWidth / 2, exitFloor);
      ctx.lineTo(exitX - doorWidth / 2, doorTop + doorHeight * 0.28);
      ctx.quadraticCurveTo(exitX, doorTop - doorHeight * 0.12, exitX + doorWidth / 2, doorTop + doorHeight * 0.28);
      ctx.lineTo(exitX + doorWidth / 2, exitFloor);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = state.level.complete || exitUnlocked ? finalCollapse ? "#62cbd4" : "#b8d76e" : "#89966b";
      ctx.fillRect(exitX - doorWidth * 0.31, doorTop + doorHeight * 0.4, doorWidth * 0.62, doorHeight * 0.6);
      if (!exitUnlocked) {
        ctx.strokeStyle = "#c1b27b";
        ctx.lineWidth = Math.max(1.5, w * 0.0015);
        for (let index = -1; index <= 1; index += 1) {
          const barX = exitX + doorWidth * index * 0.18;
          ctx.beginPath();
          ctx.moveTo(barX, doorTop + doorHeight * 0.42);
          ctx.lineTo(barX, exitFloor - doorHeight * 0.03);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(exitX - doorWidth * 0.31, doorTop + doorHeight * 0.62);
        ctx.lineTo(exitX + doorWidth * 0.31, doorTop + doorHeight * 0.62);
        ctx.stroke();
      }
      ctx.fillStyle = "#e8d18b";
      ctx.beginPath();
      ctx.arc(exitX + doorWidth * 0.19, doorTop + doorHeight * 0.72, Math.max(1.5, w * 0.002), 0, Math.PI * 2);
      ctx.fill();
      if (world.exitType === "portal") {
        const portalY = doorTop + doorHeight * 0.53;
        const portalWidth = doorWidth * 0.42;
        const portalHeight = doorHeight * 0.46;
        const portalGlow = ctx.createRadialGradient(exitX, portalY, 0, exitX, portalY, portalHeight);
        portalGlow.addColorStop(0, exitUnlocked ? "rgba(193, 244, 255, 0.82)" : "rgba(62, 115, 145, 0.42)");
        portalGlow.addColorStop(0.55, exitUnlocked ? "rgba(74, 202, 244, 0.46)" : "rgba(58, 112, 149, 0.25)");
        portalGlow.addColorStop(1, "rgba(34, 86, 126, 0)");
        ctx.fillStyle = portalGlow;
        ctx.beginPath();
        ctx.ellipse(exitX, portalY, portalWidth, portalHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = exitUnlocked ? "#a7f4ff" : "#6e9db5";
        ctx.lineWidth = Math.max(2, w * 0.003);
        ctx.beginPath();
        ctx.ellipse(exitX, portalY, portalWidth * 0.76, portalHeight * 0.88, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(205, 250, 255, 0.78)";
        ctx.lineWidth = Math.max(1, w * 0.0015);
        ctx.beginPath();
        ctx.ellipse(exitX, portalY, portalWidth * 0.5, portalHeight * 0.7, state.elapsed * 0.2, -0.5, Math.PI * 1.15);
        ctx.stroke();
        if (!exitUnlocked) {
          ctx.strokeStyle = "rgba(209, 224, 222, 0.75)";
          ctx.beginPath();
          ctx.moveTo(exitX - portalWidth * 0.48, portalY);
          ctx.lineTo(exitX + portalWidth * 0.48, portalY);
          ctx.stroke();
        }
      } else if (world.exitType === "gate") {
        ctx.fillStyle = "#301611";
        ctx.fillRect(exitX - doorWidth * 0.35, doorTop + doorHeight * 0.3, doorWidth * 0.7, doorHeight * 0.7);
        ctx.strokeStyle = exitUnlocked ? "#ff9d55" : "#a34a32";
        ctx.lineWidth = Math.max(2, w * 0.002);
        for (let index = -1; index <= 1; index += 1) {
          const barX = exitX + doorWidth * index * 0.22;
          ctx.beginPath();
          ctx.moveTo(barX, doorTop + doorHeight * 0.3);
          ctx.lineTo(barX, exitFloor - doorHeight * 0.02);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(255, 172, 84, 0.72)";
        ctx.lineWidth = Math.max(1, w * 0.0015);
        ctx.beginPath();
        ctx.moveTo(exitX - doorWidth * 0.28, exitFloor - doorHeight * 0.12);
        ctx.lineTo(exitX - doorWidth * 0.08, exitFloor - doorHeight * 0.31);
        ctx.lineTo(exitX + doorWidth * 0.04, exitFloor - doorHeight * 0.2);
        ctx.lineTo(exitX + doorWidth * 0.24, exitFloor - doorHeight * 0.42);
        ctx.stroke();
      } else if (world.exitType === "lift") {
        const liftY = exitFloor - h * 0.035;
        ctx.fillStyle = "#2d2932";
        ctx.fillRect(exitX - doorWidth * 0.72, liftY, doorWidth * 1.44, h * 0.025);
        ctx.fillStyle = exitUnlocked ? "#ffd381" : "#b45d54";
        ctx.fillRect(exitX - doorWidth * 0.62, liftY, doorWidth * 1.24, h * 0.008);
        ctx.strokeStyle = "rgba(255, 196, 123, 0.8)";
        ctx.lineWidth = Math.max(1, w * 0.0015);
        ctx.beginPath();
        ctx.moveTo(exitX - doorWidth * 0.52, liftY - h * 0.03);
        ctx.lineTo(exitX - doorWidth * 0.52, liftY);
        ctx.moveTo(exitX + doorWidth * 0.52, liftY - h * 0.03);
        ctx.lineTo(exitX + doorWidth * 0.52, liftY);
        ctx.stroke();
      }
      ctx.fillStyle = finalCollapse ? "#c0f7f4" : world.theme ? world.theme.glow : "#d9e8ba";
      ctx.font = `${Math.max(8, h * 0.014)}px Consolas, "Courier New", monospace`;
      ctx.textAlign = "center";
      ctx.fillText(exitUnlocked ? finalCollapse ? "FINAL EXIT" : "EXIT" : "LOCKED", exitX, doorTop - h * 0.025);
      ctx.restore();
    }

    drawCollectibles(ctx, w, h, state) {
      if (state.level.number !== 1) {
        this.drawSurvivalItems(ctx, w, h, state);
        return;
      }
      CAVE_WORLD.tools.forEach((tool, index) => {
        if (state.inventory[tool.id]) return;

        const x = w * tool.x;
        const bob = Math.sin(state.elapsed * 3 + index) * h * 0.006;
        const y = h * tool.y - bob;
        const glowRadius = h * 0.055;
        const glow = ctx.createRadialGradient(x, y - h * 0.025, 0, x, y - h * 0.025, glowRadius);
        glow.addColorStop(0, `${tool.color}44`);
        glow.addColorStop(1, `${tool.color}00`);
        ctx.fillStyle = glow;
        ctx.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(Math.min(1.2, h / 560), Math.min(1.2, h / 560));
        ctx.fillStyle = "rgba(6, 10, 7, 0.65)";
        ctx.beginPath();
        ctx.ellipse(0, 3, 10, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        if (tool.id === "torch") {
          ctx.lineCap = "round";
          ctx.strokeStyle = "#6e4d2a";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-2, 4);
          ctx.lineTo(3, -13);
          ctx.stroke();
          ctx.strokeStyle = "#c39a5d";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-1, -3);
          ctx.lineTo(2, -4);
          ctx.stroke();
          ctx.fillStyle = "#f47836";
          ctx.beginPath();
          ctx.moveTo(-4, -12);
          ctx.quadraticCurveTo(-8, -20, 1, -28);
          ctx.quadraticCurveTo(0, -21, 5, -19);
          ctx.quadraticCurveTo(9, -12, 2, -10);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#ffe38a";
          ctx.beginPath();
          ctx.moveTo(-1, -13);
          ctx.quadraticCurveTo(-3, -18, 2, -22);
          ctx.quadraticCurveTo(1, -17, 4, -15);
          ctx.quadraticCurveTo(4, -12, -1, -13);
          ctx.fill();
        } else if (tool.id === "rope") {
          ctx.lineCap = "round";
          ctx.strokeStyle = "#70583d";
          ctx.lineWidth = 5;
          [-5, 0, 5].forEach((offset) => {
            ctx.beginPath();
            ctx.ellipse(offset, -7, 7, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.strokeStyle = "#d0b183";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -7, 7, 8, 0, 0.2, Math.PI * 1.8);
          ctx.moveTo(5, -1);
          ctx.quadraticCurveTo(11, 3, 8, 7);
          ctx.stroke();
        } else {
          ctx.lineCap = "round";
          ctx.strokeStyle = "#795735";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-7, 5);
          ctx.lineTo(6, -13);
          ctx.stroke();
          ctx.strokeStyle = "#c1d0c8";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-8, -14);
          ctx.quadraticCurveTo(0, -21, 11, -15);
          ctx.lineTo(7, -9);
          ctx.stroke();
          ctx.strokeStyle = "#e0e8dd";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-6, -14);
          ctx.quadraticCurveTo(1, -19, 9, -15);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = "#e4e9d8";
        ctx.font = `${Math.max(8, h * 0.012)}px Consolas, "Courier New", monospace`;
        ctx.textAlign = "center";
        ctx.fillText(tool.name.toUpperCase(), x, y - h * 0.055);
      });
    }

    drawSurvivalItems(ctx, w, h, state) {
      requiredItemsForLevel(state.level.number).forEach((item, index) => {
        if (state.inventory[item.id]) return;

        const x = w * item.x;
        const bob = Math.sin(state.elapsed * 3.2 + index * 1.3) * h * 0.006;
        const y = h * item.y - bob;
        const glowRadius = h * 0.06;
        const pulse = 0.82 + Math.sin(state.elapsed * 2.4 + index) * 0.18;
        const glow = ctx.createRadialGradient(x, y - h * 0.025, 0, x, y - h * 0.025, glowRadius);
        glow.addColorStop(0, `${item.color}${Math.round(45 * pulse).toString(16).padStart(2, "0")}`);
        glow.addColorStop(1, `${item.color}00`);
        ctx.fillStyle = glow;
        ctx.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(Math.min(1.2, h / 560), Math.min(1.2, h / 560));
        ctx.fillStyle = "rgba(4, 8, 14, 0.72)";
        ctx.beginPath();
        ctx.ellipse(0, 3, 11, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (item.id === "medkit") {
          ctx.fillStyle = "#783844";
          ctx.fillRect(-10, -14, 20, 17);
          ctx.fillStyle = "#f2737a";
          ctx.fillRect(-8, -15, 16, 14);
          ctx.fillStyle = "#d94f62";
          ctx.fillRect(-4, -19, 8, 5);
          ctx.fillStyle = "#fff0df";
          ctx.fillRect(-2, -12, 4, 10);
          ctx.fillRect(-5, -9, 10, 4);
          ctx.strokeStyle = "#ffd1c2";
          ctx.lineWidth = 1;
          ctx.strokeRect(-8, -15, 16, 14);
        } else if (item.id === "air-filter") {
          ctx.fillStyle = "#326c7b";
          ctx.fillRect(-9, -17, 18, 22);
          ctx.fillStyle = "#72d8e6";
          ctx.fillRect(-7, -15, 14, 17);
          ctx.fillStyle = "#b5f5ee";
          ctx.beginPath();
          ctx.arc(0, -7, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#2d8192";
          [-2, 0, 2].forEach((offset) => ctx.fillRect(offset - 0.6, -10, 1.2, 6));
          ctx.fillStyle = "#283b4b";
          ctx.fillRect(-11, -3, 4, 6);
          ctx.fillRect(7, -3, 4, 6);
          ctx.strokeStyle = "#d0fffa";
          ctx.lineWidth = 1;
          ctx.strokeRect(-7, -15, 14, 17);
        } else if (item.id === "emergency-flare") {
          ctx.save();
          ctx.rotate(-0.2);
          ctx.lineCap = "round";
          ctx.strokeStyle = "#63473b";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(0, 4);
          ctx.lineTo(1, -12);
          ctx.stroke();
          ctx.strokeStyle = "#ff754b";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(1, -5);
          ctx.lineTo(1, -14);
          ctx.stroke();
          ctx.fillStyle = "#ffe6a0";
          ctx.beginPath();
          ctx.moveTo(1, -14);
          ctx.quadraticCurveTo(-7, -23, 1, -29);
          ctx.quadraticCurveTo(0, -22, 7, -20);
          ctx.quadraticCurveTo(10, -14, 1, -14);
          ctx.fill();
          ctx.fillStyle = "#ff704c";
          ctx.beginPath();
          ctx.arc(1, -16, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (item.id === "crystal-cell") {
          ctx.fillStyle = "#433d68";
          ctx.fillRect(-9, -8, 18, 13);
          ctx.fillStyle = "#c69bff";
          ctx.beginPath();
          ctx.moveTo(0, -24);
          ctx.lineTo(8, -11);
          ctx.lineTo(0, -5);
          ctx.lineTo(-8, -11);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#f0d7ff";
          ctx.beginPath();
          ctx.moveTo(0, -21);
          ctx.lineTo(1, -12);
          ctx.lineTo(-4, -11);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#d7baff";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-9, -8, 18, 13);
          ctx.fillStyle = "#75e2ed";
          ctx.fillRect(-3, 1, 6, 2);
        } else if (item.id === "signal-beacon") {
          ctx.strokeStyle = "#7de6d1";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(0, -23);
          ctx.moveTo(-5, -20);
          ctx.quadraticCurveTo(-10, -15, -5, -11);
          ctx.moveTo(5, -20);
          ctx.quadraticCurveTo(10, -15, 5, -11);
          ctx.stroke();
          ctx.fillStyle = "#365a61";
          ctx.fillRect(-8, -12, 16, 16);
          ctx.fillStyle = "#a5f278";
          ctx.beginPath();
          ctx.arc(0, -7, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#d9ffbd";
          ctx.beginPath();
          ctx.arc(0, -7, 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#b0f6e8";
          ctx.strokeRect(-8, -12, 16, 16);
        } else if (state.level.number === 3) {
          ctx.fillStyle = `${item.color}55`;
          ctx.beginPath();
          ctx.moveTo(0, -25);
          ctx.lineTo(11, -11);
          ctx.lineTo(0, 3);
          ctx.lineTo(-11, -11);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
          ctx.beginPath();
          ctx.moveTo(0, -21);
          ctx.lineTo(1, -11);
          ctx.lineTo(-6, -10);
          ctx.stroke();
        } else if (state.level.number === 4) {
          ctx.fillStyle = "#33211e";
          ctx.fillRect(-11, -13, 22, 17);
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(-11, -13, 22, 17);
          ctx.beginPath();
          ctx.moveTo(-6, -13);
          ctx.lineTo(-4, -19);
          ctx.lineTo(4, -19);
          ctx.lineTo(6, -13);
          ctx.stroke();
          ctx.fillStyle = item.color;
          ctx.fillRect(-2, -8, 4, 8);
          ctx.fillRect(-5, -5, 10, 3);
        } else {
          ctx.fillStyle = "#302735";
          ctx.fillRect(-9, -15, 18, 21);
          ctx.fillStyle = item.color;
          ctx.fillRect(-6, -12, 12, 15);
          ctx.fillRect(-3, -19, 6, 4);
          ctx.fillStyle = "#fff4cb";
          ctx.fillRect(-1, -10, 2, 9);
          ctx.fillRect(-4, -7, 8, 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
          ctx.strokeRect(-6, -12, 12, 15);
        }
        ctx.restore();

        ctx.fillStyle = worldFor(state.level.number).theme ? "#f3eee1" : "#d7f0ee";
        ctx.font = `${Math.max(8, h * 0.011)}px Consolas, "Courier New", monospace`;
        ctx.textAlign = "center";
        ctx.fillText(item.name.toUpperCase(), x, y - h * 0.055);
      });
    }

    drawCollectionEffect(ctx, w, h, effect) {
      if (!effect) return;
      const progress = Math.min(1, effect.elapsed / 0.72);
      const alpha = 1 - progress;
      const x = w * effect.x;
      const y = h * effect.y - h * progress * 0.045;
      const spread = h * (0.014 + progress * 0.045);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = effect.color;
      for (let index = 0; index < 8; index += 1) {
        const angle = (Math.PI * 2 * index) / 8;
        const particleX = x + Math.cos(angle) * spread;
        const particleY = y + Math.sin(angle) * spread;
        ctx.beginPath();
        ctx.arc(particleX, particleY, Math.max(1.5, h * 0.003), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = "center";
      ctx.font = `${Math.max(9, h * 0.014)}px Consolas, "Courier New", monospace`;
      ctx.fillText(`${effect.name.toUpperCase()} ACQUIRED`, x, y - h * 0.055);
      ctx.restore();
    }

    drawCollapseHazards(ctx, w, h, state) {
      state.collapseRocks.forEach((rock) => {
        const zone = rock.zone;
        const x = w * zone.x;
        const surfaceY = h * zone.impactY;

        if (rock.phase === "warning") {
          const warningProgress = zone.warningDuration - rock.timer;
          const pulse = 0.5 + Math.sin(warningProgress * 18) * 0.5;
          const radius = w * zone.radiusX * 1.8;
          const glow = ctx.createRadialGradient(x, surfaceY, 0, x, surfaceY, radius * 2.4);
          glow.addColorStop(0, `rgba(242, 106, 69, ${0.14 + pulse * 0.12})`);
          glow.addColorStop(1, "rgba(242, 106, 69, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(x - radius * 2.4, surfaceY - h * 0.055, radius * 4.8, h * 0.11);

          ctx.strokeStyle = `rgba(255, 143, 93, ${0.42 + pulse * 0.5})`;
          ctx.lineWidth = Math.max(1.5, w * 0.0015);
          ctx.beginPath();
          ctx.ellipse(x, surfaceY, radius, h * 0.014, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, surfaceY - h * 0.035);
          ctx.lineTo(x - w * 0.009, surfaceY - h * 0.019);
          ctx.lineTo(x + w * 0.009, surfaceY - h * 0.019);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 151, 98, ${0.62 + pulse * 0.35})`;
          ctx.fill();

          ctx.strokeStyle = `rgba(195, 164, 119, ${0.45 + pulse * 0.4})`;
          ctx.lineWidth = Math.max(1, w * 0.001);
          ctx.beginPath();
          ctx.moveTo(x - w * 0.018, h * zone.ceilingY);
          ctx.lineTo(x - w * 0.006, h * (zone.ceilingY + 0.015));
          ctx.lineTo(x + w * 0.002, h * (zone.ceilingY + 0.009));
          ctx.lineTo(x + w * 0.016, h * (zone.ceilingY + 0.024));
          ctx.stroke();

          ctx.fillStyle = "#ffd1a2";
          ctx.font = `${Math.max(8, h * 0.011)}px Consolas, "Courier New", monospace`;
          ctx.textAlign = "center";
          ctx.fillText("ROCKFALL", x, surfaceY - h * 0.046);
        } else if (rock.phase === "falling" || rock.phase === "impact") {
          this.drawCollapseRock(ctx, w, h, rock);
        }
      });
    }

    drawCollapseRock(ctx, w, h, rock) {
      const zone = rock.zone;
      const x = w * zone.x;
      const radiusX = w * zone.radiusX;
      const radiusY = h * zone.radiusY;
      const centerY = h * rock.y + radiusY;
      const shade = rock.phase === "impact";
      const stone = ctx.createLinearGradient(x - radiusX, centerY - radiusY, x + radiusX, centerY + radiusY);
      stone.addColorStop(0, shade ? "#756e5e" : "#aaa18c");
      stone.addColorStop(0.52, shade ? "#4c5043" : "#74796a");
      stone.addColorStop(1, "#343c34");

      ctx.save();
      ctx.translate(x, centerY);
      ctx.beginPath();
      ctx.moveTo(-radiusX * 0.78, -radiusY * 0.48);
      ctx.lineTo(-radiusX * 0.22, -radiusY);
      ctx.lineTo(radiusX * 0.46, -radiusY * 0.84);
      ctx.lineTo(radiusX, -radiusY * 0.1);
      ctx.lineTo(radiusX * 0.62, radiusY * 0.64);
      ctx.lineTo(-radiusX * 0.04, radiusY);
      ctx.lineTo(-radiusX * 0.88, radiusY * 0.48);
      ctx.closePath();
      ctx.fillStyle = stone;
      ctx.fill();
      ctx.strokeStyle = "#293029";
      ctx.lineWidth = Math.max(1.5, w * 0.0018);
      ctx.stroke();

      ctx.strokeStyle = shade ? "rgba(34, 39, 32, 0.8)" : "rgba(224, 214, 188, 0.48)";
      ctx.lineWidth = Math.max(1, w * 0.001);
      ctx.beginPath();
      ctx.moveTo(-radiusX * 0.22, -radiusY * 0.68);
      ctx.lineTo(radiusX * 0.08, -radiusY * 0.08);
      ctx.lineTo(-radiusX * 0.16, radiusY * 0.48);
      ctx.moveTo(radiusX * 0.34, -radiusY * 0.62);
      ctx.lineTo(radiusX * 0.12, -radiusY * 0.08);
      ctx.stroke();
      ctx.restore();
    }

    drawCollapseEffects(ctx, w, h, state) {
      state.collapseImpacts.forEach((impact) => {
        const progress = Math.min(1, impact.elapsed / (impact.duration || 0.42));
        const intensity = impact.intensity || 1;
        const x = w * impact.x;
        const y = h * impact.y;
        const radiusX = w * (0.012 + progress * 0.035) * intensity;
        const radiusY = h * (0.006 + progress * 0.012) * intensity;
        ctx.save();
        ctx.globalAlpha = (1 - progress) * 0.42;
        ctx.fillStyle = "#c6b99b";
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = (1 - progress) * 0.62;
        ctx.strokeStyle = "#e7c999";
        ctx.lineWidth = Math.max(1, w * 0.0014);
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX * 0.62, radiusY * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      state.debrisParticles.forEach((particle) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.ellipse(
          w * particle.x,
          h * particle.y,
          w * particle.radiusX,
          h * particle.radiusY,
          particle.rotation,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      });
    }

    drawFog(ctx, w, h, elapsed) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const haze = ctx.createLinearGradient(0, h * 0.57, 0, h * 0.94);
      haze.addColorStop(0, "rgba(164, 184, 150, 0)");
      haze.addColorStop(0.45, "rgba(164, 184, 150, 0.045)");
      haze.addColorStop(1, "rgba(120, 146, 127, 0.08)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.57, w, h * 0.37);

      [
        [0.3 + Math.sin(elapsed * 0.12) * 0.035, 0.75, 0.3, 0.11],
        [0.68 + Math.sin(elapsed * 0.1 + 1.7) * 0.04, 0.82, 0.34, 0.13],
        [0.48 + Math.sin(elapsed * 0.08 + 3) * 0.025, 0.68, 0.24, 0.08]
      ].forEach(([x, y, radiusX, radiusY], index) => {
        const cx = w * x;
        const cy = h * y;
        const radius = w * radiusX;
        const fog = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        fog.addColorStop(0, index === 1 ? "rgba(168, 193, 162, 0.075)" : "rgba(168, 193, 162, 0.055)");
        fog.addColorStop(1, "rgba(168, 193, 162, 0)");
        ctx.fillStyle = fog;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, h * radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    poseFor(animation, time, pose) {
      if (animation === "walking" || animation === "running") {
        const running = animation === "running";
        const cycle = Math.sin(time * (running ? 13 : 8));
        pose.bob = Math.abs(cycle) * (running ? 2.5 : 1.5);
        pose.lean = running ? 0.14 : 0.035;
        pose.armSwing = cycle * (running ? 0.48 : 0.3);
        pose.legSwing = cycle * (running ? 0.58 : 0.38);
        pose.armRaise = 0;
        pose.tuck = 0;
        pose.tilt = 0;
        pose.shake = 0;
        return pose;
      }

      if (animation === "jumping") {
        pose.bob = 0;
        pose.lean = 0.06;
        pose.armSwing = 0;
        pose.legSwing = 0;
        pose.armRaise = 0.86;
        pose.tuck = 0.78;
        pose.tilt = -0.04;
        pose.shake = 0;
        return pose;
      }
      if (animation === "falling") {
        pose.bob = 0;
        pose.lean = -0.035;
        pose.armSwing = 0.18;
        pose.legSwing = 0.12;
        pose.armRaise = 0.62;
        pose.tuck = 0.3;
        pose.tilt = 0.13;
        pose.shake = 0;
        return pose;
      }
      if (animation === "damage") {
        pose.bob = 0;
        pose.lean = -0.2;
        pose.armSwing = 0;
        pose.legSwing = 0.1;
        pose.armRaise = 0.34;
        pose.tuck = 0.12;
        pose.tilt = 0;
        pose.shake = Math.sin(time * 42) * 2.8;
        return pose;
      }

      pose.bob = Math.sin(time * 2.2) * 0.8;
      pose.lean = 0;
      pose.armSwing = Math.sin(time * 1.8) * 0.035;
      pose.legSwing = 0;
      pose.armRaise = 0;
      pose.tuck = 0;
      pose.tilt = 0;
      pose.shake = 0;
      return pose;
    }

    drawExplorerArm(ctx, side, swing, raise) {
      ctx.save();
      ctx.translate(side * 13, -52);
      ctx.rotate(-side * swing - side * raise * 1.9);
      ctx.lineCap = "round";
      ctx.lineWidth = 8;
      ctx.strokeStyle = "#526044";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * 2, 12);
      ctx.lineTo(side * 1.5, 22);
      ctx.stroke();
      ctx.strokeStyle = "#8b9368";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(side * 2, 12);
      ctx.lineTo(side * 1.5, 17);
      ctx.stroke();
      ctx.fillStyle = "#c5a475";
      ctx.beginPath();
      ctx.ellipse(side * 1.5, 23, 3.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawExplorerLeg(ctx, side, swing, tuck) {
      ctx.save();
      ctx.translate(side * 6, -25);
      ctx.rotate(side * swing + tuck * 0.62);
      ctx.fillStyle = "#30392f";
      ctx.beginPath();
      ctx.moveTo(-4.5, -2);
      ctx.lineTo(4.5, -2);
      ctx.lineTo(5, 12);
      ctx.lineTo(3.5, 21);
      ctx.lineTo(-4, 21);
      ctx.lineTo(-5, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#a19a69";
      ctx.fillRect(-4, 7, 8, 2.5);
      ctx.fillStyle = "#171d18";
      ctx.beginPath();
      ctx.moveTo(-4, 18);
      ctx.lineTo(3.5, 18);
      ctx.lineTo(8, 22);
      ctx.lineTo(7, 25);
      ctx.lineTo(-6, 25);
      ctx.lineTo(-8, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(198, 187, 132, 0.48)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, 23);
      ctx.lineTo(6, 23);
      ctx.stroke();
      ctx.restore();
    }

    drawExplorer(ctx, w, h, player, elapsed) {
      const x = w * player.x;
      const y = h * player.y;
      const scale = Math.min(w / 900, h / 560, 1.15);
      const from = this.poseFor(player.previousAnimation, player.previousAnimationTime, this.explorerPoseFrom);
      const to = this.poseFor(player.animation, player.animationTime, this.explorerPoseTo);
      const blend = player.transition * player.transition * (3 - 2 * player.transition);
      const pose = this.explorerPose;
      pose.bob = from.bob + (to.bob - from.bob) * blend;
      pose.lean = from.lean + (to.lean - from.lean) * blend;
      pose.armSwing = from.armSwing + (to.armSwing - from.armSwing) * blend;
      pose.legSwing = from.legSwing + (to.legSwing - from.legSwing) * blend;
      pose.armRaise = from.armRaise + (to.armRaise - from.armRaise) * blend;
      pose.tuck = from.tuck + (to.tuck - from.tuck) * blend;
      pose.tilt = from.tilt + (to.tilt - from.tilt) * blend;
      pose.shake = from.shake + (to.shake - from.shake) * blend;

      ctx.fillStyle = "rgba(5, 8, 6, 0.36)";
      ctx.beginPath();
      ctx.ellipse(x, y + 3 * scale, 21 * scale, 5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      const lampX = x + player.facing * 6 * scale;
      const lampY = y - 71 * scale;
      const lampFlicker = 0.91 + Math.sin(elapsed * 8 + x * 0.03) * 0.07;
      const beam = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, h * 0.42 * lampFlicker);
      beam.addColorStop(0, `rgba(213, 237, 150, ${0.23 * lampFlicker})`);
      beam.addColorStop(1, "rgba(213, 237, 150, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lampX, lampY);
      ctx.lineTo(x - w * 0.24, h * 0.2);
      ctx.lineTo(x + w * 0.27, h * 0.2);
      ctx.closePath();
      ctx.fill();

      if (player.invulnerability > 0 && Math.floor(player.invulnerability * 12) % 2 === 0) return;
      ctx.save();
      ctx.translate(x + pose.shake * scale, y - pose.bob);
      ctx.scale(scale * player.facing, scale);
      ctx.rotate(pose.tilt + pose.lean);

      ctx.fillStyle = "#3e4a39";
      ctx.beginPath();
      ctx.moveTo(9, -53);
      ctx.lineTo(20, -50);
      ctx.lineTo(21, -32);
      ctx.lineTo(8, -30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#a39a67";
      ctx.fillRect(12, -48, 7, 2);
      ctx.fillStyle = "#20271f";
      ctx.fillRect(13, -43, 6, 8);

      this.drawExplorerLeg(ctx, -1, pose.legSwing, pose.tuck);
      this.drawExplorerLeg(ctx, 1, -pose.legSwing, pose.tuck);

      ctx.fillStyle = "#46543e";
      ctx.beginPath();
      ctx.moveTo(-13, -54);
      ctx.quadraticCurveTo(-8, -60, 0, -59);
      ctx.quadraticCurveTo(10, -59, 14, -53);
      ctx.lineTo(12, -31);
      ctx.quadraticCurveTo(0, -26, -13, -32);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#68734d";
      ctx.beginPath();
      ctx.moveTo(-7, -55);
      ctx.lineTo(7, -55);
      ctx.lineTo(9, -34);
      ctx.lineTo(0, -31);
      ctx.lineTo(-8, -35);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#b8a86d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -54);
      ctx.lineTo(0, -34);
      ctx.moveTo(-7, -49);
      ctx.lineTo(7, -49);
      ctx.stroke();
      ctx.fillStyle = "#d0bd7a";
      ctx.fillRect(-2, -34, 4, 3);

      this.drawExplorerArm(ctx, -1, pose.armSwing, pose.armRaise);
      this.drawExplorerArm(ctx, 1, pose.armSwing, pose.armRaise);

      ctx.fillStyle = "#c39a72";
      ctx.beginPath();
      ctx.ellipse(0, -65, 8.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#232b24";
      ctx.beginPath();
      ctx.ellipse(player.facing, -65, 7.5, 5.2, 0, -Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = "#66734e";
      ctx.beginPath();
      ctx.moveTo(-12, -66);
      ctx.quadraticCurveTo(-13, -80, 0, -81);
      ctx.quadraticCurveTo(13, -80, 12, -66);
      ctx.lineTo(8, -63);
      ctx.lineTo(-9, -63);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#a2a46a";
      ctx.beginPath();
      ctx.ellipse(0, -65, 13, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d5f36b";
      ctx.beginPath();
      ctx.arc(player.facing * 7, -72, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff2b0";
      ctx.beginPath();
      ctx.arc(player.facing * 7, -72, 1.4, 0, Math.PI * 2);
      ctx.fill();

      if (player.animation === "damage" && Math.sin(player.animationTime * 42) > -0.1) {
        ctx.strokeStyle = "rgba(255, 104, 79, 0.92)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -43, 19, 27, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawMotes(ctx, elapsed) {
      this.motes.forEach((mote) => {
        const driftedX = (mote.x + Math.sin(elapsed * 0.35 + mote.phase) * mote.drift + this.width) % this.width;
        const alpha = 0.18 + (Math.sin(elapsed * 1.2 + mote.phase) + 1) * 0.16;
        ctx.fillStyle = `rgba(218, 237, 171, ${alpha})`;
        ctx.beginPath();
        ctx.arc(driftedX, mote.y + Math.cos(elapsed * 0.24 + mote.phase) * 5, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.gameFrame = this.canvas.closest(".game-frame");
      this.startupScreen = document.getElementById("startup-screen");
      this.gameScreen = document.getElementById("game-screen");
      this.touchControls = document.getElementById("touch-controls");
      this.touchButtons = Array.from(this.touchControls.querySelectorAll("[data-touch-action]"));
      this.mainMenu = document.getElementById("main-menu");
      this.instructionsView = document.getElementById("instructions-view");
      this.controlsView = document.getElementById("controls-view");
      this.levelSelectView = document.getElementById("level-select-view");
      this.levelSelectHeading = document.getElementById("level-select-heading");
      this.levelSelectButtons = Array.from(this.levelSelectView.querySelectorAll("[data-level-number]"));
      this.levelSelectBackButton = document.getElementById("level-select-back-button");
      this.instructionsHeading = document.getElementById("instructions-heading");
      this.controlsHeading = document.getElementById("controls-heading");
      this.loadingBlock = document.getElementById("loading-block");
      this.loadingProgress = document.getElementById("loading-progress");
      this.progressFill = document.getElementById("progress-fill");
      this.loadingPercent = document.getElementById("loading-percent");
      this.loadingLabel = document.getElementById("loading-label");
      this.loadingNote = document.getElementById("loading-note");
      this.beginButton = document.getElementById("begin-button");
      this.instructionsButton = document.getElementById("instructions-button");
      this.controlsButton = document.getElementById("controls-button");
      this.instructionsBackButton = document.getElementById("instructions-back-button");
      this.controlsBackButton = document.getElementById("controls-back-button");
      this.soundToggle = document.getElementById("sound-toggle");
      this.soundToggleLabel = document.getElementById("sound-toggle-label");
      this.soundVolume = document.getElementById("sound-volume");
      this.soundVolumeValue = document.getElementById("sound-volume-value");
      this.pauseButton = document.getElementById("pause-button");
      this.returnButton = document.getElementById("return-button");
      this.restartButton = document.getElementById("restart-button");
      this.completionScreen = document.getElementById("completion-screen");
      this.completionHeading = document.getElementById("completion-heading");
      this.completionMessage = document.getElementById("completion-message");
      this.completionBadge = document.getElementById("completion-badge");
      this.completionScore = document.getElementById("completion-score");
      this.completionItems = document.getElementById("completion-items");
      this.completionCheckpoints = document.getElementById("completion-checkpoints");
      this.continueLevel2Button = document.getElementById("continue-level2-button");
      this.completionReturnButton = document.getElementById("completion-return-button");
      this.playAgainButton = document.getElementById("play-again-button");
      this.levelBadge = document.getElementById("level-badge");
      this.sceneSector = document.getElementById("scene-sector");
      this.sceneArea = document.getElementById("scene-area");
      this.gameHeading = document.getElementById("game-heading");
      this.gameMessage = document.getElementById("game-message");
      this.levelObjective = document.getElementById("level-objective");
      this.toolProgress = document.getElementById("tool-progress");
      this.fieldKitSection = document.getElementById("field-kit-section");
      this.survivalItemsSection = document.getElementById("survival-items-section");
      this.survivalItemProgress = document.getElementById("survival-item-progress");
      this.survivalInventory = document.getElementById("survival-inventory");
      this.scoreCount = document.getElementById("score-count");
      this.challengeTimer = document.getElementById("challenge-timer");
      this.challengeTime = document.getElementById("challenge-time");
      this.healthHud = document.getElementById("health-hud");
      this.healthMeter = document.getElementById("health-meter");
      this.healthCount = document.getElementById("health-count");
      this.errorMessage = document.getElementById("error-message");
      this.renderer = new CaveRenderer(this.canvas);
      this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.soundEnabled = true;
      this.volume = Number(this.soundVolume.value) / 100;
      this.menuReturnFocus = null;
      this.unlockedLevel = readUnlockedLevel();
      this.audioContext = null;
      this.masterGain = null;
      this.audioUnavailable = false;
      this.audioUnavailableWarned = false;
      this.ambientNodes = [];
      this.ambientSources = [];
      this.footstepTimer = 0;
      this.state = {
        mode: "title",
        elapsed: 0,
        score: 0,
        reducedMotion: this.reducedMotion,
        healthDamageTimer: 0,
        player: createPlayer(),
        input: { keys: new Set(), jumpQueued: false },
        level: {
          number: 1,
          checkpointIndex: 0,
          complete: false,
          gameOver: false,
          gameOverReason: null,
          timeRemaining: null,
          scoreAtStart: 0,
          inventoryAtStart: createInventory()
        },
        inventory: createInventory(),
        collectionEffect: null,
        movingPlatforms: createMovingPlatforms(1),
        collapsingPlatforms: createCollapsingPlatforms(1),
        movingObstacles: createMovingObstacles(1),
        collapseRocks: createCollapseRocks(1),
        collapseImpacts: [],
        debrisParticles: [],
        collapseRecovery: 0,
        collapseShake: 0
      };
      this.frameHandle = null;
      this.lastFrameTime = 0;
      this.keyboardKeys = new Set();
      this.touchPointers = new Map();
      this.resizeObserver = null;

      this.handleResize = this.handleResize.bind(this);
      this.handleFrame = this.handleFrame.bind(this);
      this.handleStart = this.handleStart.bind(this);
      this.handleRestart = this.handleRestart.bind(this);
      this.handleInstructions = this.handleInstructions.bind(this);
      this.handleControls = this.handleControls.bind(this);
      this.handleMenuBack = this.handleMenuBack.bind(this);
      this.handleSoundToggle = this.handleSoundToggle.bind(this);
      this.handleVolumeChange = this.handleVolumeChange.bind(this);
      this.handleContinueLevel2 = this.handleContinueLevel2.bind(this);
      this.handlePause = this.handlePause.bind(this);
      this.handleReturn = this.handleReturn.bind(this);
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
      this.handleTouchPointerDown = this.handleTouchPointerDown.bind(this);
      this.handleTouchPointerEnd = this.handleTouchPointerEnd.bind(this);
      this.handleTouchControlClick = this.handleTouchControlClick.bind(this);
      this.clearInput = this.clearInput.bind(this);
    }

    initialize() {
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("orientationchange", this.handleResize);
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
      window.addEventListener("blur", this.clearInput);
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
      if (window.ResizeObserver) {
        this.resizeObserver = new window.ResizeObserver(this.handleResize);
        this.resizeObserver.observe(this.gameFrame);
      }
      this.touchButtons.forEach((button) => {
        button.addEventListener("pointerdown", this.handleTouchPointerDown);
        button.addEventListener("pointerup", this.handleTouchPointerEnd);
        button.addEventListener("pointercancel", this.handleTouchPointerEnd);
        button.addEventListener("lostpointercapture", this.handleTouchPointerEnd);
        button.addEventListener("click", this.handleTouchControlClick);
      });

      BOOT_STEPS.forEach((step, index) => {
        window.setTimeout(() => {
          if (index === 0) this.handleResize();
          if (index === 1) {
            this.beginButton.addEventListener("click", this.handleStart);
            this.restartButton.addEventListener("click", this.handleRestart);
            this.instructionsButton.addEventListener("click", this.handleInstructions);
            this.controlsButton.addEventListener("click", this.handleControls);
            this.instructionsBackButton.addEventListener("click", this.handleMenuBack);
            this.controlsBackButton.addEventListener("click", this.handleMenuBack);
            this.levelSelectBackButton.addEventListener("click", this.handleMenuBack);
            this.levelSelectButtons.forEach((button) => {
              button.addEventListener("click", (event) => this.handleLevelSelect(event));
            });
            this.soundToggle.addEventListener("click", this.handleSoundToggle);
            this.soundVolume.addEventListener("input", this.handleVolumeChange);
            this.continueLevel2Button.addEventListener("click", this.handleContinueLevel2);
            this.playAgainButton.addEventListener("click", this.handlePlayAgain);
            this.pauseButton.addEventListener("click", this.handlePause);
            this.returnButton.addEventListener("click", this.handleReturn);
            this.completionReturnButton.addEventListener("click", this.handleReturn);
          }
          if (index === BOOT_STEPS.length - 1) {
            this.loadingBlock.hidden = true;
            this.mainMenu.hidden = false;
            this.beginButton.hidden = false;
            this.startLoop();
          }
          this.setProgress(step.progress, step.label, step.note);
        }, 320 * (index + 1));
      });
    }

    setProgress(value, label, note) {
      this.progressFill.style.width = `${value}%`;
      this.loadingProgress.setAttribute("aria-valuenow", String(value));
      this.loadingPercent.textContent = `${value}%`;
      this.loadingLabel.textContent = label;
      this.loadingNote.textContent = note;
    }

    handleInstructions() {
      this.menuReturnFocus = this.instructionsButton;
      this.mainMenu.hidden = true;
      this.controlsView.hidden = true;
      this.instructionsView.hidden = false;
      this.instructionsHeading.focus();
    }

    handleControls() {
      this.menuReturnFocus = this.controlsButton;
      this.mainMenu.hidden = true;
      this.instructionsView.hidden = true;
      this.controlsView.hidden = false;
      this.controlsHeading.focus();
    }

    handleMenuBack() {
      this.instructionsView.hidden = true;
      this.controlsView.hidden = true;
      this.levelSelectView.hidden = true;
      this.mainMenu.hidden = false;
      const returnFocus = this.menuReturnFocus || this.beginButton;
      this.menuReturnFocus = null;
      returnFocus.focus();
    }

    handleSoundToggle() {
      this.soundEnabled = !this.soundEnabled;
      this.soundToggle.setAttribute("aria-pressed", String(this.soundEnabled));
      this.soundToggle.dataset.enabled = String(this.soundEnabled);
      this.soundToggleLabel.textContent = `SOUND EFFECTS: ${this.soundEnabled ? "ON" : "OFF"}`;
      if (this.soundEnabled) {
        this.ensureAudioContext();
        this.updateMasterGain();
        this.startCaveAmbience();
      } else {
        this.stopCaveAmbience();
        this.updateMasterGain();
      }
    }

    handleVolumeChange() {
      const percent = Number(this.soundVolume.value);
      this.volume = percent / 100;
      this.soundVolumeValue.value = `${percent}%`;
      this.soundVolumeValue.textContent = `${percent}%`;
      if (this.soundEnabled) this.ensureAudioContext();
      this.updateMasterGain();
    }

    startLoop() {
      if (
        this.frameHandle !== null ||
        !["title", "playing"].includes(this.state.mode)
      ) {
        return;
      }
      this.lastFrameTime = 0;
      this.frameHandle = window.requestAnimationFrame(this.handleFrame);
    }

    handleFrame(timestamp) {
      this.frameHandle = null;
      if (!["title", "playing"].includes(this.state.mode)) {
        this.lastFrameTime = 0;
        return;
      }

      const elapsedDelta = this.lastFrameTime
        ? Math.max(0, (timestamp - this.lastFrameTime) / 1000)
        : 0;
      const delta = Math.min(elapsedDelta, 0.05);
      this.lastFrameTime = timestamp;
      this.update(delta, elapsedDelta);
      this.render();
      if (
        this.frameHandle === null &&
        ["title", "playing"].includes(this.state.mode)
      ) {
        this.frameHandle = window.requestAnimationFrame(this.handleFrame);
      }
    }

    transitionTo(nextMode) {
      const currentMode = this.state.mode;
      if (currentMode === nextMode) return true;
      const allowedModes = GAME_STATE_TRANSITIONS[currentMode] || [];
      if (!allowedModes.includes(nextMode)) {
        console.warn(`Blocked invalid game state transition: ${currentMode} -> ${nextMode}.`);
        return false;
      }
      this.state.mode = nextMode;
      return true;
    }

    update(delta, elapsedDelta = delta) {
      if (!this.reducedMotion) this.state.elapsed += delta;
      if (this.state.healthDamageTimer > 0) {
        this.state.healthDamageTimer = Math.max(0, this.state.healthDamageTimer - delta);
        if (this.state.healthDamageTimer === 0) this.healthHud.dataset.damaged = "false";
      }
      if (this.state.mode !== "playing" || this.state.level.complete || this.state.level.gameOver) return;
      if (Number.isFinite(this.state.level.timeRemaining)) {
        this.advanceChallengeTimer(elapsedDelta);
        if (this.state.level.gameOver) return;
      }
      if (this.state.collectionEffect) {
        this.state.collectionEffect.elapsed += delta;
        if (this.state.collectionEffect.elapsed >= 0.72) this.state.collectionEffect = null;
      }

      const player = this.state.player;
      const world = this.getWorld();
      this.updateMovingPlatforms(player);
      this.updateCollapsingPlatforms(player, delta);
      this.updateMovingObstacles(delta);
      const platforms = this.getPlatforms();
      const keys = this.state.input.keys;
      player.damageTimer = Math.max(0, player.damageTimer - delta);
      player.invulnerability = Math.max(0, player.invulnerability - delta);

      const direction = Number(keys.has("arrowright") || keys.has("d")) -
        Number(keys.has("arrowleft") || keys.has("a"));
      if (direction) player.facing = direction;
      const running = keys.has("shift");
      const targetVelocity = direction * (running ? 0.62 : 0.38);
      if (player.damageTimer > 0) {
        player.vx *= Math.max(0, 1 - delta * 3);
      } else {
        player.vx += (targetVelocity - player.vx) * Math.min(1, delta * 12);
      }

      if (player.grounded && !this.hasPlatformSupport(player)) {
        player.grounded = false;
        player.platformId = null;
      }
      if (this.state.input.jumpQueued) {
        if (player.grounded && player.damageTimer === 0) {
          player.vy = -1.02;
          player.grounded = false;
          this.playJumpSound();
        }
        this.state.input.jumpQueued = false;
      }

      const previousX = player.x;
      const halfWidth = world.playerHalfWidth;
      player.x += player.vx * delta;
      const minX = world.minX + halfWidth;
      const maxX = world.maxX - halfWidth;
      if (player.x < minX || player.x > maxX) {
        player.x = Math.max(minX, Math.min(maxX, player.x));
        player.vx = 0;
      }
      this.resolvePlatformSides(player, previousX);

      const previousY = player.y;
      if (!player.grounded) {
        const fastFall = keys.has("arrowdown") || keys.has("s");
        player.vy += 2.5 * delta * (fastFall ? 1.8 : 1);
      } else {
        player.vy = 0;
      }
      let nextY = player.y + player.vy * delta;
      let landingY = null;
      let landingPlatformId = null;

      if (player.vy >= 0) {
        platforms.forEach(([x, y, width, , platformId]) => {
          const overlapsX = player.x + halfWidth > x && player.x - halfWidth < x + width;
          if (overlapsX && previousY <= y && nextY >= y && (landingY === null || y < landingY)) {
            landingY = y;
            landingPlatformId = platformId;
          }
        });
        if (
          previousY <= world.floorY &&
          nextY >= world.floorY &&
          (landingY === null || world.floorY < landingY)
        ) {
          landingY = world.floorY;
          landingPlatformId = null;
        }
      } else {
        platforms.forEach(([x, y, width, height]) => {
          const overlapsX = player.x + halfWidth > x && player.x - halfWidth < x + width;
          const underside = y + height;
          if (
            overlapsX &&
            previousY - world.playerHeight >= underside &&
            nextY - world.playerHeight <= underside
          ) {
            nextY = underside + world.playerHeight;
            player.vy = 0;
          }
        });
      }

      if (landingY !== null) {
        nextY = landingY;
        player.vy = 0;
        player.grounded = true;
        player.platformId = landingPlatformId;
      } else {
        player.grounded = false;
        player.platformId = null;
      }
      player.y = nextY;

      if (player.grounded && player.invulnerability === 0) {
        const hazard = world.hazards.find(([x, y, radius]) =>
          Math.abs(player.y - y) < 0.025 && Math.abs(player.x - x) < radius + halfWidth
        );
        if (hazard) this.damagePlayer(player, hazard[0]);
      }
      if (player.invulnerability === 0) this.checkMovingObstacleCollisions(player);
      if (this.state.level.gameOver) return;

      player.moving = Math.abs(player.vx) > 0.035;
      const animation = player.damageTimer > 0
        ? "damage"
        : !player.grounded
          ? player.vy < 0 ? "jumping" : "falling"
          : Math.abs(player.vx) > 0.46
            ? "running"
            : player.moving ? "walking" : "idle";

      if (animation !== player.animation) {
        player.previousAnimation = player.animation;
        player.previousAnimationTime = player.animationTime;
        player.animation = animation;
        player.animationTime = 0;
        player.transition = 0;
      } else {
        player.animationTime += delta;
        player.transition = Math.min(1, player.transition + delta * 8);
      }

      this.updateFootsteps(player, delta);
      this.updateCollapseHazards(player, delta);
      if (this.state.level.gameOver) return;
      this.checkLevelProgress(player);
    }

    advanceChallengeTimer(delta) {
      const level = this.state.level;
      const previousTime = level.timeRemaining;
      if (!Number.isFinite(previousTime)) return;

      const timeRemaining = Math.max(0, previousTime - Math.max(0, delta));
      level.timeRemaining = timeRemaining;
      this.updateChallengeTimerHud();

      const previousSecond = Math.ceil(previousTime);
      const currentSecond = Math.ceil(timeRemaining);
      if (previousTime >= TIMER_WARNING_SECONDS && timeRemaining < TIMER_WARNING_SECONDS) {
        this.playTimerWarningSound(false);
      } else if (previousTime >= TIMER_CRITICAL_SECONDS && timeRemaining < TIMER_CRITICAL_SECONDS) {
        this.playTimerWarningSound(true);
      } else if (timeRemaining > 0 && currentSecond < previousSecond) {
        if (timeRemaining < TIMER_CRITICAL_SECONDS) {
          this.playTimerWarningSound(true);
        } else if (currentSecond % TIMER_WARNING_INTERVAL_SECONDS === 0) {
          this.playTimerWarningSound(false);
        }
      }

      if (timeRemaining === 0) this.triggerChallengeTimeout();
    }

    updateFootsteps(player, delta) {
      if (!player.grounded || !player.moving || player.damageTimer > 0) {
        this.footstepTimer = 0;
        return;
      }

      this.footstepTimer -= delta;
      if (this.footstepTimer <= 0) {
        const running = Math.abs(player.vx) > 0.46;
        this.playFootstepSound(running);
        this.footstepTimer = running ? 0.29 : 0.42;
      }
    }

    triggerChallengeTimeout() {
      const state = this.state;
      if (state.level.gameOver || state.level.complete || state.mode !== "playing") return;
      if (!this.transitionTo("gameover")) return;
      state.level.gameOver = true;
      state.level.gameOverReason = "time";
      this.stopCaveAmbience();
      this.playGameOverSound();
      state.player.vx = 0;
      state.player.vy = 0;
      state.player.grounded = true;
      state.player.moving = false;
      this.clearInput();
      this.updateChallengeTimerHud();
      this.updateGamePanel();
      this.stopLoop();
      this.restartButton.focus();
    }

    updateChallengeTimerHud() {
      const level = this.state.level;
      const visible = Number.isFinite(level.timeRemaining);
      this.challengeTimer.hidden = !visible;
      if (!visible) return;

      const secondsLeft = Math.ceil(Math.max(0, level.timeRemaining || 0));
      const minutes = Math.floor(secondsLeft / 60);
      const seconds = secondsLeft % 60;
      const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
      const phase = level.timeRemaining < TIMER_CRITICAL_SECONDS
        ? "critical"
        : level.timeRemaining < TIMER_WARNING_SECONDS ? "warning" : "normal";
      const paused = this.state.mode !== "playing";
      const description = `Time remaining: ${minutes} minute${minutes === 1 ? "" : "s"} ${seconds} second${seconds === 1 ? "" : "s"}`;

      if (this.challengeTime.textContent !== display) this.challengeTime.textContent = display;
      if (this.challengeTimer.dataset.phase !== phase) this.challengeTimer.dataset.phase = phase;
      if (this.challengeTimer.dataset.paused !== String(paused)) {
        this.challengeTimer.dataset.paused = String(paused);
      }
      if (this.challengeTimer.getAttribute("aria-label") !== description) {
        this.challengeTimer.setAttribute("aria-label", description);
      }
    }

    playTimerWarningSound(critical) {
      if (!this.soundEnabled) return;
      const context = this.ensureAudioContext();
      if (!context) return;

      const startTime = context.currentTime;
      const duration = critical ? 0.1 : 0.16;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(critical ? 1040 : 660, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(critical ? 780 : 480, startTime + duration);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.055, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      oscillator.connect(gain);
      gain.connect(this.masterGain || context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    }

    getWorld() {
      return worldFor(this.state.level.number);
    }

    getPlatforms() {
      return platformsForState(this.state);
    }

    updateMovingPlatforms(player) {
      this.state.movingPlatforms.forEach((platform) => {
        platform.previousX = platform.x;
        platform.previousY = platform.y;
        const phase = this.state.elapsed * platform.speed + platform.phase;
        platform.x = platform.baseX + Math.sin(phase) * platform.amplitudeX;
        platform.y = platform.baseY + Math.cos(phase) * platform.amplitudeY;
        if (player.grounded && player.platformId === `moving-${platform.id}`) {
          player.x += platform.x - platform.previousX;
          player.y += platform.y - platform.previousY;
        }
      });
    }

    updateCollapsingPlatforms(player, delta) {
      const world = this.getWorld();
      this.state.collapsingPlatforms.forEach((platformState) => {
        const platform = world.platforms[platformState.platformIndex];
        if (!platform) return;

        if (
          platformState.phase === "stable" &&
          player.grounded &&
          player.platformId === `collapsing-${platformState.id}`
        ) {
          platformState.phase = "warning";
          platformState.timer = platformState.warningDuration;
          this.gameMessage.textContent = "Unstable ledge! Jump clear before it collapses.";
          return;
        }

        if (platformState.phase === "warning") {
          platformState.timer = Math.max(0, platformState.timer - delta);
          if (platformState.timer === 0) {
            platformState.phase = "falling";
            platformState.fallVelocity = 0;
          }
          return;
        }

        if (platformState.phase === "falling") {
          platformState.fallVelocity += 2.8 * delta;
          platformState.fallOffset += platformState.fallVelocity * delta;
          if (platformState.fallOffset >= 0.18) {
            platformState.phase = "collapsed";
            platformState.timer = platformState.recovery;
            const impactY = platform[1] + platformState.fallOffset + platform[3];
            this.state.collapseImpacts.push({
              x: platform[0] + platform[2] * 0.5,
              y: impactY,
              elapsed: 0,
              duration: 0.5,
              intensity: 1.35
            });
            this.playRockImpactSound();
            this.spawnCollapseDebris({
              x: platform[0] + platform[2] * 0.5,
              impactY,
              radiusY: platform[3]
            }, 1.25);
            this.state.collapseShake = Math.max(this.state.collapseShake, 0.4);
          }
          return;
        }

        if (platformState.phase === "collapsed") {
          platformState.timer = Math.max(0, platformState.timer - delta);
          if (platformState.timer === 0) {
            platformState.phase = "reforming";
            platformState.timer = 0.75;
          }
          return;
        }

        if (platformState.phase === "reforming") {
          platformState.timer = Math.max(0, platformState.timer - delta);
          if (platformState.timer === 0) {
            platformState.phase = "stable";
            platformState.fallOffset = 0;
            platformState.fallVelocity = 0;
          }
        }
      });
    }

    updateMovingObstacles(delta) {
      this.state.movingObstacles.forEach((obstacle) => {
        if (obstacle.phase === "warning") {
          obstacle.timer = Math.max(0, obstacle.timer - delta);
          if (obstacle.timer === 0) obstacle.phase = "moving";
          return;
        }

        const previousX = obstacle.x;
        obstacle.x += obstacle.speed * obstacle.direction * delta;
        obstacle.roll += (obstacle.x - previousX) / obstacle.radiusX;
        const reachedEnd = obstacle.direction > 0
          ? obstacle.x >= obstacle.maxX
          : obstacle.x <= obstacle.minX;
        if (reachedEnd) {
          obstacle.x = obstacle.direction > 0 ? obstacle.maxX : obstacle.minX;
          obstacle.direction *= -1;
          obstacle.phase = "warning";
          obstacle.timer = obstacle.warningDuration;
        }
      });
    }

    checkMovingObstacleCollisions(player) {
      const world = this.getWorld();
      this.state.movingObstacles.forEach((obstacle) => {
        if (obstacle.phase !== "moving" || player.invulnerability > 0) return;
        const overlapsX =
          player.x + world.playerHalfWidth > obstacle.x - obstacle.radiusX &&
          player.x - world.playerHalfWidth < obstacle.x + obstacle.radiusX;
        const overlapsY =
          player.y > obstacle.y - obstacle.radiusY &&
          player.y - world.playerHeight < obstacle.y + obstacle.radiusY;
        if (!overlapsX || !overlapsY) return;

        const healthBeforeHit = player.health;
        this.damagePlayer(player, obstacle.x, "A rolling boulder");
        if (player.health !== healthBeforeHit) {
          this.state.collapseImpacts.push({
            x: obstacle.x,
            y: obstacle.y,
            elapsed: 0,
            duration: 0.45,
            intensity: 0.85
          });
          this.spawnCollapseDebris({
            x: obstacle.x,
            impactY: obstacle.y,
            radiusY: obstacle.radiusY
          }, 0.85);
          this.state.collapseShake = Math.max(this.state.collapseShake, 0.32);
        }
      });
    }

    hasPlatformSupport(player) {
      const world = this.getWorld();
      if (player.y >= world.floorY - 0.002) return true;
      return this.getPlatforms().some(([x, y, width]) =>
        Math.abs(player.y - y) < 0.002 &&
        player.x + world.playerHalfWidth > x &&
        player.x - world.playerHalfWidth < x + width
      );
    }

    resolvePlatformSides(player, previousX) {
      const world = this.getWorld();
      const halfWidth = world.playerHalfWidth;
      const bodyTop = player.y - world.playerHeight;
      this.getPlatforms().forEach(([x, y, width, height]) => {
        const overlapsY = player.y > y + 0.002 && bodyTop < y + height;
        if (!overlapsY) return;

        if (player.vx > 0 && previousX + halfWidth <= x && player.x + halfWidth > x) {
          player.x = x - halfWidth;
          player.vx = 0;
        } else if (player.vx < 0 && previousX - halfWidth >= x + width && player.x - halfWidth < x + width) {
          player.x = x + width + halfWidth;
          player.vx = 0;
        }
      });
    }

    damagePlayer(player, hazardX, source = "A cave hazard") {
      if (player.invulnerability > 0 || this.state.level.gameOver) return;
      player.health = Math.max(0, player.health - 1);
      player.damageTimer = 0.62;
      this.state.healthDamageTimer = 0.48;
      this.state.collapseShake = Math.max(this.state.collapseShake, 0.14);
      this.playDamageSound();
      player.previousAnimation = player.animation;
      player.previousAnimationTime = player.animationTime;
      player.animation = "damage";
      player.animationTime = 0;
      player.transition = 0;

      if (player.health === 0) {
        if (!this.transitionTo("gameover")) return;
        this.state.level.gameOver = true;
        this.state.level.gameOverReason = "health";
        this.stopCaveAmbience();
        this.playGameOverSound();
        player.invulnerability = 0;
        player.vx = 0;
        player.vy = 0;
        player.grounded = true;
        player.moving = false;
        this.clearInput();
        this.updateHealthHud();
        this.updateGamePanel();
        this.stopLoop();
        this.restartButton.focus();
        return;
      }

      player.invulnerability = 1.1;
      player.vx = player.x < hazardX ? -0.2 : 0.2;
      player.vy = -0.3;
      player.grounded = false;
      this.updateHealthHud();
      this.gameMessage.textContent = `${source} hit you. Health ${player.health}/${MAX_HEALTH}.`;
    }

    updateCollapseHazards(player, delta) {
      const state = this.state;
      state.collapseRecovery = Math.max(0, state.collapseRecovery - delta);
      state.collapseShake = Math.max(0, state.collapseShake - delta);
      state.collapseImpacts.forEach((impact) => {
        impact.elapsed += delta;
      });
      state.collapseImpacts = state.collapseImpacts.filter((impact) =>
        impact.elapsed < (impact.duration || 0.42)
      );

      state.debrisParticles.forEach((particle) => {
        particle.life -= delta;
        particle.vy += 0.85 * delta;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
      });
      state.debrisParticles = state.debrisParticles.filter((particle) => particle.life > 0);

      let activeCollapseCount = state.collapseRocks.filter((rock) => rock.phase !== "idle").length;
      const maxActiveCollapses = state.level.number === 2 ? 2 : 1;
      state.collapseRocks.forEach((rock) => {
        const zone = rock.zone;
        if (rock.phase === "idle") {
          rock.cooldown = Math.max(0, rock.cooldown - delta);
          const nearbyActiveCollapse = state.collapseRocks.some((activeRock) =>
            activeRock !== rock &&
            activeRock.phase !== "idle" &&
            Math.abs(activeRock.zone.x - zone.x) <= zone.triggerRadius + activeRock.zone.radiusX * 2
          );
          if (
            activeCollapseCount < maxActiveCollapses &&
            !nearbyActiveCollapse &&
            state.collapseRecovery === 0 &&
            rock.cooldown === 0 &&
            Math.abs(player.x - zone.x) <= zone.triggerRadius &&
            Math.abs(player.y - zone.impactY) <= zone.triggerHeight
          ) {
            activeCollapseCount += 1;
            rock.phase = "warning";
            rock.timer = zone.warningDuration;
            this.gameMessage.textContent = "Ceiling warning! Move clear of the glowing rockfall marker.";
          }
          return;
        }

        if (rock.phase === "warning") {
          rock.timer -= delta;
          if (rock.timer <= 0) {
            rock.phase = "falling";
            rock.y = zone.ceilingY;
            this.playRockfallSound();
          }
          return;
        }

        if (rock.phase === "falling") {
          rock.y = Math.min(
            zone.impactY - zone.radiusY * 2,
            rock.y + zone.fallSpeed * delta
          );
          if (player.invulnerability === 0 && this.fallingRockTouchesPlayer(player, rock)) {
            this.damagePlayer(player, zone.x, "A falling rock");
          }
          if (rock.y + zone.radiusY * 2 >= zone.impactY) {
            rock.phase = "impact";
            rock.timer = 0.42;
            state.collapseRecovery = state.level.number === 2 ? 0.45 : 1;
            state.collapseShake = state.level.number === 2 ? 0.55 : 0.28;
            state.collapseImpacts.push({
              x: zone.x,
              y: zone.impactY,
              elapsed: 0,
              duration: state.level.number === 2 ? 0.55 : 0.42,
              intensity: state.level.number === 2 ? 1.35 : 1
            });
            this.playRockImpactSound();
            this.spawnCollapseDebris(zone);
          }
          return;
        }

        if (rock.phase === "impact") {
          rock.timer -= delta;
          if (rock.timer <= 0) {
            rock.phase = "idle";
            rock.cooldown = zone.cooldown;
            rock.y = zone.ceilingY;
          }
        }
      });
    }

    fallingRockTouchesPlayer(player, rock) {
      const zone = rock.zone;
      const world = this.getWorld();
      const playerLeft = player.x - world.playerHalfWidth;
      const playerRight = player.x + world.playerHalfWidth;
      const playerTop = player.y - world.playerHeight;
      const rockLeft = zone.x - zone.radiusX;
      const rockRight = zone.x + zone.radiusX;
      const rockTop = rock.y;
      const rockBottom = rock.y + zone.radiusY * 2;
      return playerLeft < rockRight &&
        playerRight > rockLeft &&
        playerTop < rockBottom &&
        player.y > rockTop;
    }

    spawnCollapseDebris(zone, intensity = 1) {
      const levelTwo = this.state.level.number === 2;
      const colors = levelTwo
        ? ["#bdc1bb", "#788493", "#4b5a68", "#d0bfa5", "#70c7ce"]
        : ["#c4b89d", "#8d8776", "#6c7265", "#e0d0ae"];
      const particleCount = levelTwo ? 24 : 14;
      for (let index = 0; index < particleCount; index += 1) {
        const dust = index % 3 === 0;
        const life = (dust ? 0.5 : 0.68) * (levelTwo ? 1.12 : 1);
        this.state.debrisParticles.push({
          x: zone.x,
          y: zone.impactY - zone.radiusY,
          vx: (Math.random() - 0.5) * (levelTwo ? 0.95 : 0.75),
          vy: -(0.12 + Math.random() * (levelTwo ? 0.52 : 0.38)),
          life,
          maxLife: life,
          radiusX: (dust ? 0.007 : 0.0035) * intensity * (levelTwo ? 1.1 : 1),
          radiusY: (dust ? 0.005 : 0.003) * intensity * (levelTwo ? 1.1 : 1),
          rotation: Math.random() * Math.PI,
          color: colors[index % colors.length]
        });
      }
      const particleLimit = levelTwo ? 120 : 56;
      if (this.state.debrisParticles.length > particleLimit) {
        this.state.debrisParticles.splice(0, this.state.debrisParticles.length - particleLimit);
      }
    }

    resetCollapseState() {
      this.state.collapsingPlatforms = createCollapsingPlatforms(this.state.level.number);
      this.state.movingObstacles = createMovingObstacles(this.state.level.number);
      this.state.collapseRocks = createCollapseRocks(this.state.level.number);
      this.state.collapseImpacts = [];
      this.state.debrisParticles = [];
      this.state.collapseRecovery = 0;
      this.state.collapseShake = 0;
    }

    isAtExit(player) {
      const exit = this.getWorld().exit;
      return player.grounded &&
        Math.abs(player.x - exit.x) <= exit.radiusX &&
        Math.abs(player.y - exit.y) <= exit.radiusY;
    }

    checkLevelProgress(player) {
      const world = this.getWorld();
      const nextCheckpointIndex = this.state.level.checkpointIndex + 1;
      const checkpoint = world.checkpoints[nextCheckpointIndex];
      if (
        checkpoint &&
        Math.abs(player.x - checkpoint.x) <= 0.04 &&
        Math.abs(player.y - checkpoint.y) <= 0.22
      ) {
        this.state.level.checkpointIndex = nextCheckpointIndex;
        this.state.score += CHECKPOINT_BONUS;
        this.updateScoreHud();
        this.updateLevelObjective();
        this.gameMessage.textContent = `Checkpoint secured: ${checkpoint.label.toLowerCase()}. +${CHECKPOINT_BONUS} points.`;
      }

      if (this.isAtExit(player)) {
        const message = this.hasAllRequiredItems()
          ? `Exit unlocked. ${world.exitLabel || "Press E to escape."}`
          : `Exit sealed. Collect all ${requiredItemsForLevel(this.state.level.number).length} ${world.itemLabel || "tools"} first.`;
        if (this.gameMessage.textContent !== message) this.gameMessage.textContent = message;
      }
    }

    completeLevel() {
      const player = this.state.player;
      const finalLevel = this.state.level.number === LEVEL_WORLDS.length;
      if (
        this.state.level.complete ||
        this.state.level.gameOver ||
        this.state.mode !== "playing" ||
        !this.hasAllRequiredItems() ||
        !this.isAtExit(player)
      ) {
        return;
      }

      const nextMode = finalLevel ? "victory" : "completed";
      if (!this.transitionTo(nextMode)) return;
      this.state.level.complete = true;
      this.stopCaveAmbience();
      this.playVictorySound();
      this.updateChallengeTimerHud();
      this.resetCollapseState();
      player.vx = 0;
      player.vy = 0;
      player.grounded = true;
      player.moving = false;
      if (player.animation !== "idle") {
        player.previousAnimation = player.animation;
        player.previousAnimationTime = player.animationTime;
        player.animation = "idle";
        player.animationTime = 0;
        player.transition = 1;
      }
      this.clearInput();
      this.stopLoop();
      this.gameScreen.hidden = true;
      this.completionScreen.dataset.state = nextMode;
      this.completionHeading.textContent = finalLevel ? "GAME COMPLETED" : "LEVEL COMPLETE";
      this.completionMessage.textContent = finalLevel
        ? "You survived the final collapse and escaped the mountain. The entire cave is behind you."
        : `${this.getWorld().name} cleared. The next descent is now unlocked.`;
      this.completionBadge.textContent = `${this.getWorld().name} / LEVEL ${this.state.level.number}`;
      this.completionScore.closest(".completion-stat").querySelector("span").textContent =
        finalLevel ? "TOTAL SCORE" : "FINAL SCORE";
      if (!finalLevel) {
        this.unlockedLevel = Math.max(this.unlockedLevel, this.state.level.number + 1);
        saveUnlockedLevel(this.unlockedLevel);
      }
      this.continueLevel2Button.hidden = finalLevel;
      if (!finalLevel) {
        this.continueLevel2Button.querySelector("span").textContent = `CONTINUE TO LEVEL ${this.state.level.number + 1}`;
      }
      this.playAgainButton.hidden = !finalLevel;
      this.completionReturnButton.textContent = "RETURN TO MAIN MENU";
      this.syncMobileInput();
      this.updateCompletionSummary();
      this.completionScreen.hidden = false;
      this.canvas.setAttribute("aria-label", `${this.getWorld().name} completed with the final exit open`);
      (finalLevel ? this.playAgainButton : this.continueLevel2Button).focus();
    }

    updateCompletionSummary() {
      const score = String(this.state.score).padStart(6, "0");
      const checkpoints = this.state.level.checkpointIndex;
      const checkpointTotal = this.getWorld().checkpoints.length - 1;
      const items = requiredItemsForLevel(this.state.level.number);
      this.completionScore.textContent = score;
      this.completionCheckpoints.textContent = `${checkpoints} / ${checkpointTotal}`;

      this.completionItems.textContent = "";
      items.forEach((itemData) => {
        const item = document.createElement("li");
        const collected = this.state.inventory[itemData.id];
        item.textContent = `${itemData.name} — ${collected ? "collected" : "not collected"}`;
        item.dataset.collected = String(collected);
        this.completionItems.appendChild(item);
      });
    }

    handleContinueLevel2() {
      if (
        this.state.mode !== "completed" ||
        this.state.level.number >= LEVEL_WORLDS.length ||
        !this.state.level.complete ||
        this.state.level.number + 1 > this.unlockedLevel
      ) {
        return;
      }
      this.startLevel(this.state.level.number + 1, false, this.state.player.health);
    }

    handlePlayAgain() {
      if (this.state.mode !== "victory" || this.state.level.number !== LEVEL_WORLDS.length) return;
      this.startLevel(1, true, MAX_HEALTH);
    }

    updateLevelObjective() {
      const world = this.getWorld();
      const checkpointCount = this.state.level.checkpointIndex;
      const checkpointTotal = world.checkpoints.length - 1;
      const requiredItems = requiredItemsForLevel(this.state.level.number);
      const itemsCollected = requiredItems.filter((item) => this.state.inventory[item.id]).length;
      if (this.state.level.complete) {
        this.levelObjective.textContent = this.state.level.number === LEVEL_WORLDS.length
          ? "Final escape complete — the cave is behind you."
          : "Objective complete — the next level is unlocked.";
      } else if (this.state.level.number === 1) {
        this.levelObjective.textContent = itemsCollected === requiredItems.length
          ? `Tools secured. Reach the exit and press E. Checkpoints: ${checkpointCount}/${checkpointTotal}.`
          : `Collect all tools (${itemsCollected}/${requiredItems.length}), then reach the exit. Checkpoints: ${checkpointCount}/${checkpointTotal}.`;
      } else if (this.state.level.number === 2) {
        this.levelObjective.textContent = itemsCollected === requiredItems.length
          ? `All five survival items secured. Reach the final exit and press E. Checkpoints: ${checkpointCount}/${checkpointTotal}.`
          : `Collect survival items (${itemsCollected}/${requiredItems.length}), then reach the final exit. Checkpoints: ${checkpointCount}/${checkpointTotal}.`;
      } else {
        this.levelObjective.textContent = itemsCollected === requiredItems.length
          ? `All ${requiredItems.length} ${world.itemLabel} secured. ${world.exitLabel || "Reach the exit and press E."} Checkpoints: ${checkpointCount}/${checkpointTotal}.`
          : `${world.objective} (${itemsCollected}/${requiredItems.length}) Checkpoints: ${checkpointCount}/${checkpointTotal}.`;
      }
    }

    updateInventoryHud() {
      const levelNumber = this.state.level.number;
      const levelOne = levelNumber === 1;
      const levelTwo = levelNumber === 2;
      const requiredItems = requiredItemsForLevel(levelNumber);
      const toolsCollected = CAVE_WORLD.tools.filter((tool) => this.state.inventory[tool.id]).length;
      const itemsCollected = requiredItems.filter((item) => this.state.inventory[item.id]).length;
      this.fieldKitSection.hidden = !levelOne;
      this.toolProgress.textContent = `${toolsCollected} / ${CAVE_WORLD.tools.length} TOOLS`;
      this.survivalItemProgress.textContent = `${itemsCollected} / ${requiredItems.length} ${levelTwo ? "ITEMS" : "OBJECTIVES"}`;
      this.survivalItemsSection.hidden = levelOne;
      this.survivalInventory.hidden = levelOne;
      this.survivalItemsSection.querySelector(".inventory-heading > span").textContent =
        levelTwo ? "SURVIVAL ITEMS" : `${this.getWorld().itemLabel || "SURVIVAL ITEMS"}`.toUpperCase();
      this.survivalInventory.setAttribute("aria-label", `${this.getWorld().name} collectible inventory`);
      this.survivalInventory.querySelectorAll("[data-generated='true']").forEach((slot) => slot.remove());
      this.survivalInventory.querySelectorAll(".tool-slot[id]").forEach((slot) => {
        slot.hidden = !levelTwo;
      });
      CAVE_WORLD.tools.forEach((item) => {
        const collected = this.state.inventory[item.id];
        const slot = document.getElementById(`tool-slot-${item.id}`);
        slot.dataset.collected = String(collected);
        slot.setAttribute("aria-label", `${item.name} ${collected ? "collected" : "not collected"}`);
        slot.querySelector(".tool-status").textContent = collected ? "COLLECTED" : "NEEDED";
      });
      if (levelTwo) {
        requiredItems.forEach((item) => {
          const collected = this.state.inventory[item.id];
          const slot = document.getElementById(`tool-slot-${item.id}`);
          slot.dataset.collected = String(collected);
          slot.setAttribute("aria-label", `${item.name} ${collected ? "collected" : "not collected"}`);
          slot.querySelector(".tool-status").textContent = collected ? "COLLECTED" : "NEEDED";
        });
      } else if (!levelOne) {
        if (!levelTwo) {
          requiredItems.forEach((item) => {
            const collected = this.state.inventory[item.id];
            const slot = document.createElement("li");
            slot.className = "tool-slot";
            slot.dataset.generated = "true";
            slot.dataset.collected = String(collected);
            slot.setAttribute("aria-label", `${item.name} ${collected ? "collected" : "not collected"}`);
            const details = document.createElement("span");
            details.className = "tool-details";
            const name = document.createElement("span");
            name.className = "tool-name";
            name.textContent = item.name;
            const status = document.createElement("span");
            status.className = "tool-status";
            status.textContent = collected ? "COLLECTED" : "NEEDED";
            details.append(name, status);
            slot.append(details);
            this.survivalInventory.append(slot);
          });
        }
      } else {
        this.survivalInventory.querySelectorAll(".tool-slot[id]").forEach((slot) => {
          slot.hidden = false;
        });
      }
      this.updateLevelObjective();
    }

    updateHealthHud() {
      const health = this.state.player.health;
      this.healthCount.textContent = `${health} / ${MAX_HEALTH}`;
      this.healthMeter.setAttribute("aria-label", `Health ${health} of ${MAX_HEALTH}`);
      this.healthHud.dataset.damaged = String(this.state.healthDamageTimer > 0);
      this.healthMeter.querySelectorAll(".health-segment").forEach((segment, index) => {
        segment.dataset.active = String(index < health);
      });
    }

    updateScoreHud() {
      this.scoreCount.textContent = String(this.state.score).padStart(6, "0");
      this.scoreCount.setAttribute("aria-label", `Score ${this.state.score} points`);
    }

    render() {
      this.renderer.draw(this.state);
    }

    handleResize() {
      this.renderer.resize();
      this.syncMobileInput();
      this.render();
    }

    handleStart() {
      if (this.state.mode !== "title") return;
      this.mainMenu.hidden = true;
      this.instructionsView.hidden = true;
      this.controlsView.hidden = true;
      this.levelSelectView.hidden = false;
      this.updateLevelSelection();
      this.levelSelectHeading.focus();
    }

    updateLevelSelection() {
      this.levelSelectButtons.forEach((button) => {
        const levelNumber = Number(button.dataset.levelNumber);
        const unlocked = levelNumber <= this.unlockedLevel;
        button.disabled = !unlocked;
        button.querySelector("small").textContent = unlocked ? "UNLOCKED" : "LOCKED";
        button.setAttribute("aria-label", `Level ${levelNumber}: ${LEVEL_WORLDS[levelNumber - 1].name}${unlocked ? ", unlocked" : ", locked"}`);
      });
    }

    handleLevelSelect(event) {
      const levelNumber = Number(event.currentTarget.dataset.levelNumber);
      if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > this.unlockedLevel) return;
      this.startLevel(levelNumber, true, MAX_HEALTH);
    }

    handleRestart() {
      if (!["paused", "gameover"].includes(this.state.mode)) return;
      const levelNumber = this.state.level.number;
      this.startLevel(levelNumber, levelNumber === 1, MAX_HEALTH, true);
    }

    startLevel(levelNumber = 1, resetProgress = false, health = MAX_HEALTH, restarting = false) {
      const allowedSourceModes = restarting ? ["paused", "gameover"] : ["title", "completed", "victory"];
      if (!allowedSourceModes.includes(this.state.mode)) {
        console.warn(`Blocked level start from game state: ${this.state.mode}.`);
        return false;
      }
      if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > LEVEL_WORLDS.length) {
        console.error(`Cannot start invalid level number: ${levelNumber}.`);
        return false;
      }
      if (!restarting && levelNumber > this.unlockedLevel) {
        console.warn(`Blocked locked level start: ${levelNumber}.`);
        return false;
      }
      if (!this.transitionTo("playing")) return false;

      this.stopCaveAmbience();
      if (resetProgress) {
        this.state.score = 0;
        this.state.inventory = createInventory();
        this.state.level.checkpointIndex = 0;
      } else if (restarting) {
        this.state.score = this.state.level.scoreAtStart;
        this.state.inventory = { ...this.state.level.inventoryAtStart };
        this.state.level.checkpointIndex = 0;
      } else if (this.state.level.number !== levelNumber) {
        this.state.level.checkpointIndex = 0;
      }
      this.state.level.number = levelNumber;
      const world = this.getWorld();
      this.state.elapsed = 0;
      this.state.level.complete = false;
      this.state.level.gameOver = false;
      this.state.level.gameOverReason = null;
      this.state.level.timeRemaining = world.challengeSeconds ||
        (levelNumber === 2 ? LEVEL_TWO_SURVIVAL_SECONDS : null);
      this.state.level.scoreAtStart = this.state.score;
      this.state.level.inventoryAtStart = { ...this.state.inventory };
      this.state.healthDamageTimer = 0;
      this.state.collectionEffect = null;
      this.state.movingPlatforms = createMovingPlatforms(levelNumber);
      this.resetCollapseState();
      const checkpoint = world.checkpoints[this.state.level.checkpointIndex] || world.start;
      this.state.player = createPlayer(checkpoint);
      this.state.player.health = health;
      this.clearInput();
      this.sceneSector.textContent = `SECTOR ${String(levelNumber).padStart(2, "0")}`;
      this.sceneArea.textContent = world.name;
      this.completionScreen.hidden = true;
      this.levelSelectView.hidden = true;
      this.startupScreen.hidden = true;
      this.gameScreen.hidden = false;
      this.canvas.setAttribute(
        "aria-label",
        `${world.name} level with platforms, checkpoints, hazards, and an exit door`
      );
      this.updateGamePanel();
      this.render();
      this.footstepTimer = 0;
      this.startCaveAmbience();
      this.startLoop();
      this.pauseButton.focus();
      return true;
    }

    handlePause() {
      if (this.state.mode === "playing") {
        if (!this.transitionTo("paused")) return;
        this.clearInput();
        this.stopCaveAmbience();
        this.stopLoop();
      } else if (this.state.mode === "paused") {
        if (!this.transitionTo("playing")) return;
        this.startCaveAmbience();
        this.startLoop();
      } else {
        return;
      }

      this.updateGamePanel();
      this.render();
      if (document.visibilityState !== "hidden") this.pauseButton.focus();
    }

    handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        if (this.state.mode === "playing") this.handlePause();
        return;
      }

      if (this.state.mode === "paused") this.pauseButton.focus();
    }

    updateGamePanel() {
      const world = this.getWorld();
      const victory = this.state.mode === "victory";
      const paused = this.state.mode === "paused";
      const completed = this.state.mode === "completed";
      const gameOver = this.state.mode === "gameover";
      const touchInput = this.supportsTouchControls();
      const controlsHint = touchInput
        ? "Hold the arrows to move; tap JUMP to leap and USE to interact."
        : "A/D or arrows move, W/Up/Space jump, Shift run, S/Down fall, E interact, Esc/P pause.";
      this.levelBadge.textContent = `LEVEL ${this.state.level.number} / SURVIVAL / ${world.difficulty}`;
      this.gameHeading.textContent = victory
        ? "VICTORY"
        : gameOver
          ? "GAME OVER"
          : completed
            ? "Escape complete."
            : paused ? "Descent paused." : world.name;
      this.gameScreen.dataset.gameOver = String(gameOver);
      this.gameScreen.dataset.state = this.state.mode;
      this.gameScreen.dataset.level = String(this.state.level.number);
      this.restartButton.hidden = !(paused || gameOver);
      this.restartButton.textContent = "RESTART LEVEL";
      this.updateInventoryHud();
      this.updateHealthHud();
      this.updateScoreHud();
      this.updateChallengeTimerHud();
      const gameOverMessage = this.state.level.gameOverReason === "time"
        ? `Time expired. Final score: ${this.state.score}. Restart to try again.`
        : `Your run ended. Final score: ${this.state.score}. Restart to try again.`;
      this.gameMessage.textContent = gameOver
        ? gameOverMessage
        : completed
          ? `You escaped ${world.name.toLowerCase()}. Final score: ${this.state.score}.`
          : paused
            ? "Take a breath. Resume when you are ready."
            : this.state.level.number === 2
              ? `${controlsHint} Leave unstable ledges and heed warnings.`
            : `${controlsHint} Watch for warning markers.`;
      this.pauseButton.textContent = paused ? "RESUME DESCENT" : "PAUSE DESCENT";
      this.pauseButton.disabled = completed || victory || gameOver;
      this.syncMobileInput();
    }

    handleReturn() {
      if (this.state.mode === "title" || !this.transitionTo("title")) return;
      this.stopCaveAmbience();
      this.syncMobileInput();
      this.state.collectionEffect = null;
      this.instructionsView.hidden = true;
      this.controlsView.hidden = true;
      this.levelSelectView.hidden = true;
      this.mainMenu.hidden = false;
      this.menuReturnFocus = null;
      this.resetCollapseState();
      this.clearInput();
      this.stopLoop();
      this.gameScreen.hidden = true;
      this.completionScreen.hidden = true;
      this.startupScreen.hidden = false;
      this.beginButton.focus();
      this.startLoop();
    }

    stopLoop() {
      if (this.frameHandle === null) return;
      window.cancelAnimationFrame(this.frameHandle);
      this.frameHandle = null;
      this.lastFrameTime = 0;
    }

    interact() {
      const player = this.state.player;
      if (this.isAtExit(player)) {
        if (this.hasAllRequiredItems()) {
          this.completeLevel();
        } else {
          const world = this.getWorld();
          this.gameMessage.textContent = this.state.level.number === 2
            ? "Final exit sealed. Collect all five survival items first."
            : this.state.level.number === 1
              ? "The exit is locked. Collect all three tools first."
              : `Exit sealed. Collect all ${requiredItemsForLevel(this.state.level.number).length} ${world.itemLabel} first.`;
        }
        return;
      }

      if (this.state.level.number !== 1) {
        const world = this.getWorld();
        const centerY = player.y - world.playerHeight / 2;
        const items = requiredItemsForLevel(this.state.level.number);
        const item = items.find((survivalItem) =>
          Math.abs(player.x - survivalItem.x) <= survivalItem.radiusX &&
          Math.abs(centerY - survivalItem.y) <= survivalItem.radiusY
        );
        if (item) {
          if (this.state.inventory[item.id]) {
            this.gameMessage.textContent = `${item.name} is already in your pack.`;
            return;
          }
          this.collectItem(item, items, world.itemLabel || "survival items");
          return;
        }
        this.gameMessage.textContent = "No survival item is within reach.";
        return;
      }

      const centerY = player.y - CAVE_WORLD.playerHeight / 2;
      const tool = CAVE_WORLD.tools.find((item) =>
        Math.abs(player.x - item.x) <= item.radiusX &&
        Math.abs(centerY - item.y) <= item.radiusY
      );
      if (tool) {
        if (this.state.inventory[tool.id]) {
          this.gameMessage.textContent = `${tool.name} is already in your field kit.`;
          return;
        }
        this.collectTool(tool);
        return;
      }

      const target = CAVE_WORLD.interactables.find((object) =>
        Math.abs(player.x - object.x) <= object.radiusX &&
        Math.abs(centerY - object.y) <= object.radiusY
      );
      this.gameMessage.textContent = target
        ? `You examine ${target.label}.`
        : "There is nothing nearby to interact with.";
    }

    hasAllTools() {
      return CAVE_WORLD.tools.every((tool) => this.state.inventory[tool.id]);
    }

    hasAllRequiredItems() {
      return hasCollectedRequiredItems(this.state);
    }

    collectTool(tool) {
      this.collectItem(tool, CAVE_WORLD.tools, "tools");
    }

    collectSurvivalItem(item) {
      this.collectItem(item, FINAL_COLLAPSE_WORLD.survivalItems, "survival items");
    }

    collectItem(item, requiredItems, itemLabel) {
      if (this.state.inventory[item.id]) return;
      this.state.inventory[item.id] = true;
      this.state.score += TOOL_SCORE;
      this.state.collectionEffect = {
        name: item.name,
        x: item.x,
        y: item.y,
        color: item.color,
        elapsed: 0
      };
      this.updateInventoryHud();
      this.updateScoreHud();
      const collectedCount = requiredItems.filter((requiredItem) => this.state.inventory[requiredItem.id]).length;
      this.gameMessage.textContent = `${item.name} collected. +${TOOL_SCORE} points. ${collectedCount}/${requiredItems.length} ${itemLabel} secured.`;
      this.playCollectionSound();
    }

    reportAudioUnavailable(error) {
      if (this.audioUnavailableWarned) return;
      this.audioUnavailableWarned = true;
      console.warn(
        "Web Audio is unavailable; gameplay will continue without sound.",
        error || "The Web Audio API is not supported."
      );
    }

    ensureAudioContext() {
      if (!this.soundEnabled || this.audioUnavailable) return null;
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        this.audioUnavailable = true;
        this.reportAudioUnavailable();
        return null;
      }

      try {
        if (!this.audioContext) this.audioContext = new AudioContextConstructor();
        if (!this.masterGain) {
          this.masterGain = this.audioContext.createGain();
          this.masterGain.connect(this.audioContext.destination);
        }
      } catch (error) {
        this.audioUnavailable = true;
        this.audioContext = null;
        this.masterGain = null;
        this.reportAudioUnavailable(error);
        return null;
      }

      const context = this.audioContext;
      this.updateMasterGain();
      if (context.state === "suspended") {
        context.resume().catch((error) => console.warn("Unable to resume game audio:", error));
      }
      return context;
    }

    updateMasterGain() {
      if (!this.audioContext || !this.masterGain) return;
      const target = this.soundEnabled ? this.volume : 0;
      const now = this.audioContext.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(target, now, 0.025);
    }

    startCaveAmbience() {
      if (!this.soundEnabled || this.state.mode !== "playing" || this.ambientNodes.length) return;
      const context = this.ensureAudioContext();
      if (!context || !this.masterGain) return;

      const nodes = [];
      const sources = [];
      try {
        const lowDrone = context.createOscillator();
        const lowDroneGain = context.createGain();
        lowDrone.type = "sine";
        lowDrone.frequency.value = 47;
        lowDroneGain.gain.value = 0.035;
        lowDrone.connect(lowDroneGain);
        lowDroneGain.connect(this.masterGain);
        nodes.push(lowDrone, lowDroneGain);

        const upperDrone = context.createOscillator();
        const upperDroneGain = context.createGain();
        upperDrone.type = "triangle";
        upperDrone.frequency.value = 54.5;
        upperDroneGain.gain.value = 0.012;
        upperDrone.connect(upperDroneGain);
        upperDroneGain.connect(this.masterGain);
        nodes.push(upperDrone, upperDroneGain);

        const noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for (let index = 0; index < noiseData.length; index += 1) {
          noiseData[index] = Math.random() * 2 - 1;
        }
        const wind = context.createBufferSource();
        const windFilter = context.createBiquadFilter();
        const windGain = context.createGain();
        wind.buffer = noiseBuffer;
        wind.loop = true;
        windFilter.type = "lowpass";
        windFilter.frequency.value = 230;
        windFilter.Q.value = 0.65;
        windGain.gain.value = 0.045;
        wind.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(this.masterGain);
        nodes.push(wind, windFilter, windGain);

        this.ambientNodes = nodes;
        this.ambientSources = sources;
        lowDrone.start();
        sources.push(lowDrone);
        upperDrone.start();
        sources.push(upperDrone);
        wind.start();
        sources.push(wind);
      } catch (error) {
        this.ambientNodes = nodes;
        this.ambientSources = sources;
        this.stopCaveAmbience();
        this.audioUnavailable = true;
        this.reportAudioUnavailable(error);
      }
    }

    stopCaveAmbience() {
      this.ambientSources.forEach((source) => source.stop());
      this.ambientNodes.forEach((node) => node.disconnect());
      this.ambientSources = [];
      this.ambientNodes = [];
    }

    playNoiseBurst(duration, cutoff, amplitude) {
      if (!this.soundEnabled) return;
      const context = this.ensureAudioContext();
      if (!context) return;
      const startTime = context.currentTime;
      const length = Math.max(1, Math.floor(context.sampleRate * duration));
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < data.length; index += 1) {
        data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
      }
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.value = cutoff;
      filter.Q.value = 0.7;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(amplitude, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain || context.destination);
      source.start(startTime);
      source.stop(startTime + duration);
    }

    playTone(frequency, endFrequency, duration, amplitude, type = "sine", offset = 0) {
      if (!this.soundEnabled) return;
      const context = this.ensureAudioContext();
      if (!context) return;
      const startTime = context.currentTime + offset;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(amplitude, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      oscillator.connect(gain);
      gain.connect(this.masterGain || context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    }

    playFootstepSound(running) {
      this.playNoiseBurst(running ? 0.075 : 0.065, running ? 360 : 270, running ? 0.038 : 0.03);
    }

    playJumpSound() {
      this.playTone(260, 440, 0.16, 0.055, "triangle");
    }

    playRockfallSound() {
      this.playNoiseBurst(0.32, 190, 0.075);
      this.playTone(150, 64, 0.34, 0.052, "sawtooth");
    }

    playRockImpactSound() {
      this.playNoiseBurst(0.24, 155, 0.082);
      this.playTone(90, 43, 0.2, 0.048, "sine");
    }

    playDamageSound() {
      this.playNoiseBurst(0.11, 720, 0.052);
      this.playTone(220, 92, 0.24, 0.062, "sawtooth");
    }

    playVictorySound() {
      this.playTone(523, 523, 0.2, 0.045, "triangle");
      this.playTone(659, 659, 0.2, 0.045, "triangle", 0.14);
      this.playTone(784, 1047, 0.42, 0.06, "triangle", 0.28);
    }

    playGameOverSound() {
      this.playTone(240, 196, 0.3, 0.06, "triangle");
      this.playTone(164, 82, 0.58, 0.07, "sawtooth", 0.22);
    }

    playCollectionSound() {
      if (!this.soundEnabled) return;
      const context = this.ensureAudioContext();
      if (!context) return;

      const startTime = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(520, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, startTime + 0.12);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.23);
      oscillator.connect(gain);
      gain.connect(this.masterGain || context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.24);
    }

    handleKeyDown(event) {
      const key = event.key.toLowerCase();
      const movementKeys = ["arrowdown", "arrowleft", "arrowright", "a", "d", "s"];
      const jumpKeys = ["arrowup", "w"];
      const isSpace = event.code === "Space" || key === " ";
      const jumpKey = isSpace ? "space" : key;
      const active = this.state.mode === "playing" &&
        !this.state.level.complete &&
        !this.state.level.gameOver;

      if (active && (jumpKeys.includes(key) || isSpace)) {
        event.preventDefault();
        this.keyboardKeys.add(jumpKey);
        if (!this.state.input.keys.has(jumpKey)) this.state.input.jumpQueued = true;
        this.state.input.keys.add(jumpKey);
        return;
      }

      if (active && movementKeys.includes(key)) {
        event.preventDefault();
        this.keyboardKeys.add(key);
        this.state.input.keys.add(key);
        return;
      }

      if (active && key === "e") {
        event.preventDefault();
        this.keyboardKeys.add(key);
        if (!event.repeat && !this.state.input.keys.has(key)) this.interact();
        this.state.input.keys.add(key);
        return;
      }

      if (
        !event.repeat &&
        key === "escape" &&
        this.state.mode === "title" &&
        (!this.instructionsView.hidden || !this.controlsView.hidden || !this.levelSelectView.hidden)
      ) {
        event.preventDefault();
        this.handleMenuBack();
        return;
      }

      if (active && key === "shift") {
        this.keyboardKeys.add(key);
        this.state.input.keys.add(key);
        return;
      }

      if (this.state.mode !== "title" && isSpace) {
        event.preventDefault();
        return;
      }

      if (
        (this.state.mode === "playing" || this.state.mode === "paused") &&
        !event.repeat &&
        (key === "p" || key === "escape")
      ) {
        event.preventDefault();
        this.handlePause();
      } else if (!event.repeat && key === "escape" && this.state.mode !== "title") {
        this.handleReturn();
      }
    }

    handleKeyUp(event) {
      const key = event.code === "Space" || event.key === " " ? "space" : event.key.toLowerCase();
      this.keyboardKeys.delete(key);
      const touchStillHeld = Array.from(this.touchPointers.values()).some((control) => control.key === key);
      if (!touchStillHeld) this.state.input.keys.delete(key);
    }

    handleTouchPointerDown(event) {
      if (this.state.mode !== "playing" || event.button > 0) return;
      if (this.touchPointers.has(event.pointerId)) return;
      event.preventDefault();

      const button = event.currentTarget;
      const action = button.dataset.touchAction;
      const keyByAction = {
        left: "arrowleft",
        right: "arrowright",
        jump: "space",
        interact: "e"
      };
      const key = keyByAction[action];
      if (!key) return;

      if (!this.state.input.keys.has(key)) {
        if (action === "jump") this.state.input.jumpQueued = true;
        if (action === "interact") this.interact();
      }
      this.state.input.keys.add(key);
      this.touchPointers.set(event.pointerId, { key, button });
      button.dataset.pressed = "true";
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    }

    handleTouchPointerEnd(event) {
      const control = this.touchPointers.get(event.pointerId);
      if (!control) return;
      this.touchPointers.delete(event.pointerId);

      const keyStillTouched = Array.from(this.touchPointers.values()).some((active) => active.key === control.key);
      if (!keyStillTouched && !this.keyboardKeys.has(control.key)) {
        this.state.input.keys.delete(control.key);
      }
      const buttonStillPressed = Array.from(this.touchPointers.values()).some((active) => active.button === control.button);
      control.button.dataset.pressed = String(buttonStillPressed);
    }

    handleTouchControlClick(event) {
      if (event.detail !== 0 || this.state.mode !== "playing") return;
      const action = event.currentTarget.dataset.touchAction;
      if (action === "jump") {
        if (!this.state.input.keys.has("space")) this.state.input.jumpQueued = true;
        return;
      }
      if (action === "interact") {
        if (!this.state.input.keys.has("e")) this.interact();
        return;
      }

      const key = action === "left" ? "arrowleft" : "arrowright";
      this.state.input.keys.add(key);
      window.setTimeout(() => {
        const pointerStillHeld = Array.from(this.touchPointers.values()).some((control) => control.key === key);
        if (!pointerStillHeld && !this.keyboardKeys.has(key)) this.state.input.keys.delete(key);
      }, 180);
    }

    releaseTouchPointers() {
      const releasedKeys = new Set();
      this.touchPointers.forEach((control) => {
        releasedKeys.add(control.key);
        control.button.dataset.pressed = "false";
      });
      this.touchPointers.clear();
      releasedKeys.forEach((key) => {
        if (!this.keyboardKeys.has(key)) this.state.input.keys.delete(key);
      });
    }

    syncMobileInput() {
      const supportsTouchControls = this.supportsTouchControls();
      const scrollLocked = ["playing", "paused", "gameover"].includes(this.state.mode) &&
        !this.state.level.complete;
      this.touchControls.hidden = !(supportsTouchControls && this.state.mode === "playing");
      this.gameFrame.dataset.active = String(scrollLocked);
      document.documentElement.classList.toggle("game-active", scrollLocked);
      document.body.classList.toggle("game-active", scrollLocked);
      if (this.touchControls.hidden) this.releaseTouchPointers();
    }

    supportsTouchControls() {
      return window.matchMedia("(any-pointer: coarse), (max-width: 760px)").matches;
    }

    clearInput() {
      this.releaseTouchPointers();
      this.keyboardKeys.clear();
      this.state.input.keys.clear();
      this.state.input.jumpQueued = false;
      this.state.player.moving = false;
    }

    showError(error) {
      console.error("CAVE COLLAPSE initialization failed:", error);
      this.loadingBlock.hidden = true;
      this.beginButton.hidden = true;
      this.errorMessage.textContent = `Unable to initialize the game: ${error.message}`;
      this.errorMessage.hidden = false;
    }
  }

  function boot() {
    try {
      const game = new Game();
      game.initialize();
    } catch (error) {
      const loadingNote = document.getElementById("loading-note");
      const loadingBlock = document.getElementById("loading-block");
      const errorMessage = document.getElementById("error-message");
      loadingBlock.hidden = true;
      errorMessage.textContent = `Unable to initialize the game: ${error.message}`;
      errorMessage.hidden = false;
      console.error("CAVE COLLAPSE initialization failed:", error);
      loadingNote.textContent = "Initialization failed.";
    }
  }

  document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
