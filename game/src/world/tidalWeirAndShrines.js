import { WORLD } from '../config/constants.js';
import { addItem } from '../survival/inventorySystem.js';
import { emitNoiseRipple } from '../survival/scentAndNoise.js';
import { logChronicleEvent } from '../core/gameState.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';
import { sampleRiverCenterY } from './tideAndVents.js';

export function createWaystoneShrines() {
  return [
    { id: 1, name: 'Quarry Ward-Stone', x: WORLD.bridgeX - 180, y: sampleRiverCenterY(WORLD.bridgeX - 180) - 120, salvaged: false },
    { id: 2, name: 'West Taiga Cairn', x: WORLD.campX - 310, y: WORLD.campY - 195, salvaged: false },
    { id: 3, name: 'Fen Tide Monolith', x: WORLD.campX + 265, y: WORLD.campY + 340, salvaged: false },
  ];
}

export function refreshWeirsAtDawn(state, events) {
  let filled = 0;
  for (const s of state.world.structures) {
    if (s.type === 'tidalWeir' && s.hp > 0) {
      s.catchReady = true;
      filled += 1;
    }
  }
  if (filled > 0) {
    state.ui.toastText = `Dawn Ebb-Tide filled ${filled} Tidal Fish-Weir(s) — press [E] to collect!`;
    state.ui.toastTimer = 3.2;
    events?.emit('pickup', { item: 'rawMeat', count: filled * 2 });
  }
}

export function tryInteractWeirOrShrine(state, events) {
  const p = state.player;
  // 1. Collect ready Tidal Fish-Weir catch
  for (const s of state.world.structures) {
    if (s.type === 'tidalWeir' && s.hp > 0 && s.catchReady && Math.hypot(s.x - p.x, s.y - p.y) < 120) {
      s.catchReady = false;
      addItem(state, 'rawMeat', 2);
      addItem(state, 'wood', 2);
      state.telemetry.stats.weirCatches = (state.telemetry.stats.weirCatches ?? 0) + 1;
      state.telemetry.stats.gathered += 4;
      spawnParticles(state, s.x, s.y - 8, '#8be8f5', 14, 140);
      spawnPopup(state, s.x, s.y - 36, 'WEIR CATCH: +2 MEAT +2 WOOD', '#9bf0ff', 1.12);
      logChronicleEvent(state, '🐟', 'Harvested Tidal Fish-Weir (+2 Meat, +2 Wood)');
      events?.emit('pickup', { item: 'rawMeat', count: 2 });
      return true;
    }
  }
  // 2. Salvage sealed Ancient Waystone Shrine (high loot reward vs loud noise wave!)
  for (const sh of state.world.shrines ?? []) {
    if (sh.salvaged || Math.hypot(sh.x - p.x, sh.y - p.y) > 105) continue;
    sh.salvaged = true;
    addItem(state, 'salt', 2);
    addItem(state, 'bogIron', 2);
    addItem(state, 'sulfur', 1);
    state.telemetry.stats.shrinesSalvaged = (state.telemetry.stats.shrinesSalvaged ?? 0) + 1;
    state.telemetry.stats.gathered += 5;
    emitNoiseRipple(state, sh.x, sh.y, 210, 'rgba(130, 240, 255, 0.72)');
    spawnParticles(state, sh.x, sh.y - 16, '#8ff6ff', 18, 175);
    spawnPopup(state, sh.x, sh.y - 44, 'WAYSTONE SALVAGED! +2 SALT +1 SULFUR', '#9cf7ff', 1.14);
    logChronicleEvent(state, '🪨', `Salvaged ${sh.name} (Loud Seal Break!)`);
    events?.emit('pickup', { item: 'salt', count: 2 });
    return true;
  }
  return false;
}
