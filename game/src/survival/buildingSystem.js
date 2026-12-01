import { WORLD } from '../config/constants.js';
import { getRecipeById } from '../config/recipes.js';
import { logChronicleEvent } from '../core/gameState.js';
import { addItem, consumeIngredients, getItemCount, hasIngredients, removeItem } from './inventorySystem.js';
import { computeLightNetwork } from './lightNetwork.js';
import { getNearestHearth } from '../world/lightingField.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';

const STRUCTURE_STATS = {
  hearth: { radius: 24, maxHp: 180, fuel: 85, solid: true },
  brazier: { radius: 18, maxHp: 130, solid: true, relayLit: false, frozenSec: 0 },
  tidalWeir: { radius: 26, maxHp: 120, solid: false, catchReady: true },
  shelter: { radius: 34, maxHp: 210, solid: false },
  palisade: { radius: 22, maxHp: 140, thorns: 11, solid: true },
  snare: { radius: 18, maxHp: 70, armed: true, solid: false },
  dryingRack: { radius: 20, maxHp: 100, progress: 0, solid: true },
};

export function canPlaceStructureAt(state, buildType, x, y) {
  const spec = STRUCTURE_STATS[buildType];
  if (!spec) return false;
  if (x < 90 || x > WORLD.width - 90 || y < 90 || y > WORLD.height - 90) return false;
  if (Math.hypot(x - state.player.x, y - state.player.y) > 220) return false;
  for (const pool of state.world.pools) {
    if (((x - pool.x) / (pool.rx + 18)) ** 2 + ((y - pool.y) / (pool.ry + 18)) ** 2 < 1) return false;
  }
  for (const s of state.world.structures) {
    if (s.hp <= 0) continue;
    const minDist = (buildType === 'shelter' && s.type === 'hearth') || (buildType === 'hearth' && s.type === 'shelter')
      ? 78 : spec.radius + s.radius + 6;
    if (Math.hypot(x - s.x, y - s.y) < minDist) return false;
  }
  return true;
}

export function placeStructure(state, recipeId, x, y, events, bypassCost = false, silent = false) {
  const recipe = getRecipeById(recipeId);
  if (!recipe?.buildType) return null;
  const spec = STRUCTURE_STATS[recipe.buildType];
  if (!spec) return null;
  if (!bypassCost) {
    if (!canPlaceStructureAt(state, recipe.buildType, x, y)) return null;
    if (!hasIngredients(state, recipe.inputs)) return null;
    consumeIngredients(state, recipe.inputs);
  }
  const built = {
    id: state.world.nextId++,
    type: recipe.buildType,
    x,
    y,
    radius: spec.radius,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
    solid: spec.solid,
    fuel: spec.fuel ?? 0,
    thorns: spec.thorns ?? 0,
    armed: spec.armed ?? false,
    progress: spec.progress ?? 0,
    relayLit: spec.relayLit ?? false,
    frozenSec: spec.frozenSec ?? 0,
    catchReady: spec.catchReady ?? false,
    meatLoaded: recipe.buildType === 'dryingRack' ? 1 : 0,
  };
  state.world.structures.push(built);
  state.player.buildRecipeId = null;
  state.telemetry.stats.built += 1;
  computeLightNetwork(state);
  if (!silent) {
    spawnParticles(state, x, y - 6, '#e3be7a', 14, 150);
    const label = built.type === 'brazier' && built.relayLit ? 'RELAY LINKED!' : `BUILT ${recipe.name.toUpperCase()}`;
    spawnPopup(state, x, y - 34, label, '#ffe08a');
    logChronicleEvent(state, '⛺', `Built ${recipe.name}`);
    events.emit('build', { type: built.type, x, y });
  }
  return built;
}

export function tryStokeNearestHearth(state, events) {
  const near = getNearestHearth(state, state.player.x, state.player.y);
  if (!near || near.dist > 135) return false;
  if (getItemCount(state, 'wood') < 1) {
    state.ui.toastText = 'Need 1 Pine Wood to stoke Hearth';
    state.ui.toastTimer = 2.0;
    return false;
  }
  removeItem(state, 'wood', 1);
  near.hearth.fuel = Math.min(100, near.hearth.fuel + 28);
  state.player.warmth = Math.min(100, state.player.warmth + 12);
  computeLightNetwork(state);
  spawnParticles(state, near.hearth.x, near.hearth.y - 12, '#ff9d3b', 16, 150);
  spawnPopup(state, near.hearth.x, near.hearth.y - 36, 'HEARTH STOKED +28%', '#ffb85c');
  events.emit('stoke', { x: near.hearth.x, y: near.hearth.y });
  return true;
}

export function tryRepairNearestPalisade(state, events) {
  let target = null;
  let bestDist = 115;
  for (const s of state.world.structures) {
    if (s.type !== 'palisade' || s.hp <= 0 || s.hp >= s.maxHp) continue;
    const d = Math.hypot(s.x - state.player.x, s.y - state.player.y);
    if (d < bestDist) {
      bestDist = d;
      target = s;
    }
  }
  if (!target || getItemCount(state, 'wood') < 1) return false;
  removeItem(state, 'wood', 1);
  target.hp = Math.min(target.maxHp, target.hp + 55);
  spawnParticles(state, target.x, target.y - 8, '#d9b584', 10, 120);
  spawnPopup(state, target.x, target.y - 32, 'WALL REPAIRED +55', '#a0e8a4');
  events.emit('build', { type: 'palisade', x: target.x, y: target.y });
  return true;
}

export function updateStructures(state, dt, events) {
  for (const s of state.world.structures) {
    if (s.hp <= 0) continue;
    if (s.type === 'dryingRack') {
      if (s.meatLoaded <= 0 && getItemCount(state, 'rawMeat') > 0 && Math.hypot(s.x - state.player.x, s.y - state.player.y) < 110) {
        removeItem(state, 'rawMeat', 1);
        s.meatLoaded = 1;
        s.progress = 0;
      }
      if (s.meatLoaded > 0) {
        s.progress += dt / 18;
        if (s.progress >= 1) {
          s.progress = 0;
          s.meatLoaded = 0;
          addItem(state, 'jerky', 2);
          spawnPopup(state, s.x, s.y - 30, '+2 SMOKED JERKY', '#f5c784');
          events.emit('pickup', { item: 'jerky', count: 2 });
        }
      }
    }
  }
}
