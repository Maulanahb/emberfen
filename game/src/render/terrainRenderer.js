import { WORLD } from '../config/constants.js';
import { INK } from './paletteAndTextures.js';

function drawOrganicClearingPath(ctx, cx, cy, baseR) {
  ctx.beginPath();
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 3) * 0.08 + Math.cos(a * 5 + 1.1) * 0.05;
    const rx = baseR * 1.18 * wobble;
    const ry = baseR * 0.96 * wobble;
    const px = cx + Math.cos(a) * rx;
    const py = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function renderTerrain(ctx, state, patterns, view) {
  const { left, top, right, bottom } = view;

  // Base biome: Whispering Pines (NW)
  ctx.fillStyle = patterns.pines;
  ctx.fillRect(left, top, right - left, bottom - top);

  // Shatter Quarry (NE basalt plateau with chiseled rocky step-ledge)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(WORLD.campX + 740, WORLD.campY - 340, 760, 620, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = patterns.quarry;
  ctx.fill();
  ctx.lineWidth = 22;
  ctx.strokeStyle = 'rgba(56, 53, 46, 0.36)';
  ctx.stroke();

  // Quarry contour stone shelves for depth & environmental storytelling
  ctx.strokeStyle = 'rgba(38, 35, 30, 0.34)';
  ctx.lineWidth = 3;
  for (const [qx, qy, qr] of [[WORLD.campX + 490, WORLD.campY - 340, 145], [WORLD.campX + 680, WORLD.campY - 190, 165], [WORLD.campX + 560, WORLD.campY - 110, 120]]) {
    ctx.beginPath();
    ctx.arc(qx, qy, qr, 0.25, 2.35);
    ctx.stroke();
  }
  ctx.restore();

  // Sunken Fen (Southern misty peat basin)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(WORLD.campX + 60, WORLD.campY + 670, 1220, 530, 0, 0, Math.PI * 2);
  ctx.fillStyle = patterns.fen;
  ctx.fill();
  ctx.lineWidth = 24;
  ctx.strokeStyle = 'rgba(30, 46, 43, 0.42)';
  ctx.stroke();
  ctx.restore();

  // Cinder Clearing (Organic mossy plateau ringed by ancient standing rune-stones)
  ctx.save();
  drawOrganicClearingPath(ctx, WORLD.campX, WORLD.campY, WORLD.campRadius + 28);
  ctx.fillStyle = patterns.clearing;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(66, 78, 48, 0.32)';
  ctx.stroke();
  ctx.restore();

  // Worn earth footpaths radiating from camp into each biome
  ctx.save();
  ctx.lineCap = 'round';
  for (const path of state.world.paths) {
    ctx.strokeStyle = 'rgba(116, 94, 64, 0.44)';
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(path.x1, path.y1);
    ctx.lineTo(path.x2, path.y2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(168, 139, 95, 0.30)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(path.x1, path.y1);
    ctx.lineTo(path.x2, path.y2);
    ctx.stroke();
  }
  ctx.restore();

  // 8 Ancient mossy standing ring-stones marking Cinder Clearing sanctuary
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.34;
    const sx = WORLD.campX + Math.cos(a) * 265;
    const sy = WORLD.campY + Math.sin(a) * 215;
    if (sx < left - 30 || sx > right + 30 || sy < top - 30 || sy > bottom + 30) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = 'rgba(12, 14, 14, 0.34)';
    ctx.beginPath(); ctx.ellipse(4, 7, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#73766e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 6); ctx.lineTo(-7, -14); ctx.lineTo(1, -19); ctx.lineTo(8, -11); ctx.lineTo(9, 6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5e8050';
    ctx.beginPath(); ctx.ellipse(-2, -11, 5, 3, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Sunken Fen peat pools with ink banks, lily pads & ripples
  for (const pool of state.world.pools) {
    if (pool.x + pool.rx < left || pool.x - pool.rx > right || pool.y + pool.ry < top || pool.y - pool.ry > bottom) continue;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(pool.x, pool.y, pool.rx + 10, pool.ry + 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#253632';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(pool.x, pool.y, pool.rx, pool.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#18333b';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const ripple = (state.elapsed * 0.65 + pool.phase) % 1;
    ctx.beginPath();
    ctx.ellipse(pool.x - 18, pool.y - 6, pool.rx * (0.32 + ripple * 0.34), pool.ry * (0.32 + ripple * 0.34), 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(145, 218, 230, ${(1 - ripple) * 0.34})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // Wind-swaying fern tufts, pebbles & golden taiga wildflowers
  const sway = Math.sin(state.elapsed * 2.4) * 3.2;
  for (const d of state.world.decor) {
    if (d.x < left - 20 || d.x > right + 20 || d.y < top - 20 || d.y > bottom + 20) continue;
    if (d.kind === 0) {
      ctx.strokeStyle = d.biome === 'quarry' ? '#5c584f' : '#263822';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 4 + sway * 0.6, d.y - d.size);
      ctx.moveTo(d.x + 3, d.y); ctx.lineTo(d.x + 6 + sway, d.y - d.size * 0.85);
      ctx.stroke();
    } else if (d.kind === 1) {
      ctx.fillStyle = d.biome === 'quarry' ? '#8f897c' : '#58624d';
      ctx.strokeStyle = 'rgba(20, 17, 14, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.size * 0.65, d.size * 0.38, 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (d.kind === 2 && d.biome !== 'quarry') {
      ctx.fillStyle = d.biome === 'fen' ? '#8be0d4' : '#e8c460';
      ctx.beginPath();
      ctx.arc(d.x + sway * 0.35, d.y - 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
