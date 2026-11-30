import { WORLD } from '../config/constants.js';
import { CREATURE_SPECS } from '../config/creatures.js';
import { clamp } from '../core/seededRandom.js';
import { updateAshWolf } from './ashWolfBrain.js';
import { updateBriarBoar } from './briarBoarBrain.js';
import { updateMireStalker } from './mireStalkerBrain.js';
import { updateCinderMoth } from './cinderMothBrain.js';

export function spawnCreature(state, kind, x, y) {
  const spec = CREATURE_SPECS[kind];
  if (!spec) return null;
  const c = {
    id: state.world.nextId++,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
    radius: spec.radius,
    facing: state.rng.range(0, Math.PI * 2),
    wanderAngle: state.rng.range(0, Math.PI * 2),
    flankDir: state.rng.next() < 0.5 ? -1 : 1,
    state: 'PROWL',
    stateTimer: 0,
    telegraphAngle: 0,
    attackCooldown: state.rng.range(0.3, 1.1),
    snareTimer: 0,
    recoilTimer: 0,
    hurtFlash: 0,
    animPhase: state.rng.range(0, 6.28),
  };
  state.creatures.push(c);
  return c;
}

export function seedInitialWildlife(state) {
  state.creatures = [];
  // Quarry Briar Boars (daytime hazard near rich Flint/Salt)
  spawnCreature(state, 'briarBoar', WORLD.campX + 510, WORLD.campY - 260);
  spawnCreature(state, 'briarBoar', WORLD.campX + 680, WORLD.campY - 70);
  // Pine Ash-Wolves patrolling northwest forest
  spawnCreature(state, 'ashWolf', WORLD.campX - 520, WORLD.campY - 240);
  spawnCreature(state, 'ashWolf', WORLD.campX - 640, WORLD.campY + 120);
}

export function updateCreatureManager(state, dt, events) {
  // Spawn ecological waves based on Day/Night phase and current day
  const targetCap = state.phase === 'NIGHT' ? 5 + state.day : state.phase === 'DUSK' ? 4 + Math.floor(state.day * 0.7) : 3;
  if (state.creatures.length < targetCap && state.rng.next() < dt * 0.35) {
    const angle = state.rng.range(0, Math.PI * 2);
    const dist = state.rng.range(430, 620);
    const sx = clamp(state.player.x + Math.cos(angle) * dist, 110, WORLD.width - 110);
    const sy = clamp(state.player.y + Math.sin(angle) * dist, 110, WORLD.height - 110);

    let kind = 'ashWolf';
    if (state.phase === 'NIGHT') {
      const r = state.rng.next();
      if (r < 0.42) kind = 'mireStalker';
      else if (r < 0.76) kind = 'ashWolf';
      else if (state.day >= 2 && r < 0.90) kind = 'cinderMoth';
      else kind = 'briarBoar';
    } else if (state.phase === 'DUSK') {
      const r = state.rng.next();
      kind = r < 0.55 ? 'ashWolf' : r < 0.82 ? 'mireStalker' : 'briarBoar';
    } else {
      kind = state.rng.next() < 0.65 ? 'briarBoar' : 'ashWolf';
    }
    spawnCreature(state, kind, sx, sy);
  }

  for (let i = state.creatures.length - 1; i >= 0; i--) {
    const c = state.creatures[i];
    c.hurtFlash = Math.max(0, c.hurtFlash - dt);
    c.animPhase += dt * (4.5 + Math.hypot(c.vx, c.vy) * 0.025);

    if (c.kind === 'ashWolf') updateAshWolf(state, c, dt, events);
    else if (c.kind === 'briarBoar') updateBriarBoar(state, c, dt, events);
    else if (c.kind === 'mireStalker') updateMireStalker(state, c, dt, events);
    else if (c.kind === 'cinderMoth') updateCinderMoth(state, c, dt, events);

    c.x = clamp(c.x + c.vx * dt, 64, WORLD.width - 64);
    c.y = clamp(c.y + c.vy * dt, 64, WORLD.height - 64);
    if (c.hp <= 0) state.creatures.splice(i, 1);
  }
}
