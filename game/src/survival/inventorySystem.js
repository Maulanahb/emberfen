import { ITEMS } from '../config/constants.js';
import { spawnPopup } from '../combat/hitFeedback.js';

export function getItemCount(state, itemId) {
  let total = state.inventory.pouch[itemId] ?? 0;
  for (const slot of state.inventory.hotbar) {
    if (slot && slot.item === itemId) total += slot.count;
  }
  return total;
}

export function addItem(state, itemId, count = 1) {
  if (count <= 0 || !ITEMS[itemId]) return 0;
  let remaining = count;
  const maxStack = ITEMS[itemId].stack;

  // Stack into existing hotbar slot first
  for (const slot of state.inventory.hotbar) {
    if (slot && slot.item === itemId && slot.count < maxStack) {
      const space = Math.min(remaining, maxStack - slot.count);
      slot.count += space;
      remaining -= space;
      if (remaining <= 0) return count;
    }
  }
  // Place into empty hotbar slot
  for (let i = 0; i < state.inventory.hotbar.length; i++) {
    if (!state.inventory.hotbar[i]) {
      const add = Math.min(remaining, maxStack);
      state.inventory.hotbar[i] = { item: itemId, count: add };
      remaining -= add;
      if (remaining <= 0) return count;
    }
  }
  // Overflow into satchel pouch
  if (remaining > 0) {
    state.inventory.pouch[itemId] = (state.inventory.pouch[itemId] ?? 0) + remaining;
  }
  return count;
}

export function removeItem(state, itemId, count = 1) {
  if (getItemCount(state, itemId) < count) return false;
  let left = count;
  if (state.inventory.pouch[itemId]) {
    const take = Math.min(left, state.inventory.pouch[itemId]);
    state.inventory.pouch[itemId] -= take;
    if (state.inventory.pouch[itemId] <= 0) delete state.inventory.pouch[itemId];
    left -= take;
  }
  for (let i = state.inventory.hotbar.length - 1; i >= 0 && left > 0; i--) {
    const slot = state.inventory.hotbar[i];
    if (slot && slot.item === itemId) {
      const take = Math.min(left, slot.count);
      slot.count -= take;
      left -= take;
      if (slot.count <= 0) state.inventory.hotbar[i] = null;
    }
  }
  return true;
}

export function hasIngredients(state, inputs) {
  for (const [itemId, need] of Object.entries(inputs)) {
    if (getItemCount(state, itemId) < need) return false;
  }
  return true;
}

export function consumeIngredients(state, inputs) {
  if (!hasIngredients(state, inputs)) return false;
  for (const [itemId, need] of Object.entries(inputs)) {
    removeItem(state, itemId, need);
  }
  return true;
}

export function consumeActiveEdible(state, events) {
  const slot = state.inventory.hotbar[state.player.activeSlot];
  if (!slot) return false;
  const spec = ITEMS[slot.item];
  if (!spec?.edible) return false;
  removeItem(state, slot.item, 1);
  state.player.hunger = Math.min(100, state.player.hunger + (spec.edible.hunger ?? 0));
  state.player.health = Math.max(1, Math.min(100, state.player.health + (spec.edible.health ?? 0)));
  if (spec.edible.curesBleed) state.player.bleedSec = 0;
  const label = spec.edible.health > 15 ? `+${spec.edible.health} HP` : `+${spec.edible.hunger} HUNGER`;
  spawnPopup(state, state.player.x, state.player.y - 34, label, '#9cf09c');
  events.emit('eat', { item: slot.item });
  return true;
}

export function spoilRawMeatAtDawn(state) {
  const raw = getItemCount(state, 'rawMeat');
  if (raw <= 1) return 0;
  const lost = Math.ceil(raw * 0.5);
  removeItem(state, 'rawMeat', lost);
  spawnPopup(state, state.player.x, state.player.y - 44, `${lost} RAW MEAT SPOILED`, '#e68a63');
  return lost;
}
