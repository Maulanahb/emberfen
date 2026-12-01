import { WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';
import { addItem, getItemCount, removeItem } from '../survival/inventorySystem.js';
import { emitNoiseRipple } from '../survival/scentAndNoise.js';
import { logChronicleEvent } from '../core/gameState.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';

function compassLabel(dx, dy) {
  const a = Math.atan2(dy, dx);
  if (a > -0.78 && a <= 0.78) return 'EAST';
  if (a > 0.78 && a <= 2.35) return 'SOUTH';
  if (a < -0.78 && a >= -2.35) return 'NORTH';
  return 'WEST';
}

export function tryFeedCompanion(state, events) {
  const dog = state.companion;
  const p = state.player;
  if (!dog || Math.hypot(dog.x - p.x, dog.y - p.y) > 98) return false;
  const food = getItemCount(state, 'rawMeat') > 0 ? 'rawMeat' : getItemCount(state, 'jerky') > 0 ? 'jerky' : null;
  if (!food) return false;
  removeItem(state, food, 1);
  dog.hunger = clamp(dog.hunger + (food === 'jerky' ? 55 : 42), 0, 100);
  dog.loyalty = clamp(dog.loyalty + 16, 0, 100);
  dog.state = 'ALERT';
  spawnParticles(state, dog.x, dog.y - 10, '#ffd878', 12, 120);
  spawnPopup(state, dog.x, dog.y - 34, 'SOOT FED · LOYALTY UP!', '#ffe38f', 1.08);
  logChronicleEvent(state, '🐕', 'Shared food with Soot (Early Bark Active)');
  events?.emit('eat', { item: food });
  return true;
}

export function updateCampHound(state, dt, events) {
  const dog = state.companion;
  const p = state.player;
  if (!dog) return;

  dog.hunger = clamp(dog.hunger - 0.16 * dt, 0, 100);
  dog.barkTimer = Math.max(0, dog.barkTimer - dt);
  dog.attackCooldown = Math.max(0, dog.attackCooldown - dt);
  dog.tailPhase += dt * (dog.hunger > 20 ? 9.5 : 2.2);

  // Starved companion retreats beside Shelter — genuine food-sharing trade-off!
  if (dog.hunger <= 15) {
    dog.state = 'HUNGRY';
    const shelter = state.world.structures.find((s) => s.type === 'shelter' && s.hp > 0);
    const tx = shelter ? shelter.x + 28 : WORLD.campX;
    const ty = shelter ? shelter.y + 18 : WORLD.campY + 30;
    const dx = tx - dog.x; const dy = ty - dog.y;
    const d = Math.hypot(dx, dy);
    if (d > 14) {
      dog.vx = (dx / d) * 115; dog.vy = (dy / d) * 115;
      dog.facing = Math.atan2(dy, dx);
    } else { dog.vx *= 0.8; dog.vy *= 0.8; }
    dog.x = clamp(dog.x + dog.vx * dt, 64, WORLD.width - 64);
    dog.y = clamp(dog.y + dog.vy * dt, 64, WORLD.height - 64);
    return;
  }

  // 1. Scan approaching threats (560px) to emit directional Early-Warning Bark!
  let nearestThreat = null;
  let nearestDist = 560;
  for (const c of state.creatures) {
    if (c.hp <= 0) continue;
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < nearestDist) { nearestDist = d; nearestThreat = c; }
  }
  if (nearestThreat && dog.barkTimer <= 0) {
    const dir = compassLabel(nearestThreat.x - p.x, nearestThreat.y - p.y);
    const label = nearestThreat.kind === 'frostLeviathan' ? 'LEVIATHAN' : nearestThreat.kind === 'ashWolf' ? 'WOLF' : nearestThreat.kind === 'briarBoar' ? 'BOAR' : 'STALKER';
    dog.barkTimer = 5.5;
    dog.barkText = `SOOT: ${label} ${dir}!`;
    emitNoiseRipple(state, dog.x, dog.y - 8, 92, 'rgba(255, 224, 128, 0.72)');
    spawnPopup(state, dog.x, dog.y - 38, dog.barkText, '#ffe285', 1.04);
  }

  // 2. Harass close threats (nips wolves / snared boars)
  if (nearestThreat && Math.hypot(nearestThreat.x - dog.x, nearestThreat.y - dog.y) < 175 && (nearestThreat.kind === 'ashWolf' || nearestThreat.snareTimer > 0)) {
    dog.state = 'HARRY';
    const ang = Math.atan2(nearestThreat.y - dog.y, nearestThreat.x - dog.x);
    const d = Math.hypot(nearestThreat.x - dog.x, nearestThreat.y - dog.y);
    dog.facing = ang;
    if (d > 32) {
      dog.vx = Math.cos(ang) * 215; dog.vy = Math.sin(ang) * 215;
    } else if (dog.attackCooldown <= 0) {
      nearestThreat.hp -= 12;
      nearestThreat.hurtFlash = 0.16;
      dog.attackCooldown = 1.35;
      spawnParticles(state, nearestThreat.x, nearestThreat.y - 6, '#ffd278', 8, 120);
      spawnPopup(state, nearestThreat.x, nearestThreat.y - 30, 'SOOT NIP -12', '#ffd978', 0.96);
    }
  } else {
    // 3. Fetch nearby ground drops for Maren, or heel attentively beside Maren
    const drop = state.world.drops.find((dr) => Math.hypot(dr.x - p.x, dr.y - p.y) < 250);
    if (drop) {
      dog.state = 'FETCH';
      const ang = Math.atan2(drop.y - dog.y, drop.x - dog.x);
      const d = Math.hypot(drop.x - dog.x, drop.y - dog.y);
      dog.facing = ang;
      dog.vx = Math.cos(ang) * 205; dog.vy = Math.sin(ang) * 205;
      if (d < 24) {
        addItem(state, drop.item, drop.count);
        state.telemetry.stats.gathered += drop.count;
        const idx = state.world.drops.indexOf(drop);
        if (idx >= 0) state.world.drops.splice(idx, 1);
        spawnPopup(state, dog.x, dog.y - 28, `SOOT FETCHED +${drop.count}`, '#ffe599', 0.98);
        events?.emit('pickup', { item: drop.item, count: drop.count });
      }
    } else {
      dog.state = 'ALERT';
      const tx = p.x + Math.cos(p.facing + 1.8) * 58;
      const ty = p.y + Math.sin(p.facing + 1.8) * 58;
      const dx = tx - dog.x; const dy = ty - dog.y;
      const d = Math.hypot(dx, dy);
      if (d > 22) {
        dog.facing = Math.atan2(dy, dx);
        dog.vx += ((dx / d) * 185 - dog.vx) * Math.min(1, dt * 6);
        dog.vy += ((dy / d) * 185 - dog.vy) * Math.min(1, dt * 6);
      } else {
        dog.vx *= 0.82; dog.vy *= 0.82;
        if (nearestThreat) dog.facing = Math.atan2(nearestThreat.y - dog.y, nearestThreat.x - dog.x);
      }
    }
  }

  dog.x = clamp(dog.x + dog.vx * dt, 64, WORLD.width - 64);
  dog.y = clamp(dog.y + dog.vy * dt, 64, WORLD.height - 64);
  const spd = Math.hypot(dog.vx, dog.vy);
  if (spd > 18) dog.stepPhase += dt * (spd / 24);
}
