import { getItemCount, removeItem } from './inventorySystem.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';

export function emitNoiseRipple(state, x, y, radius = 240, label = '') {
  state.fx.ripples.push({ x, y, maxR: radius, age: 0, life: 0.72, color: 'rgba(240, 224, 184, 0.55)', label });
  if (state.fx.ripples.length > 14) state.fx.ripples.shift();
}

/** [G] Toss 1 Raw Meat ahead as scented bait to lure Ash-Wolves into Snares or Briar Boar Turf Clashes! */
export function tossMeatBait(state, events) {
  if (getItemCount(state, 'rawMeat') < 1) {
    state.ui.toastText = 'Need 1 Raw Meat to toss scented bait ([G])';
    state.ui.toastTimer = 2.0;
    return false;
  }
  removeItem(state, 'rawMeat', 1);
  const p = state.player;
  const bx = p.x + Math.cos(p.facing) * 115;
  const by = p.y + Math.sin(p.facing) * 115;
  state.world.baits.push({
    id: state.world.nextId++,
    x: bx,
    y: by,
    life: 24,
    maxLife: 24,
    scentRadius: 340,
  });
  spawnParticles(state, bx, by, '#d95b52', 8, 95);
  spawnPopup(state, bx, by - 24, 'BAIT TOSSED!', '#ffb580');
  events?.emit('baitTossed', { x: bx, y: by });
  return true;
}

export function updateScentAndNoise(state, dt) {
  const p = state.player;
  const rawCount = getItemCount(state, 'rawMeat');
  const bleedFactor = p.bleedSec > 0 ? 0.45 : 0;
  const shelterDamp = p.sheltered ? 0.55 : 1.0;
  p.scentLevel = Math.min(1, (rawCount * 0.24 + bleedFactor) * shelterDamp);

  for (let i = state.world.baits.length - 1; i >= 0; i--) {
    state.world.baits[i].life -= dt;
    if (state.world.baits[i].life <= 0) state.world.baits.splice(i, 1);
  }
  for (let i = state.fx.ripples.length - 1; i >= 0; i--) {
    state.fx.ripples[i].age += dt;
    if (state.fx.ripples[i].age >= state.fx.ripples[i].life) state.fx.ripples.splice(i, 1);
  }
}

export function findNearestBait(state, x, y, maxRange = 360) {
  let best = null;
  let bestDist = maxRange;
  for (const b of state.world.baits) {
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = b;
    }
  }
  return best;
}
