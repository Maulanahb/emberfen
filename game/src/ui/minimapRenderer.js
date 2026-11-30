import { WORLD } from '../config/constants.js';
import { drawWoodcutPanel, INK } from '../render/paletteAndTextures.js';

export function renderMinimap(ctx, state, viewW) {
  // Keep top-right clean when Field Chronicle or Craft drawer occupies right side
  if (state.ui.chronicleOpen || state.ui.craftOpen) return;

  const size = 128;
  const x = viewW - size - 16;
  const y = 14;
  drawWoodcutPanel(ctx, x, y, size, size + 20, 9, 'rgba(30, 24, 18, 0.92)');

  const mapX = x + 8;
  const mapY = y + 8;
  const mapW = size - 16;
  const mapH = size - 16;
  const sx = (wx) => mapX + (wx / WORLD.width) * mapW;
  const sy = (wy) => mapY + (wy / WORLD.height) * mapH;

  ctx.save();
  ctx.beginPath(); ctx.roundRect(mapX, mapY, mapW, mapH, 5); ctx.clip();

  ctx.fillStyle = '#3d513a';
  ctx.fillRect(mapX, mapY, mapW, mapH);
  ctx.fillStyle = '#69655b';
  ctx.fillRect(mapX + mapW * 0.54, mapY, mapW * 0.46, mapH * 0.62);
  ctx.fillStyle = '#2d413d';
  ctx.fillRect(mapX, mapY + mapH * 0.60, mapW, mapH * 0.40);

  ctx.fillStyle = '#6c7a50';
  ctx.beginPath(); ctx.arc(sx(WORLD.campX), sy(WORLD.campY), 15, 0, Math.PI * 2); ctx.fill();

  for (const st of state.world.structures) {
    if (st.hp <= 0) continue;
    if (st.type === 'hearth') {
      ctx.fillStyle = st.fuel > 0 ? '#ff9d3b' : '#7a7066';
      ctx.beginPath(); ctx.arc(sx(st.x), sy(st.y), 4.2, 0, Math.PI * 2); ctx.fill();
    } else if (st.type === 'beacon') {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(sx(st.x), sy(st.y), 3.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  for (const c of state.creatures) {
    if (Math.hypot(c.x - state.player.x, c.y - state.player.y) > 760) continue;
    ctx.fillStyle = c.kind === 'mireStalker' ? '#7cf2ff' : '#ff5a4d';
    ctx.beginPath(); ctx.arc(sx(c.x), sy(c.y), 3.2, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = '#fff5d9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), 4.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  const campDist = Math.round(Math.hypot(state.player.x - WORLD.campX, state.player.y - WORLD.campY) / 14);
  ctx.fillStyle = '#f2e0bd';
  ctx.font = '700 10.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(campDist < 12 ? 'AT CAMP HEARTH' : `CAMP ${campDist}m`, x + size * 0.5, y + size + 13);
}
