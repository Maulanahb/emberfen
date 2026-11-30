import { getRecipeById } from '../config/recipes.js';
import { logChronicleEvent } from '../core/gameState.js';
import { addItem, consumeIngredients, hasIngredients } from './inventorySystem.js';
import { spawnParticles, spawnPopup } from '../combat/hitFeedback.js';

export function canCraftRecipe(state, recipeId) {
  const recipe = getRecipeById(recipeId);
  if (!recipe) return { ok: false, reason: 'Unknown recipe' };
  if (recipe.needsHearth && !state.player.nearHearth) {
    return { ok: false, reason: 'Stand near lit Hearth' };
  }
  if (recipe.buildType === 'beaconUpgrade' && state.world.beaconStage >= 3) {
    return { ok: false, reason: 'Beacon already lit' };
  }
  if (!hasIngredients(state, recipe.inputs)) {
    return { ok: false, reason: 'Need materials' };
  }
  return { ok: true, reason: '' };
}

export function craftOrBeginBuild(state, recipeId, events) {
  const recipe = getRecipeById(recipeId);
  const check = canCraftRecipe(state, recipeId);
  if (!check.ok || !recipe) {
    state.ui.toastText = check.reason;
    state.ui.toastTimer = 2.0;
    return false;
  }

  // Structures enter placement mode (except direct Beacon upgrade)
  if (recipe.buildType && recipe.buildType !== 'beaconUpgrade') {
    state.player.buildRecipeId = recipe.id;
    state.ui.craftOpen = false;
    state.ui.toastText = `Place ${recipe.name}: Left-Click · Right-Click Cancel`;
    state.ui.toastTimer = 3.2;
    return true;
  }

  consumeIngredients(state, recipe.inputs);

  if (recipe.buildType === 'beaconUpgrade') {
    const beacon = state.world.structures.find((s) => s.type === 'beacon');
    if (beacon) {
      beacon.stage = Math.min(3, beacon.stage + 1);
      state.world.beaconStage = beacon.stage;
      state.telemetry.stats.built += 1;
      spawnParticles(state, beacon.x, beacon.y - 20, '#ffd76b', 28, 220);
      spawnPopup(state, beacon.x, beacon.y - 46, `BEACON WARD ${beacon.stage}/3!`, '#ffe27a');
      logChronicleEvent(state, '🔥', `Beacon Ward ${beacon.stage}/3 Forged`);
      events.emit('beaconLit', { stage: beacon.stage });
      if (beacon.stage >= 3) {
        state.mode = 'victory';
        events.emit('victory', { reason: 'Watchtower Signal Beacon Ignited!' });
      }
    }
    return true;
  }

  if (recipe.output) {
    addItem(state, recipe.output.item, recipe.output.count);
    state.telemetry.stats.crafted += 1;
    // Auto-equip newly crafted weapons or lights
    if (['torch', 'spear', 'lantern'].includes(recipe.output.item)) {
      const idx = state.inventory.hotbar.findIndex((s) => s && s.item === recipe.output.item);
      if (idx >= 0) state.player.activeSlot = idx;
    }
    spawnParticles(state, state.player.x, state.player.y - 12, '#f4c76c', 12, 130);
    spawnPopup(state, state.player.x, state.player.y - 36, `CRAFTED ${recipe.name.toUpperCase()}`, '#f7dfa0');
    logChronicleEvent(state, '⚒', `Crafted ${recipe.name}`);
    events.emit('craft', { recipeId: recipe.id });
  }
  return true;
}
