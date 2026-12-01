import { DILEMMAS } from '../config/dilemmas.js';
import { WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';
import { logChronicleEvent } from '../core/gameState.js';
import { addItem, getItemCount, removeItem } from './inventorySystem.js';
import { computeLightNetwork } from './lightNetwork.js';
import { getNearestHearth } from '../world/lightingField.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';

export function triggerDilemmaById(state, dilemmaId, events) {
  const d = DILEMMAS.find((item) => item.id === dilemmaId);
  if (!d) return false;
  state.dilemma.active = d;
  if (!state.dilemma.seenIds.includes(d.id)) state.dilemma.seenIds.push(d.id);
  events?.emit('dilemmaOpen', { id: d.id });
  return true;
}

export function updateDilemmaEngine(state, dt, events) {
  if (state.mode !== 'playing' || state.dilemma.active) return;
  state.dilemma.cooldown = Math.max(0, state.dilemma.cooldown - dt);
  if (state.dilemma.cooldown > 0) return;

  const p = state.player;
  const distCamp = Math.hypot(p.x - WORLD.campX, p.y - WORLD.campY);
  let chosen = null;

  if (state.phase === 'DUSK' && state.world.activeRelayCount > 0 && getItemCount(state, 'wood') >= 3 && !state.dilemma.seenIds.includes('relayOverload')) {
    chosen = 'relayOverload';
  } else if ((state.weather.id === 'SLEET_SQUALL' || state.phase === 'DUSK') && getItemCount(state, 'wood') >= 3 && !state.dilemma.seenIds.includes('sleetSquall')) {
    chosen = 'sleetSquall';
  } else if (state.phase === 'DUSK' && distCamp > 360 && getItemCount(state, 'wood') >= 3 && !state.dilemma.seenIds.includes('duskOverload')) {
    chosen = 'duskOverload';
  } else if (getItemCount(state, 'rawMeat') >= 1 && p.nearHearth && !state.dilemma.seenIds.includes('kettleBrew')) {
    chosen = 'kettleBrew';
  } else if (state.phase === 'NIGHT' && getItemCount(state, 'salt') >= 1 && !state.dilemma.seenIds.includes('fogBreach')) {
    chosen = 'fogBreach';
  }

  if (chosen) triggerDilemmaById(state, chosen, events);
}

export function resolveDilemmaChoice(state, choiceKey, events) {
  const active = state.dilemma.active;
  if (!active) return false;
  const opt = choiceKey === '1' ? active.optionA : active.optionB;
  if (!opt) return false;

  for (const [itemId, need] of Object.entries(opt.cost ?? {})) {
    const have = getItemCount(state, itemId);
    if (have > 0) removeItem(state, itemId, Math.min(have, need));
  }

  const eff = opt.effect ?? {};
  const p = state.player;
  if (eff.warmth) p.warmth = clamp(p.warmth + eff.warmth, 0, 100);
  if (eff.hunger) p.hunger = clamp(p.hunger + eff.hunger, 0, 100);
  if (eff.health) p.health = clamp(p.health + eff.health, 1, 100);
  if (eff.stamina) p.stamina = clamp(p.stamina + eff.stamina, 0, 100);
  if (eff.speedBoostSec) p.speedBoostSec = Math.max(p.speedBoostSec, eff.speedBoostSec);
  if (eff.critBoostSec) p.critBoostSec = Math.max(p.critBoostSec, eff.critBoostSec);
  if (eff.wardPulseSec) {
    p.wardPulseSec = Math.max(p.wardPulseSec, eff.wardPulseSec);
    state.world.overchargeSec = Math.max(state.world.overchargeSec ?? 0, eff.wardPulseSec * 0.5);
  }
  if (eff.severRelays) {
    state.world.relaysEnabled = false;
    computeLightNetwork(state);
  }
  if (eff.hearthFuel) {
    const near = getNearestHearth(state, p.x, p.y);
    if (near) near.hearth.fuel = clamp(near.hearth.fuel + eff.hearthFuel, 0, 100);
  }
  if (eff.repairWalls) {
    for (const s of state.world.structures) {
      if (s.type === 'palisade' && s.hp > 0) s.hp = Math.min(s.maxHp, s.hp + eff.repairWalls);
    }
  }
  if (eff.addItems) {
    for (const [itemId, count] of Object.entries(eff.addItems)) addItem(state, itemId, count);
  }

  state.dilemma.history.push({ title: active.title, choice: opt.label, day: state.day });
  state.telemetry.stats.dilemmasResolved += 1;
  state.dilemma.active = null;
  state.dilemma.cooldown = 42;

  spawnParticles(state, p.x, p.y - 16, '#ffd27a', 14, 150);
  spawnPopup(state, p.x, p.y - 42, opt.label, '#ffe399');
  logChronicleEvent(state, '⚖', `${active.title}: ${opt.label}`);
  events.emit('dilemmaResolved', { id: active.id, choice: opt.label });
  return true;
}
