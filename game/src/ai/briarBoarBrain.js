import { CREATURE_SPECS } from '../config/creatures.js';
import { checkSnareTrapHit, damagePlayer } from '../combat/combatSystem.js';
import { spawnParticles, spawnPopup, triggerHitstop } from '../combat/hitFeedback.js';

export function updateBriarBoar(state, c, dt, events) {
  const spec = CREATURE_SPECS.briarBoar;
  const p = state.player;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const distPlayer = Math.hypot(dx, dy);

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

  // Ecosystem Inter-Species Aggro: Territorial Briar Boars attack nearby Ash-Wolves (TURF CLASH!)
  let target = p;
  let targetWolf = null;
  let dist = distPlayer;
  for (const other of state.creatures) {
    if (other.kind !== 'ashWolf' || other.hp <= 0) continue;
    const wd = Math.hypot(other.x - c.x, other.y - c.y);
    if (wd < 230 && wd < dist + 40) {
      dist = wd;
      target = other;
      targetWolf = other;
    }
  }
  const angToTarget = Math.atan2(target.y - c.y, target.x - c.x);

  if (c.state === 'TELEGRAPH_CHARGE') {
    c.vx *= 0.82;
    c.vy *= 0.82;
    if (c.stateTimer > spec.telegraphSec * 0.35) {
      c.telegraphAngle = angToTarget;
      c.facing = angToTarget;
    }
    if (state.rng.next() < dt * 14) spawnParticles(state, c.x, c.y + 12, '#9a8b74', 2, 70);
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
    // Boar slams Ash-Wolf in a real TURF CLASH!
    for (const other of state.creatures) {
      if (other.kind !== 'ashWolf' || other.hp <= 0) continue;
      if (Math.hypot(c.x - other.x, c.y - other.y) < c.radius + other.radius + 10) {
        other.hp -= 28;
        other.hurtFlash = 0.25;
        other.vx += Math.cos(c.telegraphAngle) * 240;
        other.vy += Math.sin(c.telegraphAngle) * 240;
        c.state = 'AGGRO';
        c.attackCooldown = spec.cooldownSec;
        state.telemetry.stats.turfClashes = (state.telemetry.stats.turfClashes ?? 0) + 1;
        triggerHitstop(state, 0.045, 7);
        spawnParticles(state, other.x, other.y - 8, '#ff9c59', 14, 175);
        spawnPopup(state, other.x, other.y - 36, 'TURF CLASH! -28', '#ffd866', 1.18);
        return;
      }
    }
    if (distPlayer < c.radius + 22) {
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
    c.telegraphAngle = angToTarget;
    c.facing = angToTarget;
    return;
  }

  if (dist < spec.detectRange || targetWolf) {
    c.state = 'AGGRO';
    c.facing = angToTarget;
    c.vx += (Math.cos(angToTarget) * spec.speed - c.vx) * Math.min(1, dt * 4.5);
    c.vy += (Math.sin(angToTarget) * spec.speed - c.vy) * Math.min(1, dt * 4.5);
  } else {
    c.state = 'GRAZE';
    c.wanderAngle += (state.rng.next() - 0.5) * dt * 1.1;
    c.facing = c.wanderAngle;
    c.vx += (Math.cos(c.wanderAngle) * spec.speed * 0.35 - c.vx) * dt * 3;
    c.vy += (Math.sin(c.wanderAngle) * spec.speed * 0.35 - c.vy) * dt * 3;
  }
}
