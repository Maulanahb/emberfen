import { ITEMS } from '../config/constants.js';
import { RECIPES } from '../config/recipes.js';
import { canCraftRecipe } from '../survival/craftingSystem.js';
import { getItemCount } from '../survival/inventorySystem.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';
import { drawItemIcon } from './hudRenderer.js';

const RECIPE_ICON = {
  hearth: 'torch', brazier: 'torch', tidalWeir: 'tidalWeir', shelter: 'wood',
  palisade: 'wood', snare: 'bogIron', dryingRack: 'jerky', torch: 'torch',
  spear: 'spear', recurveBow: 'recurveBow', lantern: 'lantern', furMantle: 'furMantle',
  emberFlask: 'emberFlask', jerky: 'jerky', poultice: 'poultice', beaconWard: 'salt',
};

export function renderCraftingDrawer(ctx, state, viewW, viewH) {
  if (!state.ui.craftOpen) return;

  const w = 556;
  const h = Math.min(540, viewH - 174);
  const x = viewW - w - 16;
  const y = 84;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(24, 18, 13, 0.94)', '#d4a34f');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7da92';
  ctx.font = '800 15px Georgia, serif';
  ctx.fillText(`THREAT-COUNTER CRAFTING (${RECIPES.length})`, x + 16, y + 24);

  ctx.fillStyle = '#c4ae88';
  ctx.font = '600 10.5px Segoe UI, sans-serif';
  ctx.fillText('Gather -> Craft -> Counter Flood, Frost Whiteout & Apex Threats · Click to craft/build', x + 16, y + 40);

  const cols = 2;
  const rows = Math.ceil(RECIPES.length / cols);
  const gapX = 8;
  const gapY = 6;
  const cardW = Math.floor((w - 28 - gapX) / cols);
  const cardH = Math.floor((h - 56 - gapY * (rows - 1)) / rows);

  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = x + 14 + col * (cardW + gapX);
    const cy = y + 48 + row * (cardH + gapY);
    const status = canCraftRecipe(state, r.id);
    const hovered = state.ui.hoverRecipeId === r.id;

    ctx.fillStyle = status.ok
      ? (hovered ? 'rgba(196, 146, 62, 0.34)' : 'rgba(54, 42, 28, 0.86)')
      : 'rgba(20, 16, 13, 0.74)';
    ctx.strokeStyle = status.ok ? '#cfa052' : '#4a3b2c';
    ctx.lineWidth = status.ok ? 1.5 : 1;
    ctx.beginPath(); ctx.roundRect(cx, cy, cardW, cardH, 6); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.translate(cx + 21, cy + cardH * 0.5);
    ctx.scale(0.86, 0.86);
    drawItemIcon(ctx, RECIPE_ICON[r.id] ?? 'wood', 0, 0);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = status.ok ? '#fff4d9' : '#968771';
    ctx.font = '800 11.4px Segoe UI, sans-serif';
    ctx.fillText(r.name, cx + 40, cy + 16);

    ctx.fillStyle = '#97dcd0';
    ctx.font = '700 9.4px Segoe UI, sans-serif';
    ctx.fillText(r.counters, cx + 40, cy + 30);

    const costText = Object.entries(r.inputs)
      .map(([id, n]) => `${ITEMS[id]?.short ?? id} ${getItemCount(state, id)}/${n}`)
      .join(' · ');
    ctx.fillStyle = status.ok ? '#a0e8a4' : '#e09684';
    ctx.font = '700 9.4px Consolas, monospace';
    ctx.fillText(costText, cx + 40, cy + 44);

    ctx.textAlign = 'right';
    ctx.fillStyle = status.ok ? '#f7d27c' : '#857766';
    ctx.font = '800 9.6px Segoe UI, sans-serif';
    ctx.fillText(status.ok ? (r.buildType ? 'BUILD ▸' : 'CRAFT ▸') : 'NEED', cx + cardW - 8, cy + 16);

    state.ui.clickableRects.push({ x: cx, y: cy, w: cardW, h: cardH, action: 'craft', recipeId: r.id });
  }
}
