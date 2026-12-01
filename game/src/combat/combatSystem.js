import { ITEMS, PLAYER_CFG } from '../config/constants.js';
import { CREATURE_SPECS } from '../config/creatures.js';
import { getDifficultySpec } from '../config/cycleForecast.js';
import { spawnGroundDrop } from '../world/resourceNodes.js';
import { fireRecurveArrow, throwEmberFlask } from './projectileSystem.js';
import { spawnParticles, spawnPopup, spawnSlashArc, triggerHitstop } from './hitFeedback.js';

export function performPlayerAttack(state, events, aimX, aimY) {
  const p = state.player;
  if (p.attackCooldown > 0) return false;

  const activeSlot = state.inventory.hotbar[p.activeSlot];
  const equipped = activeSlot ? ITEMS[activeSlot.item] : null;
  if (equipped?.ranged) return fireRecurveArrow(state, events, aimX, aimY);
  if (equipped?.throwable) return throwEmberFlask(state, aimX ?? (p.x + Math.cos(p.facing) * 180), aimY ?? (p.y + Math.sin(p.facing) * 180), events);

  const weapon = equipped?.tool ? equipped : ITEMS.hatchet;
  const reach = weapon.reach ?? PLAYER_CFG.attackReach;
  const baseDmg = weapon.damage ?? 15;
  const critBonus = p.critBoostSec > 0 ? 12 : 0;

  p.attackTimer = 0.24;
  p.attackCooldown = weapon.id === 'spear' ? 0.36 : 0.30;
  p.attackKind = weapon.id;

  const arcColor = weapon.id === 'torch' ? '#ff9d3b' : weapon.id === 'lantern' ? '#7be3f5' : '#f7ead0';
  spawnSlashArc(state, p.x, p.y - 6, p.facing, reach, arcColor);
  events.emit('swing', { weapon: weapon.id });

  let hitAny = false;
  for (let i = state.creatures.length - 1; i >= 0; i--) {
    const c = state.creatures[i];
    const dx = c.x - p.x;
    const dy = c.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > reach + c.radius) continue;
    const ang = Math.atan2(dy, dx);
    const diff = Math.abs(Math.atan2(Math.sin(ang - p.facing), Math.cos(ang - p.facing)));
    if (diff > 1.05 && dist > 38) continue;

    const vulnMult = (c.snareTimer > 0 || c.carapaceCrackedSec > 0) ? 1.45 : (c.kind === 'frostLeviathan' ? 0.65 : 1.0);
    const dmg = Math.round((baseDmg + critBonus) * vulnMult);
    c.hp -= dmg;
    c.hurtFlash = 0.22;
    const kb = c.kind === 'frostLeviathan' ? 40 : (weapon.knockback ?? 165);
    c.vx += Math.cos(ang) * kb;
    c.vy += Math.sin(ang) * kb;
    if (weapon.repelsWolf && c.kind === 'ashWolf') c.recoilTimer = 1.6;
    if ((weapon.wardsStalker || weapon.repelsWolf) && c.kind === 'mireStalker') c.recoilTimer = 2.1;

    hitAny = true;
    const isCrit = dmg >= 26 || c.snareTimer > 0 || c.carapaceCrackedSec > 0;
    spawnPopup(state, c.x, c.y - 26, isCrit ? `CRIT ${dmg}!` : `-${dmg}`, isCrit ? '#ffd75e' : '#ff9170', isCrit ? 1.15 : 1);
    spawnParticles(state, c.x, c.y - 8, c.kind === 'mireStalker' || c.kind === 'frostLeviathan' ? '#7be3f5' : '#e05347', 10, 175);
    triggerHitstop(state, 0.045, isCrit ? 7 : 4.5);
    events.emit('hitEnemy', { kind: c.kind, dmg, isCrit });

    if (c.hp <= 0) {
      const spec = CREATURE_SPECS[c.kind];
      for (const drop of spec.drops) spawnGroundDrop(state, drop.item, drop.count, c.x, c.y);
      state.telemetry.stats.threatsDefeated += 1;
      if (c.kind === 'frostLeviathan') state.telemetry.stats.bossesSlain = (state.telemetry.stats.bossesSlain ?? 0) + 1;
      spawnParticles(state, c.x, c.y - 10, '#f5d284', 16, 195);
      state.creatures.splice(i, 1);
    }
  }
  return hitAny;
}

export function damagePlayer(state, amount, sourceName, causesBleed, events) {
  const p = state.player;
  if (p.dodgeTimer > 0 || p.hurtFlash > 0.15 || state.mode !== 'playing') return false;
  const diff = getDifficultySpec(state.difficulty);
  const armorScale = p.hasFurMantle ? 0.85 : 1.0;
  const finalDmg = Math.max(1, Math.round(amount * diff.enemyDmgMult * armorScale));
  p.health = Math.max(0, p.health - finalDmg);
  p.hurtFlash = 0.42;
  if (causesBleed && state.rng.next() < 0.45) p.bleedSec = Math.max(p.bleedSec, 7);
  triggerHitstop(state, 0.04, 8);
  spawnParticles(state, p.x, p.y - 8, '#cf453b', 10, 140);
  spawnPopup(state, p.x, p.y - 34, `-${finalDmg} HP`, '#ff6b61', 1.1);
  events.emit('playerHurt', { amount: finalDmg, sourceName });
  if (p.health <= 0) {
    state.mode = 'gameover';
    state.telemetry.causeOfDeath = `Slain by ${sourceName}`;
    events.emit('gameOver', { cause: state.telemetry.causeOfDeath });
  }
  return true;
}

export function checkSnareTrapHit(state, creature, events) {
  if (creature.kind === 'cinderMoth' || creature.snareTimer > 0) return false;
  for (const s of state.world.structures) {
    if (s.type !== 'snare' || !s.armed || s.hp <= 0) continue;
    if (Math.hypot(creature.x - s.x, creature.y - s.y) < s.radius + creature.radius) {
      s.armed = false;
      s.hp = 0;
      creature.snareTimer = creature.kind === 'frostLeviathan' ? 3.5 : 6.2;
      creature.hp -= 24;
      creature.state = 'STUNNED';
      creature.stateTimer = creature.snareTimer;
      creature.vx = 0;
      creature.vy = 0;
      state.telemetry.stats.snaresTriggered += 1;
      triggerHitstop(state, 0.055, 8);
      spawnParticles(state, s.x, s.y, '#d6e3f0', 14, 180);
      spawnPopup(state, creature.x, creature.y - 38, 'SNARED! -24', '#ffe066', 1.2);
      events.emit('snareTrigger', { kind: creature.kind, x: s.x, y: s.y });
      return true;
    }
  }
  return false;
}
