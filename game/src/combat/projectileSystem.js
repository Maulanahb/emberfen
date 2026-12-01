import { ITEMS } from '../config/constants.js';
import { CREATURE_SPECS } from '../config/creatures.js';
import { removeItem } from '../survival/inventorySystem.js';
import { spawnGroundDrop } from '../world/resourceNodes.js';
import { spawnParticles, spawnPopup, triggerHitstop } from './hitFeedback.js';

export function fireRecurveArrow(state, events, aimX, aimY) {
  const p = state.player;
  if (typeof aimX === 'number' && typeof aimY === 'number' && Math.hypot(aimX - p.x, aimY - p.y) > 4) {
    p.facing = Math.atan2(aimY - p.y, aimX - p.x);
  }
  const speed = 580;
  state.world.projectiles.push({
    id: state.world.nextId++,
    kind: 'arrow',
    x: p.x + Math.cos(p.facing) * 20,
    y: p.y - 6 + Math.sin(p.facing) * 20,
    vx: Math.cos(p.facing) * speed,
    vy: Math.sin(p.facing) * speed,
    angle: p.facing,
    damage: ITEMS.recurveBow.damage + (p.critBoostSec > 0 ? 10 : 0),
    life: 0.72,
    maxLife: 0.72,
  });
  p.attackTimer = 0.20;
  p.attackCooldown = 0.42;
  p.attackKind = 'recurveBow';
  events?.emit('bowShoot', { x: p.x, y: p.y });
  return true;
}

export function throwEmberFlask(state, targetX, targetY, events) {
  if (!removeItem(state, 'emberFlask', 1)) return false;
  const p = state.player;
  const ang = Math.atan2(targetY - p.y, targetX - p.x);
  const dist = Math.min(270, Math.max(70, Math.hypot(targetX - p.x, targetY - p.y)));
  const flightSec = 0.34;
  state.world.projectiles.push({
    id: state.world.nextId++,
    kind: 'flask',
    x: p.x,
    y: p.y - 10,
    startX: p.x,
    startY: p.y - 10,
    tx: p.x + Math.cos(ang) * dist,
    ty: p.y + Math.sin(ang) * dist,
    age: 0,
    life: flightSec,
    maxLife: flightSec,
    angle: ang,
  });
  p.attackTimer = 0.22;
  p.attackCooldown = 0.45;
  events?.emit('swing', { weapon: 'emberFlask' });
  return true;
}

export function spawnFirePool(state, x, y, duration = 8.5) {
  state.world.firePools.push({
    id: state.world.nextId++,
    x,
    y,
    radius: 74,
    lightRadius: 165,
    life: duration,
    maxLife: duration,
    tick: 0,
  });
  spawnParticles(state, x, y, '#ff8e2b', 22, 185);
}

function applyCreatureKill(state, idx) {
  const c = state.creatures[idx];
  const spec = CREATURE_SPECS[c.kind];
  for (const drop of spec.drops) spawnGroundDrop(state, drop.item, drop.count, c.x, c.y);
  state.telemetry.stats.threatsDefeated += 1;
  if (c.kind === 'frostLeviathan') state.telemetry.stats.bossesSlain = (state.telemetry.stats.bossesSlain ?? 0) + 1;
  spawnParticles(state, c.x, c.y - 10, '#ffe078', 18, 200);
  state.creatures.splice(idx, 1);
}

export function updateProjectilesAndFirePools(state, dt, events) {
  for (let i = state.world.projectiles.length - 1; i >= 0; i--) {
    const pr = state.world.projectiles[i];
    pr.life -= dt;
    if (pr.kind === 'arrow') {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      let hit = false;
      for (let j = state.creatures.length - 1; j >= 0; j--) {
        const c = state.creatures[j];
        if (Math.hypot(c.x - pr.x, c.y - pr.y) < c.radius + 14) {
          const mult = (c.snareTimer > 0 || c.carapaceCrackedSec > 0) ? 1.45 : 1.0;
          const dmg = Math.round(pr.damage * mult);
          c.hp -= dmg;
          c.hurtFlash = 0.22;
          c.vx += Math.cos(pr.angle) * 145;
          c.vy += Math.sin(pr.angle) * 145;
          spawnPopup(state, c.x, c.y - 28, dmg >= 26 ? `CRIT ${dmg}!` : `-${dmg}`, '#ffe066', dmg >= 26 ? 1.15 : 1);
          spawnParticles(state, pr.x, pr.y, '#ffe599', 10, 165);
          triggerHitstop(state, 0.036, 5);
          events?.emit('hitEnemy', { kind: c.kind, dmg, isCrit: dmg >= 26 });
          if (c.hp <= 0) applyCreatureKill(state, j);
          hit = true;
          break;
        }
      }
      if (hit || pr.life <= 0) state.world.projectiles.splice(i, 1);
    } else if (pr.kind === 'flask') {
      pr.age += dt;
      const t = Math.min(1, pr.age / pr.maxLife);
      pr.x = pr.startX + (pr.tx - pr.startX) * t;
      pr.y = pr.startY + (pr.ty - pr.startY) * t - Math.sin(t * Math.PI) * 58;
      if (pr.life <= 0) {
        spawnFirePool(state, pr.tx, pr.ty, ITEMS.emberFlask.burnSec);
        triggerHitstop(state, 0.045, 7);
        // Immediate splash impact & carapace crack on Leviathan!
        for (let j = state.creatures.length - 1; j >= 0; j--) {
          const c = state.creatures[j];
          if (Math.hypot(c.x - pr.tx, c.y - pr.ty) < 96 + c.radius) {
            c.hp -= ITEMS.emberFlask.damage;
            c.hurtFlash = 0.28;
            if (c.kind === 'frostLeviathan') {
              c.carapaceCrackedSec = 9.0;
              spawnPopup(state, c.x, c.y - 46, 'CARAPACE CRACKED!', '#ffbe59', 1.2);
            } else {
              spawnPopup(state, c.x, c.y - 30, `BURNED -${ITEMS.emberFlask.damage}!`, '#ff9c47', 1.1);
            }
            if (c.hp <= 0) applyCreatureKill(state, j);
          }
        }
        events?.emit('flaskBurst', { x: pr.tx, y: pr.ty });
        state.world.projectiles.splice(i, 1);
      }
    }
  }

  // Crackling ground fire-pools burn raiders and warm Maren
  for (let i = state.world.firePools.length - 1; i >= 0; i--) {
    const fp = state.world.firePools[i];
    fp.life -= dt;
    fp.tick += dt;
    if (fp.tick >= 0.65) {
      fp.tick = 0;
      for (let j = state.creatures.length - 1; j >= 0; j--) {
        const c = state.creatures[j];
        if (Math.hypot(c.x - fp.x, c.y - fp.y) < fp.radius + c.radius) {
          c.hp -= 9;
          c.hurtFlash = 0.14;
          if (c.kind === 'frostLeviathan') c.carapaceCrackedSec = Math.max(c.carapaceCrackedSec ?? 0, 5);
          if (c.hp <= 0) applyCreatureKill(state, j);
        }
      }
    }
    if (fp.life <= 0) state.world.firePools.splice(i, 1);
  }
}
