import { VITALS_CFG } from '../config/constants.js';
import { getItemCount, removeItem } from './inventorySystem.js';
import { spawnParticles, spawnPopup, triggerHitstop } from '../combat/hitFeedback.js';

const RELAY_MAX_DIST = 340;

/**
 * Computes the connected Ember Relay Graph starting from every lit Stone Hearth.
 * Pitch Braziers & Signal Beacon within 340px chain golden light tethers, extending
 * the safe corridor at +20% Hearth fuel draw per active relay.
 */
export function computeLightNetwork(state) {
  const hearths = state.world.structures.filter((s) => s.type === 'hearth' && s.hp > 0 && s.fuel > 0);
  const relays = state.world.structures.filter((s) => (s.type === 'brazier' || s.type === 'beacon') && s.hp > 0);

  for (const r of relays) {
    r.relayLit = false;
    r.frozenSec = Math.max(0, r.frozenSec ?? 0);
  }

  const links = [];
  if (hearths.length === 0 || !state.world.relaysEnabled) {
    state.world.lightLinks = links;
    state.world.activeRelayCount = 0;
    state.world.gridDrawMult = 1.0;
    return links;
  }

  const powered = [...hearths];
  const visited = new Set(hearths.map((h) => h.id));
  let activeCount = 0;

  // Breadth-first tether propagation from Hearths -> Braziers -> Watchtower Beacon
  for (let i = 0; i < powered.length; i++) {
    const src = powered[i];
    for (const r of relays) {
      if (visited.has(r.id) || r.frozenSec > 0) continue;
      if (r.type === 'beacon' && r.stage <= 0) continue;
      const dist = Math.hypot(r.x - src.x, r.y - src.y);
      if (dist <= RELAY_MAX_DIST) {
        visited.add(r.id);
        r.relayLit = true;
        powered.push(r);
        links.push({ x1: src.x, y1: src.y, x2: r.x, y2: r.y, toBeacon: r.type === 'beacon' });
        if (r.type === 'brazier') activeCount += 1;
      }
    }
  }

  state.world.lightLinks = links;
  state.world.activeRelayCount = activeCount;
  state.world.gridDrawMult = 1 + activeCount * VITALS_CFG.relayFuelOverhead;
  return links;
}

export function updateLightNetwork(state, dt) {
  for (const s of state.world.structures) {
    if (s.frozenSec > 0) s.frozenSec = Math.max(0, s.frozenSec - dt);
  }
  state.world.overchargeSec = Math.max(0, (state.world.overchargeSec ?? 0) - dt);
  computeLightNetwork(state);
}

/** [T] Toggle outer Light-Line relays on/off to trade safe territory for central Hearth fuel. */
export function toggleLightRelays(state, events) {
  state.world.relaysEnabled = !state.world.relaysEnabled;
  computeLightNetwork(state);
  const msg = state.world.relaysEnabled
    ? `RELAYS LIT (${state.world.gridDrawMult.toFixed(1)}x FUEL)`
    : 'RELAYS SEVERED · SAVING FUEL';
  spawnPopup(state, state.player.x, state.player.y - 38, msg, state.world.relaysEnabled ? '#ffd975' : '#9ed4e6');
  events?.emit('relayToggle', { enabled: state.world.relaysEnabled });
  return state.world.relaysEnabled;
}

/** Spend 2 Pine Wood to send a golden Overcharge shock-pulse across all connected Light-Line relays! */
export function overchargeLightNetwork(state, events) {
  if (!state.world.relaysEnabled || state.world.lightLinks.length === 0) return false;
  if (getItemCount(state, 'wood') < 2) return false;
  removeItem(state, 'wood', 2);
  state.world.overchargeSec = 6.0;
  triggerHitstop(state, 0.045, 7);

  for (const s of state.world.structures) {
    if ((s.type === 'hearth' || s.type === 'brazier') && s.hp > 0) {
      s.frozenSec = 0;
      spawnParticles(state, s.x, s.y - 12, '#ffe078', 18, 190);
      for (const c of state.creatures) {
        if (Math.hypot(c.x - s.x, c.y - s.y) < 245) {
          c.recoilTimer = Math.max(c.recoilTimer, 2.5);
          c.hp -= 18;
          if (c.kind === 'frostLeviathan') c.carapaceCrackedSec = 8.0;
        }
      }
    }
  }
  spawnPopup(state, state.player.x, state.player.y - 46, 'LIGHT-LINE OVERCHARGED!', '#ffe57a', 1.18);
  events?.emit('relayOvercharge', {});
  return true;
}
