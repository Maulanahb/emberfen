import { CREATURE_SPECS } from '../config/creatures.js';
import { checkSnareTrapHit, damagePlayer } from '../combat/combatSystem.js';
import { spawnParticles, spawnPopup, triggerHitstop } from '../combat/hitFeedback.js';

export function updateBriarBoar(state, c, dt, events) {
  const spec = CREATURE_SPECS.briarBoar;
  const p = state.player;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dist = Math.hypot(dx, dy);
  const angToPlayer = Math.atan2(dy, dx);

  if (c.snareTimer > 0) {
    c.snareTimer = Math.max(0, c.snareTimer - dt);
    c.state = 'STUNNED';
    return;
  }
  if (checkSnareTrapHit(state, c, events)) return;

  c.stateTimer = Math.max(0, c.stateTimer - dt);
  c.attackCooldown = Math.max(0, c.attackCooldown - dt);

  if (c.state === 'STUNNED') {
    c.vx *= 0.86;
    c.vy *= 0.86;
    if (c.stateTimer <= 0) c.state = 'AGGRO';
    return;
  }

  if (c.state === 'TELEGRAPH_CHARGE') {
    c.vx *= 0.82;
    c.vy *= 0.82;
    if (state.rng.next() < dt * 14) {
      spawnParticles(state, c.x, c.y + 12, '#9a8b74', 2, 70);
    }
    if (c.stateTimer <= 0) {
      c.state = 'CHARGE';
      c.stateTimer = spec.chargeSec;
      c.vx = Math.cos(c.telegraphAngle) * spec.chargeSpeed;
      c.vy = Math.sin(c.telegraphAngle) * spec.chargeSpeed;
      events.emit('boarCharge', { x: c.x, y: c.y });
    }
    return;
  }

  if (c.state === 'CHARGE') {
    // Boar smashes barricades during charge (and gets briefly stunned!)
    for (const s of state.world.structures) {
      if (s.type !== 'palisade' || s.hp <= 0) continue;
      if (Math.hypot(c.x - s.x, c.y - s.y) < c.radius + s.radius + 6) {
        s.hp = Math.max(0, s.hp - spec.structureDamage);
        c.hp -= s.thorns;
        c.state = 'STUNNED';
        c.stateTimer = 1.25;
        c.attackCooldown = spec.cooldownSec;
        triggerHitstop(state, 0.04, 6);
        spawnParticles(state, s.x, s.y, '#c9935b', 12, 180);
        spawnPopup(state, s.x, s.y - 28, 'WALL RAMMED!', '#f29559');
        return;
      }
    }
    if (dist < c.radius + 22) {
      damagePlayer(state, spec.damage, spec.name, true, events);
      c.state = 'AGGRO';
      c.attackCooldown = spec.cooldownSec;
      return;
    }
    if (c.stateTimer <= 0) {
      c.state = 'AGGRO';
      c.attackCooldown = spec.cooldownSec;
    }
    return;
  }

  if (dist < spec.attackRange && c.attackCooldown <= 0) {
    c.state = 'TELEGRAPH_CHARGE';
    c.stateTimer = spec.telegraphSec;
    c.telegraphAngle = angToPlayer;
    c.facing = angToPlayer;
    return;
  }

  if (dist < spec.detectRange) {
    c.state = 'AGGRO';
    c.facing = angToPlayer;
    c.vx += (Math.cos(angToPlayer) * spec.speed - c.vx) * Math.min(1, dt * 4.5);
    c.vy += (Math.sin(angToPlayer) * spec.speed - c.vy) * Math.min(1, dt * 4.5);
  } else {
    c.state = 'GRAZE';
    c.wanderAngle += (state.rng.next() - 0.5) * dt * 1.1;
    c.facing = c.wanderAngle;
    c.vx += (Math.cos(c.wanderAngle) * spec.speed * 0.35 - c.vx) * dt * 3;
    c.vy += (Math.sin(c.wanderAngle) * spec.speed * 0.35 - c.vy) * dt * 3;
  }
}
