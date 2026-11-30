import { ITEMS } from '../config/constants.js';
import { RECIPES } from '../config/recipes.js';
import { canCraftRecipe } from '../survival/craftingSystem.js';
import { getItemCount } from '../survival/inventorySystem.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

export function renderCraftingDrawer(ctx, state, viewW, viewH) {
  if (!state.ui.craftOpen) return;

  const splitMode = state.ui.chronicleOpen;
  const w = splitMode ? 430 : 490;
  const h = Math.min(520, viewH - 196);
  const x = splitMode ? viewW - w - 356 : viewW - w - 18;
  const y = 92;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(26, 19, 14, 0.95)', '#cfa052');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5d68e';
  ctx.font = '800 15.5px Georgia, serif';
  ctx.fillText('CAMP CRAFTING & THREAT COUNTERS', x + 16, y + 27);

  ctx.fillStyle = '#c4ae88';
  ctx.font = '600 11px Segoe UI, sans-serif';
  ctx.fillText('Gather -> Craft -> Answer each danger · Click recipe to craft/build', x + 16, y + 44);

  const rowH = 41;
  const startY = y + 54;
  const visible = RECIPES.slice(0, Math.floor((h - 62) / rowH));

  for (let i = 0; i < visible.length; i++) {
    const r = visible[i];
    const ry = startY + i * rowH;
    const status = canCraftRecipe(state, r.id);
    const hovered = state.ui.hoverRecipeId === r.id;

    ctx.fillStyle = status.ok
      ? (hovered ? 'rgba(196, 146, 62, 0.34)' : 'rgba(54, 42, 28, 0.84)')
      : 'rgba(22, 17, 14, 0.72)';
    ctx.strokeStyle = status.ok ? '#cfa052' : '#4a3b2c';
    ctx.lineWidth = status.ok ? 1.6 : 1;
    ctx.beginPath(); ctx.roundRect(x + 12, ry, w - 24, rowH - 5, 6); ctx.fill(); ctx.stroke();

    ctx.fillStyle = status.ok ? '#fff4d9' : '#968771';
    ctx.font = '800 12.5px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.name, x + 20, ry + 15);

    ctx.fillStyle = '#97dcd0';
    ctx.font = '700 10.5px Segoe UI, sans-serif';
    ctx.fillText(`Answers: ${r.counters}`, x + 20, ry + 30);

    let rx = x + w - 20;
    ctx.textAlign = 'right';
    ctx.font = '700 11px Consolas, monospace';
    const entries = Object.entries(r.inputs).reverse();
    for (const [itemId, need] of entries) {
      const have = getItemCount(state, itemId);
      const label = ITEMS[itemId]?.short ?? itemId;
      const chunk = `${label} ${have}/${need}`;
      ctx.fillStyle = have >= need ? '#a0e8a4' : '#e88b7d';
      ctx.fillText(chunk, rx, ry + 15);
      rx -= ctx.measureText(chunk).width + 10;
    }

    ctx.fillStyle = status.ok ? '#f7d27c' : '#857766';
    ctx.font = '700 10.5px Segoe UI, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(status.ok ? (r.buildType ? 'BUILD ▸' : 'CRAFT ▸') : status.reason, x + w - 20, ry + 30);

    state.ui.clickableRects.push({
      x: x + 12,
      y: ry,
      w: w - 24,
      h: rowH - 5,
      action: 'craft',
      recipeId: r.id,
    });
  }
}
