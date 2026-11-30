import { CREATURE_SPECS } from '../config/creatures.js';
import { damagePlayer } from '../combat/combatSystem.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';
import { getActiveLightSources, isPointWarded } from '../world/lightingField.js';

export function updateMireStalker(state, c, dt, events) {
  const spec = CREATURE_SPECS.mireStalker;
  const p = state.player;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dist = Math.hypot(dx, dy);
  const angToPlayer = Math.atan2(dy, dx);

  c.stateTimer = Math.max(0, c.stateTimer - dt);
  c.attackCooldown = Math.max(0, c.attackCooldown - dt);
  c.wardPopupCooldown = Math.max(0, (c.wardPopupCooldown ?? 0) - dt);

  // Melt away into fen-mist during full daylight!
  if (state.phase === 'DAY' && state.darkness < 0.15) {
    c.hp = 0;
    spawnParticles(state, c.x, c.y - 14, '#7be3f5', 14, 130);
    return;
  }

  // Physically repelled by Hearthlight, Ward Lantern, or Salt Ward Ring
  if (isPointWarded(state, c.x, c.y) || c.recoilTimer > 0) {
    c.recoilTimer = Math.max(0, c.recoilTimer - dt);
    c.state = 'LIGHT_EDGE_PACE';
    let repX = c.x - p.x;
    let repY = c.y - p.y;
    for (const src of getActiveLightSources(state)) {
      if (!src.wardsStalker) continue;
      const d = Math.hypot(c.x - src.x, c.y - src.y);
      if (d < src.radius * 1.05 && d > 1) {
        repX = c.x - src.x;
        repY = c.y - src.y;
      }
    }
    const repAng = Math.atan2(repY, repX);
    const orbitAng = repAng + Math.PI * 0.44 * c.flankDir;
    c.vx += (Math.cos(repAng) * 145 + Math.cos(orbitAng) * 75 - c.vx) * Math.min(1, dt * 6);
    c.vy += (Math.sin(repAng) * 145 + Math.sin(orbitAng) * 75 - c.vy) * Math.min(1, dt * 6);
    c.facing = angToPlayer;
    if (c.wardPopupCooldown <= 0) {
      c.wardPopupCooldown = 3.6;
      spawnParticles(state, c.x, c.y - 16, '#84f2ff', 8, 120);
      spawnPopup(state, c.x, c.y - 36, 'LIGHT WARDED!', '#84f2ff');
    }
    return;
  }

  if (c.state === 'TELEGRAPH_AMBUSH') {
    c.vx *= 0.84;
    c.vy *= 0.84;
    if (c.stateTimer <= 0) {
      c.state = 'LUNGE';
      c.stateTimer = spec.lungeSec;
      c.vx = Math.cos(c.telegraphAngle) * spec.lungeSpeed;
      c.vy = Math.sin(c.telegraphAngle) * spec.lungeSpeed;
      events.emit('stalkerHiss', { x: c.x, y: c.y });
    }
    return;
  }

  if (c.state === 'LUNGE') {
    if (dist < c.radius + 20) {
      damagePlayer(state, spec.damage, spec.name, true, events);
      c.state = 'SLITHER';
      c.attackCooldown = spec.cooldownSec;
    } else if (c.stateTimer <= 0) {
      c.state = 'SLITHER';
      c.attackCooldown = spec.cooldownSec;
    }
    return;
  }

  if (dist < spec.attackRange && c.attackCooldown <= 0 && !isPointWarded(state, p.x, p.y)) {
    c.state = 'TELEGRAPH_AMBUSH';
    c.stateTimer = spec.telegraphSec;
    c.telegraphAngle = angToPlayer;
    c.facing = angToPlayer;
    return;
  }

  // Pace menacingly along the firelight boundary waiting for the hearth to dim
  c.state = 'SLITHER';
  c.facing = angToPlayer;
  const targetSpeed = dist < spec.detectRange ? spec.speed : spec.speed * 0.55;
  c.vx += (Math.cos(angToPlayer) * targetSpeed - c.vx) * Math.min(1, dt * 4);
  c.vy += (Math.sin(angToPlayer) * targetSpeed - c.vy) * Math.min(1, dt * 4);
}
