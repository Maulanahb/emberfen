import { PLAYER_CFG, WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';
import { isInRiverWater, isPointThawed } from '../world/tideAndVents.js';
import { spawnParticles } from './hitFeedback.js';

function pushOutCircle(p, ox, oy, radius) {
  const dx = p.x - ox;
  const dy = p.y - oy;
  const minDist = PLAYER_CFG.radius + radius;
  const dist = Math.hypot(dx, dy);
  if (dist > 0.001 && dist < minDist) {
    const push = minDist - dist;
    p.x += (dx / dist) * push;
    p.y += (dy / dist) * push;
  }
}

export function updatePlayerController(state, input, dt, events) {
  const p = state.player;
  p.dodgeCooldown = Math.max(0, p.dodgeCooldown - dt);
  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.attackTimer = Math.max(0, p.attackTimer - dt);

  const move = input.getMoveVector();
  const wantsSprint = (input.isDown('ShiftLeft') || input.isDown('ShiftRight')) && p.stamina > 8;

  // Dodge-roll with invulnerability frames
  if (input.wasPressed('Space') && p.dodgeCooldown <= 0 && p.stamina >= PLAYER_CFG.dodgeStaminaCost) {
    const dirX = move.x !== 0 || move.y !== 0 ? move.x : Math.cos(p.facing);
    const dirY = move.x !== 0 || move.y !== 0 ? move.y : Math.sin(p.facing);
    p.dodgeDirX = dirX;
    p.dodgeDirY = dirY;
    p.dodgeTimer = PLAYER_CFG.dodgeDuration;
    p.dodgeCooldown = PLAYER_CFG.dodgeCooldown;
    p.stamina -= PLAYER_CFG.dodgeStaminaCost;
    spawnParticles(state, p.x, p.y + 10, '#a89f85', 8, 95);
    events.emit('dodge', { x: p.x, y: p.y });
  }

  if (p.dodgeTimer > 0) {
    p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
    p.vx = p.dodgeDirX * PLAYER_CFG.dodgeSpeed;
    p.vy = p.dodgeDirY * PLAYER_CFG.dodgeSpeed;
  } else {
    const boost = p.speedBoostSec > 0 ? 1.24 : 1.0;
    const coldSlow = p.warmth < 15 ? 0.82 : 1.0;
    const riverWade = isInRiverWater(state, p.x, p.y) ? 0.72 : 1.0;
    const snowSlow = (state.world.snowCover ?? 0) > 0.30 && !isPointThawed(state, p.x, p.y) ? 0.84 : 1.0;
    const targetSpeed = (wantsSprint ? PLAYER_CFG.sprintSpeed : PLAYER_CFG.walkSpeed) * boost * coldSlow * riverWade * snowSlow;
    const tvx = move.x * targetSpeed;
    const tvy = move.y * targetSpeed;
    const accel = Math.min(1, dt * 15);
    p.vx += (tvx - p.vx) * accel;
    p.vy += (tvy - p.vy) * accel;
  }

  p.x = clamp(p.x + p.vx * dt, 48, WORLD.width - 48);
  p.y = clamp(p.y + p.vy * dt, 48, WORLD.height - 48);

  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 20) p.stepPhase += dt * (speed / 28);

  // Face mouse cursor cleanly
  const aimDx = input.mouse.worldX - p.x;
  const aimDy = input.mouse.worldY - p.y;
  if (Math.hypot(aimDx, aimDy) > 6) {
    p.facing = Math.atan2(aimDy, aimDx);
  }

  // Soft collision with solid resource nodes, structures, and deep peat pools
  for (const node of state.world.nodes) {
    if (!node.depleted && node.solid) pushOutCircle(p, node.x, node.y, node.radius * 0.72);
  }
  for (const s of state.world.structures) {
    if (s.hp > 0 && s.solid && s.type !== 'palisade') {
      pushOutCircle(p, s.x, s.y, s.radius * 0.78);
    }
  }
  for (const pool of state.world.pools) {
    const nx = (p.x - pool.x) / (pool.rx * 0.85);
    const ny = (p.y - pool.y) / (pool.ry * 0.85);
    const d = Math.hypot(nx, ny);
    if (d < 1 && d > 0.001) {
      p.x = pool.x + (nx / d) * pool.rx * 0.85;
      p.y = pool.y + (ny / d) * pool.ry * 0.85;
    }
  }

  return wantsSprint && speed > 40;
}
