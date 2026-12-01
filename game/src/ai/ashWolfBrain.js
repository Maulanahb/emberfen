import { CREATURE_SPECS } from '../config/creatures.js';
import { checkSnareTrapHit, damagePlayer } from '../combat/combatSystem.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';
import { findNearestBait } from '../survival/scentAndNoise.js';
import { getNearestHearth, isPointWarded } from '../world/lightingField.js';

export function updateAshWolf(state, c, dt, events) {
  const spec = CREATURE_SPECS.ashWolf;
  const p = state.player;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dist = Math.hypot(dx, dy);
  const angToPlayer = Math.atan2(dy, dx);

  if (c.snareTimer > 0) {
    c.snareTimer = Math.max(0, c.snareTimer - dt);
    return;
  }
  if (checkSnareTrapHit(state, c, events)) return;

  c.stateTimer = Math.max(0, c.stateTimer - dt);
  c.attackCooldown = Math.max(0, c.attackCooldown - dt);

  if (c.recoilTimer > 0) {
    c.recoilTimer = Math.max(0, c.recoilTimer - dt);
    c.state = 'RECOIL_LIGHT';
    c.facing = angToPlayer + Math.PI;
    c.vx += Math.cos(c.facing) * spec.speed * 2.2 * dt;
    c.vy += Math.sin(c.facing) * spec.speed * 2.2 * dt;
    return;
  }

  for (const s of state.world.structures) {
    if (s.type !== 'palisade' || s.hp <= 0) continue;
    const sd = Math.hypot(c.x - s.x, c.y - s.y);
    if (sd < c.radius + s.radius + 4) {
      const pushAng = Math.atan2(c.y - s.y, c.x - s.x);
      c.x = s.x + Math.cos(pushAng) * (c.radius + s.radius + 5);
      c.y = s.y + Math.sin(pushAng) * (c.radius + s.radius + 5);
      if (c.attackCooldown <= 0) {
        s.hp = Math.max(0, s.hp - spec.damage);
        c.hp -= s.thorns;
        c.attackCooldown = 1.1;
        spawnParticles(state, s.x, s.y, '#c48f5a', 7, 130);
        spawnPopup(state, s.x, s.y - 24, `SPIKES -${s.thorns}`, '#f0b86e');
      }
    }
  }

  // Scented Bait Lure: Wolves break off chase to devour tossed Raw Meat (luring them into Snares or Boars!)
  if (c.state === 'FEED_BAIT' && c.stateTimer > 0) {
    c.vx *= 0.78;
    c.vy *= 0.78;
    return;
  }
  const bait = findNearestBait(state, c.x, c.y, 380);
  if (bait && c.state !== 'LUNGE') {
    const bang = Math.atan2(bait.y - c.y, bait.x - c.x);
    const bdist = Math.hypot(bait.x - c.x, bait.y - c.y);
    c.state = 'LURED_BY_BAIT';
    c.facing = bang;
    c.vx += (Math.cos(bang) * spec.speed * 1.05 - c.vx) * Math.min(1, dt * 6);
    c.vy += (Math.sin(bang) * spec.speed * 1.05 - c.vy) * Math.min(1, dt * 6);
    if (bdist < 24) {
      bait.life = 0;
      c.state = 'FEED_BAIT';
      c.stateTimer = 1.25;
      spawnPopup(state, c.x, c.y - 32, 'BAITED!', '#ffb870');
    }
    return;
  }

  if (c.state === 'TELEGRAPH_LUNGE') {
    c.vx *= 0.85;
    c.vy *= 0.85;
    if (c.stateTimer <= 0) {
      c.state = 'LUNGE';
      c.stateTimer = spec.lungeSec;
      c.vx = Math.cos(c.telegraphAngle) * spec.lungeSpeed;
      c.vy = Math.sin(c.telegraphAngle) * spec.lungeSpeed;
      events.emit('wolfLunge', { x: c.x, y: c.y });
    }
    return;
  }

  if (c.state === 'LUNGE') {
    if (dist < c.radius + 20) {
      damagePlayer(state, spec.damage, spec.name, true, events);
      c.state = 'STALK_PERIMETER';
      c.attackCooldown = spec.cooldownSec;
    } else if (c.stateTimer <= 0) {
      c.state = 'STALK_PERIMETER';
      c.attackCooldown = spec.cooldownSec;
    }
    return;
  }

  const nearH = getNearestHearth(state, c.x, c.y);
  const warded = isPointWarded(state, c.x, c.y);
  const scentBonus = (p.scentLevel ?? 0) * 210;

  if (dist < spec.attackRange && c.attackCooldown <= 0) {
    c.state = 'TELEGRAPH_LUNGE';
    c.stateTimer = spec.telegraphSec;
    c.telegraphAngle = angToPlayer;
    c.facing = angToPlayer;
    return;
  }

  if (dist < spec.detectRange + scentBonus) {
    c.state = 'STALK_PERIMETER';
    const flankBias = warded && nearH && nearH.dist < 170 ? 0.85 : 0.25;
    const moveAng = angToPlayer + flankBias * c.flankDir;
    c.facing = angToPlayer;
    c.vx += (Math.cos(moveAng) * spec.speed - c.vx) * Math.min(1, dt * 5);
    c.vy += (Math.sin(moveAng) * spec.speed - c.vy) * Math.min(1, dt * 5);
  } else {
    c.state = 'PROWL';
    c.wanderAngle += (state.rng.next() - 0.5) * dt * 1.6;
    c.facing = c.wanderAngle;
    c.vx += (Math.cos(c.wanderAngle) * spec.speed * 0.45 - c.vx) * dt * 3;
    c.vy += (Math.sin(c.wanderAngle) * spec.speed * 0.45 - c.vy) * dt * 3;
  }
}
