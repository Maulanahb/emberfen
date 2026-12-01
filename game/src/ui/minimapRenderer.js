import { WORLD } from '../config/constants.js';
import { sampleRiverCenterY } from '../world/tideAndVents.js';
import { drawWoodcutPanel, INK } from '../render/paletteAndTextures.js';

export function renderMinimap(ctx, state, viewW) {
  if (state.ui.chronicleOpen || state.ui.craftOpen || state.mode === 'victory') return;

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

  const snow = (state.world.snowCover ?? 0) > 0.45;
  ctx.fillStyle = snow ? '#8ca8bd' : '#3d543c'; ctx.fillRect(mapX, mapY, mapW, mapH);
  ctx.fillStyle = snow ? '#9db4c4' : '#736b5d'; ctx.fillRect(mapX + mapW * 0.54, mapY, mapW * 0.46, mapH * 0.62);
  ctx.fillStyle = snow ? '#6f8ea1' : '#2d4542'; ctx.fillRect(mapX, mapY + mapH * 0.60, mapW, mapH * 0.40);

  // Shatter Creek dynamic tidal river line
  ctx.strokeStyle = '#489bb0';
  ctx.lineWidth = 3 + state.world.tideLevel * 3.5;
  ctx.beginPath();
  for (let rx = 1400; rx <= WORLD.width; rx += 120) {
    const px = sx(rx); const py = sy(sampleRiverCenterY(rx));
    if (rx === 1400) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#8b7548';
  ctx.beginPath(); ctx.arc(sx(WORLD.campX), sy(WORLD.campY), 15, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = 'rgba(255, 206, 98, 0.72)'; ctx.lineWidth = 1.4;
  for (const lk of state.world.lightLinks ?? []) {
    ctx.beginPath(); ctx.moveTo(sx(lk.x1), sy(lk.y1)); ctx.lineTo(sx(lk.x2), sy(lk.y2)); ctx.stroke();
  }

  for (const sh of state.world.shrines ?? []) {
    if (sh.salvaged) continue;
    ctx.fillStyle = '#7cf6ff'; ctx.fillRect(sx(sh.x) - 2, sy(sh.y) - 2, 4, 4);
  }

  for (const st of state.world.structures) {
    if (st.hp <= 0) continue;
    if (st.type === 'hearth' || st.type === 'brazier') {
      ctx.fillStyle = (st.type === 'hearth' ? st.fuel > 0 : st.relayLit) ? '#ff9d3b' : '#7a7066';
      ctx.beginPath(); ctx.arc(sx(st.x), sy(st.y), st.type === 'hearth' ? 4.2 : 3.0, 0, Math.PI * 2); ctx.fill();
    } else if (st.type === 'beacon') {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(sx(st.x), sy(st.y), 3.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  for (const c of state.creatures) {
    if (c.kind !== 'frostLeviathan' && Math.hypot(c.x - state.player.x, c.y - state.player.y) > 760) continue;
    ctx.fillStyle = c.kind === 'frostLeviathan' ? '#8ef5ff' : c.kind === 'mireStalker' ? '#7cf2ff' : '#ff5a4d';
    ctx.beginPath(); ctx.arc(sx(c.x), sy(c.y), c.kind === 'frostLeviathan' ? 4.8 : 3.2, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = '#fff5d9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), 4.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  const campDist = Math.round(Math.hypot(state.player.x - WORLD.campX, state.player.y - WORLD.campY) / 14);
  ctx.fillStyle = '#f2e0bd'; ctx.font = '700 10.5px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText(campDist < 12 ? 'AT CAMP HEARTH' : `CAMP ${campDist}m`, x + size * 0.5, y + size + 13);
}
