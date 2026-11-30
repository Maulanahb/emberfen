import { CREATURE_SPECS } from '../config/creatures.js';
import { getNearestHearth } from '../world/lightingField.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';

export function updateCinderMoth(state, c, dt) {
  const spec = CREATURE_SPECS.cinderMoth;
  c.attackCooldown = Math.max(0, c.attackCooldown - dt);
  c.flutterPhase = (c.flutterPhase ?? 0) + dt * 11;

  if (state.phase === 'DAY') {
    c.hp = 0;
    return;
  }

  const nearH = getNearestHearth(state, c.x, c.y);
  if (nearH && nearH.hearth.fuel > 0) {
    const h = nearH.hearth;
    const dx = h.x - c.x;
    const dy = h.y - c.y;
    const dist = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    c.facing = ang;

    if (dist < spec.attackRange && c.attackCooldown <= 0) {
      h.fuel = Math.max(0, h.fuel - spec.fuelDrain);
      c.attackCooldown = spec.cooldownSec;
      spawnParticles(state, h.x, h.y - 12, '#ff8f3a', 8, 120);
      spawnPopup(state, h.x, h.y - 34, `-${spec.fuelDrain}% FUEL`, '#ff9c59');
      c.vx = -Math.cos(ang) * 145;
      c.vy = -Math.sin(ang) * 145;
      return;
    }
    const swirl = ang + Math.sin(c.flutterPhase * 0.45) * 0.55;
    c.vx += (Math.cos(swirl) * spec.speed - c.vx) * Math.min(1, dt * 5);
    c.vy += (Math.sin(swirl) * spec.speed - c.vy) * Math.min(1, dt * 5);
  } else {
    c.wanderAngle += Math.sin(c.flutterPhase * 0.3) * dt * 2;
    c.vx += (Math.cos(c.wanderAngle) * spec.speed * 0.6 - c.vx) * dt * 3;
    c.vy += (Math.sin(c.wanderAngle) * spec.speed * 0.6 - c.vy) * dt * 3;
  }
}
