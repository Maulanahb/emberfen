import { ITEMS, PLAYER_CFG } from '../config/constants.js';
import { NODE_SPECS, spawnGroundDrop } from '../world/resourceNodes.js';
import { addItem } from './inventorySystem.js';
import { emitNoiseRipple } from './scentAndNoise.js';
import { spawnParticles, spawnPopup, triggerHitstop } from '../combat/hitFeedback.js';

export function tryHarvestNode(state, events) {
  const p = state.player;
  const activeSlot = state.inventory.hotbar[p.activeSlot];
  const toolPower = activeSlot?.item === 'hatchet' ? 16 : activeSlot?.item === 'spear' ? 13 : 10;

  let best = null;
  let bestScore = Infinity;
  for (const node of state.world.nodes) {
    if (node.depleted || node.submerged) continue;
    const dist = Math.hypot(node.x - p.x, node.y - p.y);
    if (dist > PLAYER_CFG.harvestReach + node.radius) continue;
    const ang = Math.atan2(node.y - p.y, node.x - p.x);
    const diff = Math.abs(Math.atan2(Math.sin(ang - p.facing), Math.cos(ang - p.facing)));
    const score = dist + diff * 35;
    if (score < bestScore) {
      bestScore = score;
      best = node;
    }
  }
  if (!best) return false;

  best.hp -= toolPower;
  best.shake = 0.24;
  p.attackTimer = 0.22;
  p.attackCooldown = 0.34;
  p.attackKind = activeSlot?.item ?? 'hatchet';
  triggerHitstop(state, 0.032, 3.5);
  emitNoiseRipple(state, best.x, best.y, 135, 'rgba(242, 224, 178, 0.48)');

  const chipColor = best.kind === 'sulfurDeposit' ? '#f5df66'
    : best.kind.includes('flint') || best.kind.includes('Iron') || best.kind.includes('salt') ? '#d9e6f2'
      : best.kind === 'berryBramble' ? '#d94854' : best.kind === 'birchTree' ? '#f2ba49' : '#c9935b';
  spawnParticles(state, best.x, best.y - 8, chipColor, 7, 130);
  events.emit('harvestHit', { kind: best.kind, x: best.x, y: best.y });

  if (best.hp <= 0) {
    best.depleted = true;
    best.depletedDay = state.day;
    const spec = NODE_SPECS[best.kind];
    for (const yld of spec.yields) {
      const amount = state.rng.int(yld.min, yld.max);
      spawnGroundDrop(state, yld.item, amount, best.x, best.y);
    }
    if (spec.bonusYield && state.rng.next() < spec.bonusYield.chance) {
      spawnGroundDrop(state, spec.bonusYield.item, spec.bonusYield.count, best.x, best.y);
    }
    spawnParticles(state, best.x, best.y - 6, chipColor, 14, 175);
    events.emit('harvestBreak', { kind: best.kind, x: best.x, y: best.y });
  }
  return true;
}

export function updateGroundDrops(state, dt, events) {
  const p = state.player;
  for (let i = state.world.drops.length - 1; i >= 0; i--) {
    const drop = state.world.drops[i];
    drop.age += dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vx *= Math.pow(0.06, dt);
    drop.vy *= Math.pow(0.06, dt);

    const dist = Math.hypot(p.x - drop.x, p.y - drop.y);
    if (drop.age > 0.18 && dist < PLAYER_CFG.pickupRadius * 1.4) {
      const pull = Math.min(1, dt * 11);
      drop.x += (p.x - drop.x) * pull;
      drop.y += (p.y - drop.y) * pull;
    }
    if (drop.age > 0.22 && dist < 26) {
      addItem(state, drop.item, drop.count);
      state.telemetry.stats.gathered += drop.count;
      const spec = ITEMS[drop.item];
      spawnPopup(state, drop.x, drop.y - 20, `+${drop.count} ${spec.name.toUpperCase()}`, '#f7dfa0');
      events.emit('pickup', { item: drop.item, count: drop.count });
      state.world.drops.splice(i, 1);
    }
  }
}
