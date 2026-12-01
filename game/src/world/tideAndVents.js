import { WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';

export function sampleRiverCenterY(x) {
  const t = (x - 1250) / 1550;
  return 260 + t * 1120 + Math.sin(x * 0.0042) * 85;
}

export function getRiverHalfWidth(tideLevel) {
  return 44 + clamp(tideLevel, 0, 1) * 54;
}

export function getBridgeAngle() {
  const bx = WORLD.bridgeX;
  const dy = sampleRiverCenterY(bx + 24) - sampleRiverCenterY(bx - 24);
  return Math.atan2(dy, 48);
}

export function isOnTimberBridge(x, y) {
  const bx = WORLD.bridgeX;
  const by = sampleRiverCenterY(bx);
  const ang = getBridgeAngle();
  const dx = x - bx;
  const dy = y - by;
  const lx = dx * Math.cos(ang) + dy * Math.sin(ang);
  const ly = -dx * Math.sin(ang) + dy * Math.cos(ang);
  return Math.abs(lx) < 42 && Math.abs(ly) < 122;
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

/** Active warm zones that dynamically melt winter whiteout snow into thawed autumn ground. */
export function getThawDomes(state) {
  const domes = [];
  for (const s of state.world.structures) {
    if (s.hp <= 0) continue;
    if (s.type === 'hearth' && s.fuel > 0) domes.push({ x: s.x, y: s.y, r: 205 + (s.fuel / 100) * 65 });
    else if (s.type === 'brazier' && s.relayLit && !(s.frozenSec > 0)) domes.push({ x: s.x, y: s.y, r: 168 });
    else if (s.type === 'beacon' && s.stage > 0) domes.push({ x: s.x, y: s.y, r: 135 + s.stage * 32 });
  }
  for (const v of state.world.vents ?? []) {
    if (v.erupting) domes.push({ x: v.x, y: v.y, r: 122 });
  }
  for (const fp of state.world.firePools ?? []) {
    domes.push({ x: fp.x, y: fp.y, r: fp.radius + 44 });
  }
  return domes;
}

export function isPointThawed(state, x, y) {
  if ((state.world.snowCover ?? 0) < 0.25) return true;
  for (const d of getThawDomes(state)) {
    if (Math.hypot(x - d.x, y - d.y) < d.r) return true;
  }
  return false;
}

export function updateTideAndVents(state, dt) {
  const dp = state.dayProgress;
  const weirCount = state.world.structures.filter((s) => s.type === 'tidalWeir' && s.hp > 0).length;
  const weirDelay = Math.min(0.10, weirCount * 0.05);

  let targetTide = 0.1;
  if (dp < 0.13) targetTide = 0.65 * (1 - dp / 0.13) + 0.12;
  else if (dp < 0.50 + weirDelay) targetTide = 0.08;
  else if (dp < 0.68) targetTide = 0.08 + ((dp - (0.50 + weirDelay)) / Math.max(0.08, 0.18 - weirDelay)) * 0.72;
  else targetTide = 0.80 + Math.sin(((dp - 0.68) / 0.32) * Math.PI) * 0.20;

  state.world.tideLevel += (clamp(targetTide, 0, 1) - state.world.tideLevel) * Math.min(1, dt * 2.5);
  state.world.tideLabel = state.world.tideLevel < 0.28 ? 'LOW TIDE · SHOALS OPEN'
    : state.world.tideLevel < 0.68 ? 'TIDE RISING' : 'HIGH FLOOD-TIDE';

  // Winter Snowfront escalates sharply from Day 4 Dusk into Night 5 Leviathan Whiteout & Day 7 Glacier Whiteout!
  let targetSnow = 0;
  if (state.day >= 5) targetSnow = state.phase === 'DAWN' && state.world.beaconStage >= 3 ? 0.22 : 0.94;
  else if (state.day === 4 && dp > 0.52) targetSnow = 0.45;
  state.world.snowCover += (targetSnow - (state.world.snowCover ?? 0)) * Math.min(1, dt * 1.8);

  const ventsActive = state.world.tideLevel > 0.42 || state.phase === 'DUSK' || state.phase === 'NIGHT';
  for (const v of state.world.vents) v.erupting = ventsActive;

  for (const node of state.world.nodes) {
    if (node.tidalOnly) node.submerged = state.world.tideLevel > 0.56;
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
