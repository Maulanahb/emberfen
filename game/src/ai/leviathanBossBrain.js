import { CREATURE_SPECS } from '../config/creatures.js';
import { checkSnareTrapHit, damagePlayer } from '../combat/combatSystem.js';
import { spawnParticles, spawnPopup, triggerHitstop } from '../combat/hitFeedback.js';

function updateSegments(c) {
  if (!c.segments) {
    c.segments = Array.from({ length: 6 }, (_, i) => ({
      x: c.x - Math.cos(c.facing) * (i * 22),
      y: c.y - Math.sin(c.facing) * (i * 22),
    }));
  }
  c.segments[0].x = c.x;
  c.segments[0].y = c.y;
  for (let i = 1; i < c.segments.length; i++) {
    const prev = c.segments[i - 1];
    const seg = c.segments[i];
    const dx = prev.x - seg.x;
    const dy = prev.y - seg.y;
    const dist = Math.hypot(dx, dy) || 1;
    const spacing = 22;
    if (dist > spacing) {
      seg.x = prev.x - (dx / dist) * spacing;
      seg.y = prev.y - (dy / dist) * spacing;
    }
  }
}

export function updateFrostLeviathan(state, c, dt, events) {
  const spec = CREATURE_SPECS.frostLeviathan;
  const p = state.player;
  c.carapaceCrackedSec = Math.max(0, (c.carapaceCrackedSec ?? 0) - dt);
  c.stateTimer = Math.max(0, c.stateTimer - dt);
  c.attackCooldown = Math.max(0, c.attackCooldown - dt);

  updateSegments(c);

  // Recedes back into Shatter Creek at Dawn
  if (state.phase === 'DAY' && state.darkness < 0.15) {
    c.hp = 0;
    spawnParticles(state, c.x, c.y, '#8ef5ff', 24, 180);
    return;
  }

  if (c.snareTimer > 0) {
    c.snareTimer = Math.max(0, c.snareTimer - dt);
    c.state = 'STUNNED';
    return;
  }
  if (checkSnareTrapHit(state, c, events)) return;

  // Target outer lit Pitch Brazier first to sever the Light-Line, otherwise target Maren
  let target = p;
  let targetBrazier = null;
  let bestDist = Math.hypot(p.x - c.x, p.y - c.y);
  for (const s of state.world.structures) {
    if (s.type === 'brazier' && s.hp > 0 && s.relayLit && !(s.frozenSec > 0)) {
      const d = Math.hypot(s.x - c.x, s.y - c.y);
      if (d < bestDist + 80) {
        bestDist = d;
        target = s;
        targetBrazier = s;
      }
    }
  }

  const dx = target.x - c.x;
  const dy = target.y - c.y;
  const dist = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);

  if (c.state === 'TELEGRAPH_FROST_CONE') {
    c.vx *= 0.84;
    c.vy *= 0.84;
    if (c.stateTimer <= 0) {
      c.state = 'FROST_SURGE';
      c.stateTimer = 0.35;
      c.attackCooldown = spec.cooldownSec;
      triggerHitstop(state, 0.05, 8);
      spawnParticles(state, c.x + Math.cos(c.telegraphAngle) * 75, c.y + Math.sin(c.telegraphAngle) * 75, '#9ef7ff', 22, 220);

      // Freeze any Pitch Brazier caught inside the Frost-Gale Cone!
      for (const s of state.world.structures) {
        if (s.type === 'brazier' && s.hp > 0) {
          const sd = Math.hypot(s.x - c.x, s.y - c.y);
          const sa = Math.atan2(s.y - c.y, s.x - c.x);
          const diff = Math.abs(Math.atan2(Math.sin(sa - c.telegraphAngle), Math.cos(sa - c.telegraphAngle)));
          if (sd < 235 && diff < 0.52) {
            s.frozenSec = 18;
            spawnPopup(state, s.x, s.y - 36, 'BRAZIER FROZEN!', '#8ef5ff', 1.15);
          }
        }
      }

      // Chill & damage player if caught inside Frost-Gale Cone
      const pd = Math.hypot(p.x - c.x, p.y - c.y);
      const pa = Math.atan2(p.y - c.y, p.x - c.x);
      const pdiff = Math.abs(Math.atan2(Math.sin(pa - c.telegraphAngle), Math.cos(pa - c.telegraphAngle)));
      if (pd < 230 && pdiff < 0.50) {
        damagePlayer(state, spec.damage, spec.name, false, events);
        p.warmth = Math.max(0, p.warmth - (p.hasFurMantle ? 10 : 20));
      }
      events?.emit('leviathanFrost', { x: c.x, y: c.y });
    }
    return;
  }

  if (c.state === 'FROST_SURGE') {
    if (c.stateTimer <= 0) c.state = 'COIL_ADVANCE';
    return;
  }

  if (dist < spec.attackRange && c.attackCooldown <= 0) {
    c.state = 'TELEGRAPH_FROST_CONE';
    c.stateTimer = spec.telegraphSec;
    c.telegraphAngle = ang;
    c.facing = ang;
    return;
  }

  c.state = targetBrazier ? 'HUNT_RELAY' : 'COIL_ADVANCE';
  const slither = ang + Math.sin(state.elapsed * 3.8 + c.id) * 0.28;
  c.facing = ang;
  c.vx += (Math.cos(slither) * spec.speed - c.vx) * Math.min(1, dt * 4);
  c.vy += (Math.sin(slither) * spec.speed - c.vy) * Math.min(1, dt * 4);
}

export { updateSegments as syncLeviathanSegments };
