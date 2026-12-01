import { ITEMS } from '../config/constants.js';
import { RECIPES } from '../config/recipes.js';
import { canCraftRecipe } from '../survival/craftingSystem.js';
import { getItemCount } from '../survival/inventorySystem.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

export function renderCraftingDrawer(ctx, state, viewW, viewH) {
  if (!state.ui.craftOpen) return;

  const splitMode = state.ui.chronicleOpen;
  const w = splitMode ? 424 : 495;
  const h = Math.min(538, viewH - 178);
  const x = splitMode ? viewW - w - 370 : viewW - w - 18;
  const y = 86;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(26, 19, 14, 0.95)', '#cfa052');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5d68e';
  ctx.font = '800 15px Georgia, serif';
  ctx.fillText('CAMP CRAFTING & THREAT COUNTERS (15)', x + 14, y + 24);

  ctx.fillStyle = '#c4ae88';
  ctx.font = '600 10.5px Segoe UI, sans-serif';
  ctx.fillText('Gather -> Craft -> Counter Tidal, Cold & Apex Threats · Click to craft/build', x + 14, y + 40);

  const startY = y + 48;
  const rowH = Math.floor((h - 54) / RECIPES.length);
  const visible = RECIPES.slice(0, Math.floor((h - 54) / rowH));

  for (let i = 0; i < visible.length; i++) {
    const r = visible[i];
    const ry = startY + i * rowH;
    const status = canCraftRecipe(state, r.id);
    const hovered = state.ui.hoverRecipeId === r.id;

    ctx.fillStyle = status.ok
      ? (hovered ? 'rgba(196, 146, 62, 0.34)' : 'rgba(54, 42, 28, 0.84)')
      : 'rgba(22, 17, 14, 0.72)';
    ctx.strokeStyle = status.ok ? '#cfa052' : '#4a3b2c';
    ctx.lineWidth = status.ok ? 1.5 : 1;
    ctx.beginPath(); ctx.roundRect(x + 12, ry, w - 24, rowH - 3, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = status.ok ? '#fff4d9' : '#968771';
    ctx.font = '800 11.5px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.name, x + 19, ry + 12.5);

    ctx.fillStyle = '#97dcd0';
    ctx.font = '700 10px Segoe UI, sans-serif';
    ctx.fillText(`Answers: ${r.counters}`, x + 19, ry + 24.5);

    let rx = x + w - 18;
    ctx.textAlign = 'right';
    ctx.font = '700 10.5px Consolas, monospace';
    const entries = Object.entries(r.inputs).reverse();
    for (const [itemId, need] of entries) {
      const have = getItemCount(state, itemId);
      const label = ITEMS[itemId]?.short ?? itemId;
      const chunk = `${label} ${have}/${need}`;
      ctx.fillStyle = have >= need ? '#a0e8a4' : '#e88b7d';
      ctx.fillText(chunk, rx, ry + 12.5);
      rx -= ctx.measureText(chunk).width + 8;
    }

    ctx.fillStyle = status.ok ? '#f7d27c' : '#857766';
    ctx.font = '700 10px Segoe UI, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(status.ok ? (r.buildType ? 'BUILD ▸' : 'CRAFT ▸') : status.reason, x + w - 18, ry + 24.5);

    state.ui.clickableRects.push({
      x: x + 12,
      y: ry,
      w: w - 24,
      h: rowH - 3,
      action: 'craft',
      recipeId: r.id,
    });
  }
}
