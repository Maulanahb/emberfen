export const WORLD = {
  width: 2800,
  height: 2100,
  campX: 1400,
  campY: 1080,
  beaconX: 1595,
  beaconY: 895,
  campRadius: 270,
  bridgeX: 1965,
  bridgeY: 790,
};

export const STEP_DT = 1 / 60;
export const MAX_DAYS = 7;

export const DAY_CYCLE = {
  totalSeconds: 140,
  dawnEnd: 0.13,
  dayEnd: 0.50,
  duskEnd: 0.68,
  nightEnd: 1.0,
};

export const PLAYER_CFG = {
  radius: 17,
  walkSpeed: 194,
  sprintSpeed: 288,
  dodgeSpeed: 500,
  dodgeDuration: 0.24,
  dodgeCooldown: 0.70,
  dodgeStaminaCost: 22,
  harvestReach: 88,
  attackReach: 96,
  pickupRadius: 58,
  maxHealth: 100,
  maxHunger: 100,
  maxWarmth: 100,
  maxStamina: 100,
};

export const VITALS_CFG = {
  hungerDrainPerSec: 0.52,
  sprintHungerBonus: 0.45,
  staminaRegenPerSec: 27,
  sprintStaminaDrain: 24,
  starveHealthDrain: 3.4,
  hypothermiaHealthDrain: 4.1,
  bleedHealthDrain: 2.2,
  hearthWarmRate: 16.5,
  hearthFuelBurnBase: 0.54,
  relayFuelOverhead: 0.20,
  sleetRainFuelMult: 2.35,
  shelteredRainMult: 0.65,
  torchWarmBonus: 3.4,
  lanternWarmBonus: 4.8,
  furMantleColdResist: 0.45,
};

export const CAMERA_CFG = {
  followLerp: 7.5,
  mouseLeadMax: 56,
  threatPullMax: 96,
  threatDetectRange: 540,
  defaultZoom: 1.0,
};

export const ITEMS = {
  wood: { id: 'wood', name: 'Pine Wood', short: 'Wood', stack: 40, color: '#a86b3c', tag: 'Fuel · Relays · Build' },
  flint: { id: 'flint', name: 'Flint Shard', short: 'Flint', stack: 30, color: '#8e9aa6', tag: 'Tools · Arrows' },
  sulfur: { id: 'sulfur', name: 'Tidal Sulfur', short: 'Sulfur', stack: 20, color: '#e6c949', tag: 'Ember Flask · Beacon' },
  berries: { id: 'berries', name: 'Bog Berries', short: 'Berry', stack: 20, color: '#c9404b', edible: { hunger: 14, health: 3 }, tag: '+14 Hunger' },
  rawMeat: { id: 'rawMeat', name: 'Raw Meat', short: 'Meat', stack: 12, color: '#b84c45', edible: { hunger: 18, health: -8 }, perishable: true, tag: 'Cook or [G] Bait' },
  jerky: { id: 'jerky', name: 'Smoked Jerky', short: 'Jerky', stack: 15, color: '#8c3b27', edible: { hunger: 44, health: 10 }, tag: '+44 Hunger · Safe' },
  bogIron: { id: 'bogIron', name: 'Bog Iron', short: 'Iron', stack: 20, color: '#6b7e8c', tag: 'Braziers · Snares' },
  resin: { id: 'resin', name: 'Pine Resin', short: 'Resin', stack: 20, color: '#e69c35', tag: 'Torch · Flask' },
  reeds: { id: 'reeds', name: 'Fen Reeds', short: 'Reeds', stack: 30, color: '#9ca868', tag: 'Shelter · Bow' },
  silverMoss: { id: 'silverMoss', name: 'Silver Moss', short: 'Moss', stack: 16, color: '#88c4b8', tag: 'Medicine' },
  salt: { id: 'salt', name: 'Salt Crystal', short: 'Salt', stack: 16, color: '#d7edf5', tag: 'Wards · Beacon' },
  poultice: { id: 'poultice', name: 'Moss Poultice', short: 'Salve', stack: 8, color: '#5fb89a', edible: { hunger: 4, health: 36, curesBleed: true }, tag: '+36 HP · Cures' },
  hatchet: { id: 'hatchet', name: 'Stone Hatchet', short: 'Axe', stack: 1, color: '#b59c7d', tool: true, damage: 15, reach: 80, tag: 'Chop · Gather' },
  torch: { id: 'torch', name: 'Pitch Torch', short: 'Torch', stack: 1, color: '#f59c38', tool: true, damage: 15, reach: 84, lightRadius: 188, repelsWolf: true, tag: 'Light · Repels' },
  spear: { id: 'spear', name: 'Flint Spear', short: 'Spear', stack: 1, color: '#cbd5e0', tool: true, damage: 28, reach: 110, knockback: 215, tag: '28 DMG · Reach' },
  recurveBow: { id: 'recurveBow', name: 'Recurve Bow', short: 'Bow', stack: 1, color: '#c48f56', tool: true, ranged: true, damage: 24, range: 360, tag: '24 DMG · Ranged' },
  lantern: { id: 'lantern', name: 'Ward Lantern', short: 'Lantern', stack: 1, color: '#7be3f5', tool: true, damage: 18, reach: 88, lightRadius: 255, wardsStalker: true, tag: 'Wards Stalkers' },
  emberFlask: { id: 'emberFlask', name: 'Ember Flask', short: 'Flask', stack: 6, color: '#ff7a29', throwable: true, damage: 24, burnSec: 8.5, tag: '[Q] Fire Pool · Melts Boss' },
  furMantle: { id: 'furMantle', name: 'Wolf-Fur Mantle', short: 'Mantle', stack: 1, color: '#9e7c58', armor: true, tag: '-45% Cold & Sleet' },
};
