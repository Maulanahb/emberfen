import { WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';

/** Curved diagonal path of Shatter Creek across the NE basin (between Pines & Quarry). */
export function sampleRiverCenterY(x) {
  const t = (x - 1250) / 1550;
  return 260 + t * 1120 + Math.sin(x * 0.0042) * 85;
}

/** River half-width expands dynamically from 44px (Low Tide, Day) to 98px (High Flood-Tide, Night). */
export function getRiverHalfWidth(tideLevel) {
  return 44 + clamp(tideLevel, 0, 1) * 54;
}

export function isOnTimberBridge(x, y) {
  const bx = WORLD.bridgeX;
  const by = sampleRiverCenterY(bx);
  return Math.abs(x - bx) < 42 && Math.abs(y - by) < 118;
}

export function isInRiverWater(state, x, y) {
  if (x < 1380 || isOnTimberBridge(x, y)) return false;
  const cy = sampleRiverCenterY(x);
  const hw = getRiverHalfWidth(state.world.tideLevel);
  return Math.abs(y - cy) < hw;
}

export function isOnExposedShoal(state, x, y) {
  if (x < 1420 || isOnTimberBridge(x, y)) return false;
  const cy = sampleRiverCenterY(x);
  const hw = getRiverHalfWidth(state.world.tideLevel);
  const maxHw = getRiverHalfWidth(1);
  const dist = Math.abs(y - cy);
  return dist >= hw && dist <= maxHw + 22;
}

export function createThermalVents() {
  return [
    { id: 1, x: WORLD.bridgeX - 185, y: sampleRiverCenterY(WORLD.bridgeX - 185) + 125, radius: 120, erupting: false },
    { id: 2, x: WORLD.campX - 420, y: WORLD.campY + 185, radius: 115, erupting: false },
    { id: 3, x: WORLD.campX + 355, y: WORLD.campY + 345, radius: 115, erupting: false },
  ];
}

export function updateTideAndVents(state, dt) {
  // Low Tide at Midday (0.05..0.18), rising through Dusk, High Flood-Tide throughout Night (0.95..1.0)!
  const dp = state.dayProgress;
  let targetTide = 0.1;
  if (dp < 0.13) targetTide = 0.65 * (1 - dp / 0.13) + 0.12;
  else if (dp < 0.50) targetTide = 0.08;
  else if (dp < 0.68) targetTide = 0.08 + ((dp - 0.50) / 0.18) * 0.72;
  else targetTide = 0.80 + Math.sin(((dp - 0.68) / 0.32) * Math.PI) * 0.20;

  state.world.tideLevel += (clamp(targetTide, 0, 1) - state.world.tideLevel) * Math.min(1, dt * 2.5);
  state.world.tideLabel = state.world.tideLevel < 0.28 ? 'LOW TIDE · SHOALS OPEN'
    : state.world.tideLevel < 0.68 ? 'TIDE RISING' : 'HIGH FLOOD-TIDE';

  // Geothermal steam vents erupt at Dusk/Night as natural emergency heat columns
  const ventsActive = state.world.tideLevel > 0.42 || state.phase === 'DUSK' || state.phase === 'NIGHT';
  for (const v of state.world.vents) {
    v.erupting = ventsActive;
  }

  // Tidal shoal deposits (Sulfur) are submerged at High Tide and exposed at Low Tide!
  for (const node of state.world.nodes) {
    if (node.tidalOnly) {
      node.submerged = state.world.tideLevel > 0.56;
    }
  }
}

export function getThermalVentWarmthAt(state, x, y) {
  let bonus = 0;
  for (const v of state.world.vents) {
    if (!v.erupting) continue;
    const d = Math.hypot(x - v.x, y - v.y);
    if (d < v.radius) bonus = Math.max(bonus, (1 - d / v.radius) * 14);
  }
  return bonus;
}
