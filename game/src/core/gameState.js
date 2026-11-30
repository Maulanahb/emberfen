import { CAMERA_CFG, PLAYER_CFG, WORLD } from '../config/constants.js';
import { createRng } from './seededRandom.js';

export function createGameState(seed = 7) {
  return {
    seed,
    rng: createRng(seed),
    mode: 'title', // 'title' | 'playing' | 'victory' | 'gameover'
    elapsed: 0,
    hitstop: 0,
    day: 1,
    dayProgress: 0.16, // 0..1 within day
    phase: 'DAY',
    darkness: 0.04,
    weather: {
      id: 'CLEAR',
      label: 'Clear Sky',
      intensity: 0,
      windX: 16,
      windY: 6,
      nextId: 'FEN_FOG',
      nextLabel: 'Fen Fog',
      secondsToChange: 52,
    },
    player: {
      x: WORLD.campX - 18,
      y: WORLD.campY + 34,
      vx: 0,
      vy: 0,
      facing: -0.35,
      health: PLAYER_CFG.maxHealth,
      hunger: 88,
      warmth: 84,
      stamina: PLAYER_CFG.maxStamina,
      bleedSec: 0,
      wetness: 0,
      dodgeTimer: 0,
      dodgeCooldown: 0,
      dodgeDirX: 0,
      dodgeDirY: 0,
      attackTimer: 0,
      attackCooldown: 0,
      attackKind: 'hatchet',
      hurtFlash: 0,
      speedBoostSec: 0,
      critBoostSec: 0,
      wardPulseSec: 0,
      sheltered: false,
      inLight: true,
      nearHearth: false,
      stepPhase: 0,
      activeSlot: 0,
      buildRecipeId: null,
      statusTag: 'WARM',
    },
    inventory: {
      hotbar: [
        { item: 'hatchet', count: 1 },
        { item: 'wood', count: 5 },
        { item: 'flint', count: 3 },
        { item: 'berries', count: 3 },
        null,
        null,
        null,
        null,
      ],
      pouch: {},
    },
    world: {
      nodes: [],
      drops: [],
      structures: [],
      pools: [],
      paths: [],
      decor: [],
      beaconStage: 0,
      nextId: 1,
    },
    creatures: [],
    dilemma: {
      active: null,
      cooldown: 16,
      seenIds: [],
      history: [],
    },
    ui: {
      craftOpen: false,
      chronicleOpen: false,
      craftCategory: 'all',
      hoverRecipeId: null,
      hoverDilemmaChoice: null,
      toastText: '',
      toastTimer: 0,
      clickableRects: [],
    },
    camera: {
      x: WORLD.campX,
      y: WORLD.campY,
      zoom: CAMERA_CFG.defaultZoom,
      shakeX: 0,
      shakeY: 0,
      shakeMag: 0,
      threatLeadX: 0,
      threatLeadY: 0,
    },
    fx: {
      particles: [],
      popups: [],
      slashes: [],
      ripples: [],
    },
    telemetry: {
      sampleTimer: 0,
      samples: [],
      events: [],
      stats: {
        gathered: 0,
        built: 0,
        crafted: 0,
        threatsDefeated: 0,
        snaresTriggered: 0,
        dilemmasResolved: 0,
        nightsSurvived: 0,
      },
      feats: [],
      causeOfDeath: '',
    },
  };
}

export function recordTelemetrySample(state) {
  const hearth = state.world.structures.find((s) => s.type === 'hearth' && s.hp > 0);
  state.telemetry.samples.push({
    dayFloat: (state.day - 1) + state.dayProgress,
    phase: state.phase,
    health: Math.round(state.player.health),
    hunger: Math.round(state.player.hunger),
    warmth: Math.round(state.player.warmth),
    fuel: hearth ? Math.round(hearth.fuel) : 0,
    threats: state.creatures.length,
  });
  if (state.telemetry.samples.length > 140) {
    state.telemetry.samples.shift();
  }
}

export function logChronicleEvent(state, icon, label) {
  state.telemetry.events.push({
    dayFloat: (state.day - 1) + state.dayProgress,
    day: state.day,
    phase: state.phase,
    icon,
    label,
  });
  if (state.telemetry.events.length > 24) {
    state.telemetry.events.shift();
  }
}
