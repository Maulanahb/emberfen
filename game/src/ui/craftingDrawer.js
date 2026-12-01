import { ITEMS } from '../config/constants.js';
import { RECIPES } from '../config/recipes.js';
import { canCraftRecipe } from '../survival/craftingSystem.js';
import { getItemCount } from '../survival/inventorySystem.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

export function renderCraftingDrawer(ctx, state, viewW, viewH) {
  if (!state.ui.craftOpen) return;

  const splitMode = state.ui.chronicleOpen;
  const w = splitMode ? 424 : 504;
  const h = Math.min(542, viewH - 174);
  const x = splitMode ? viewW - w - 370 : viewW - w - 16;
  const y = 84;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(24, 18, 13, 0.93)', '#d4a34f');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7da92';
  ctx.font = '800 14.5px Georgia, serif';
  ctx.fillText(`THREAT-COUNTER CRAFTING (${RECIPES.length})`, x + 14, y + 23);

  ctx.fillStyle = '#c4ae88';
  ctx.font = '600 10.2px Segoe UI, sans-serif';
  ctx.fillText('Gather -> Craft -> Counter Flood, Frost Whiteout & Apex Threats · Click to craft/build', x + 14, y + 38);

  const startY = y + 45;
  const rowH = Math.floor((h - 50) / RECIPES.length);

  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i];
    const ry = startY + i * rowH;
    const status = canCraftRecipe(state, r.id);
    const hovered = state.ui.hoverRecipeId === r.id;

    ctx.fillStyle = status.ok
      ? (hovered ? 'rgba(196, 146, 62, 0.34)' : 'rgba(54, 42, 28, 0.84)')
      : 'rgba(20, 16, 13, 0.72)';
    ctx.strokeStyle = status.ok ? '#cfa052' : '#4a3b2c';
    ctx.lineWidth = status.ok ? 1.4 : 1;
    ctx.beginPath(); ctx.roundRect(x + 12, ry, w - 24, rowH - 2.5, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = status.ok ? '#fff4d9' : '#968771';
    ctx.font = '800 11.2px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.name, x + 19, ry + 11.5);

    ctx.fillStyle = '#97dcd0';
    ctx.font = '700 9.6px Segoe UI, sans-serif';
    ctx.fillText(`Answers: ${r.counters}`, x + 19, ry + 23);

    let rx = x + w - 18;
    ctx.textAlign = 'right';
    ctx.font = '700 10.2px Consolas, monospace';
    const entries = Object.entries(r.inputs).reverse();
    for (const [itemId, need] of entries) {
      const have = getItemCount(state, itemId);
      const label = ITEMS[itemId]?.short ?? itemId;
      const chunk = `${label} ${have}/${need}`;
      ctx.fillStyle = have >= need ? '#a0e8a4' : '#e88b7d';
      ctx.fillText(chunk, rx, ry + 11.5);
      rx -= ctx.measureText(chunk).width + 8;
    }

    ctx.fillStyle = status.ok ? '#f7d27c' : '#857766';
    ctx.font = '700 9.6px Segoe UI, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(status.ok ? (r.buildType ? 'BUILD ▸' : 'CRAFT ▸') : status.reason, x + w - 18, ry + 23);

    state.ui.clickableRects.push({ x: x + 12, y: ry, w: w - 24, h: rowH - 2.5, action: 'craft', recipeId: r.id });
  }
}
