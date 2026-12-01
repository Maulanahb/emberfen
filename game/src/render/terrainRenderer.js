import { WORLD } from '../config/constants.js';
import { getRiverHalfWidth, sampleRiverCenterY } from '../world/tideAndVents.js';
import { INK } from './paletteAndTextures.js';

function drawOrganicClearingPath(ctx, cx, cy, baseR) {
  ctx.beginPath();
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 3) * 0.08 + Math.cos(a * 5 + 1.1) * 0.05;
    const px = cx + Math.cos(a) * baseR * 1.18 * wobble;
    const py = cy + Math.sin(a) * baseR * 0.96 * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function renderShatterCreekAndBridge(ctx, state, view) {
  if (view.right < 1340) return;
  const xStart = Math.max(1380, Math.floor(view.left / 40) * 40 - 40);
  const xEnd = Math.min(WORLD.width + 40, Math.ceil(view.right / 40) * 40 + 40);
  const hw = getRiverHalfWidth(state.world.tideLevel);
  const shoalHw = getRiverHalfWidth(1) + 18;

  const traceBand = (halfW) => {
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 36) {
      const y = sampleRiverCenterY(x) - halfW;
      if (x === xStart) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = xEnd; x >= xStart; x -= 36) {
      ctx.lineTo(x, sampleRiverCenterY(x) + halfW);
    }
    ctx.closePath();
  };

  ctx.save();
  // Exposed tidal gravel & amber-sand shoals visible during Low Tide!
  traceBand(shoalHw);
  ctx.fillStyle = '#9c8a6b';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(66, 56, 42, 0.55)';
  ctx.stroke();

  // Shimmering glacier-blue flowing Shatter Creek water
  traceBand(hw);
  ctx.fillStyle = state.darkness > 0.45 ? '#1b475c' : '#2f7a96';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Animated foam current ribbons
  ctx.strokeStyle = state.darkness > 0.45 ? 'rgba(150, 232, 250, 0.36)' : 'rgba(220, 248, 255, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([22, 26]);
  ctx.lineDashOffset = -state.elapsed * 42;
  for (const offset of [-hw * 0.38, 0, hw * 0.38]) {
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 36) {
      const y = sampleRiverCenterY(x) + offset;
      if (x === xStart) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Planked Timber Footbridge crossing Shatter Creek
  const bx = WORLD.bridgeX;
  const by = sampleRiverCenterY(bx);
  if (bx > view.left - 120 && bx < view.right + 120 && by > view.top - 150 && by < view.bottom + 150) {
    ctx.save();
    ctx.translate(bx, by);
    // Bridge shadow on water
    ctx.fillStyle = 'rgba(10, 18, 24, 0.40)';
    ctx.fillRect(-34, -108, 76, 224);

    // Side rails
    ctx.fillStyle = '#5e3c22';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-38, -114, 10, 228); ctx.strokeRect(-38, -114, 10, 228);
    ctx.fillRect(28, -114, 10, 228); ctx.strokeRect(28, -114, 10, 228);

    // Individual weathered timber planks
    for (let py = -106; py <= 104; py += 16) {
      ctx.fillStyle = (py / 16) % 2 === 0 ? '#96683f' : '#855934';
      ctx.fillRect(-30, py, 60, 13);
      ctx.strokeRect(-30, py, 60, 13);
    }
    // 4 bridge corner bollards with brass caps
    for (const [px, py] of [[-33, -108], [33, -108], [-33, 108], [33, 108]]) {
      ctx.fillStyle = '#d9a84e';
      ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function renderTerrain(ctx, state, patterns, view) {
  const { left, top, right, bottom } = view;

  ctx.fillStyle = patterns.pines;
  ctx.fillRect(left, top, right - left, bottom - top);

  // Shatter Quarry (Warm basalt plateau with stepped contour cliffs)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(WORLD.campX + 740, WORLD.campY - 340, 790, 650, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = patterns.quarry;
  ctx.fill();
  ctx.lineWidth = 22;
  ctx.strokeStyle = 'rgba(66, 58, 48, 0.36)';
  ctx.stroke();

  ctx.strokeStyle = 'rgba(42, 36, 30, 0.42)';
  ctx.lineWidth = 3.2;
  for (const [qx, qy, qr] of [[WORLD.bridgeX + 120, 620, 140], [WORLD.bridgeX - 110, 920, 125], [WORLD.campX + 540, WORLD.campY - 120, 135]]) {
    ctx.beginPath(); ctx.arc(qx, qy, qr, 0.25, 2.35); ctx.stroke();
  }
  ctx.restore();

  // Sunken Fen (Southern misty peat basin)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(WORLD.campX + 60, WORLD.campY + 670, 1220, 530, 0, 0, Math.PI * 2);
  ctx.fillStyle = patterns.fen;
  ctx.fill();
  ctx.lineWidth = 24;
  ctx.strokeStyle = 'rgba(28, 46, 42, 0.42)';
  ctx.stroke();
  ctx.restore();

  // Cinder Clearing (Organic autumn-gold sanctuary plateau)
  ctx.save();
  drawOrganicClearingPath(ctx, WORLD.campX, WORLD.campY, WORLD.campRadius + 28);
  ctx.fillStyle = patterns.clearing;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(84, 90, 52, 0.34)';
  ctx.stroke();
  ctx.restore();

  // Worn earth trails radiating to Beacon, Bridge, Pines & Fen
  ctx.save();
  ctx.lineCap = 'round';
  for (const path of state.world.paths) {
    ctx.strokeStyle = 'rgba(130, 102, 66, 0.46)';
    ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(path.x1, path.y1); ctx.lineTo(path.x2, path.y2); ctx.stroke();
    ctx.strokeStyle = 'rgba(184, 150, 98, 0.34)';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(path.x1, path.y1); ctx.lineTo(path.x2, path.y2); ctx.stroke();
  }
  ctx.restore();

  // Dynamic Tidal Shatter Creek + Planked Timber Footbridge!
  renderShatterCreekAndBridge(ctx, state, view);

  // Geothermal Steam Vents (dormant fissures by day, shimmering turquoise-gold steam columns at Dusk/Night!)
  for (const v of state.world.vents ?? []) {
    if (v.x < left - 120 || v.x > right + 120 || v.y < top - 120 || v.y > bottom + 120) continue;
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.fillStyle = '#47433c';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = v.erupting ? '#6be0d8' : '#24292b';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (v.erupting) {
      const pulse = 0.65 + Math.sin(state.elapsed * 5 + v.id) * 0.25;
      const g = ctx.createRadialGradient(0, -10, 6, 0, -10, 64);
      g.addColorStop(0, `rgba(126, 240, 224, ${0.42 * pulse})`);
      g.addColorStop(0.6, `rgba(255, 206, 120, ${0.18 * pulse})`);
      g.addColorStop(1, 'rgba(126, 240, 224, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -10, 64, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const sy = -14 - ((state.elapsed * 34 + i * 22) % 58);
        ctx.fillStyle = 'rgba(216, 248, 245, 0.34)';
        ctx.beginPath(); ctx.arc(Math.sin(state.elapsed * 3 + i) * 7, sy, 9 + i * 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Ancient mossy rune standing stones ringing Cinder Clearing
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.34;
    const sx = WORLD.campX + Math.cos(a) * 265;
    const sy = WORLD.campY + Math.sin(a) * 215;
    if (sx < left - 30 || sx > right + 30 || sy < top - 30 || sy > bottom + 30) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = '#75776e'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 6); ctx.lineTo(-7, -15); ctx.lineTo(1, -20); ctx.lineTo(8, -11); ctx.lineTo(9, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 184, 92, 0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -2); ctx.moveTo(-3, -8); ctx.lineTo(3, -8); ctx.stroke();
    ctx.restore();
  }

  // Sunken Fen peat pools
  for (const pool of state.world.pools) {
    if (pool.x + pool.rx < left || pool.x - pool.rx > right || pool.y + pool.ry < top || pool.y - pool.ry > bottom) continue;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(pool.x, pool.y, pool.rx + 10, pool.ry + 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#253632'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(pool.x, pool.y, pool.rx, pool.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#18333b'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    const ripple = (state.elapsed * 0.65 + pool.phase) % 1;
    ctx.beginPath(); ctx.ellipse(pool.x - 18, pool.y - 6, pool.rx * (0.32 + ripple * 0.34), pool.ry * (0.32 + ripple * 0.34), 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(145, 218, 230, ${(1 - ripple) * 0.34})`; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  // Wind-swaying ferns, pebbles, fallen autumn amber leaves & wildflowers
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
      ctx.fillStyle = d.biome === 'quarry' ? '#968e7e' : '#5f6851';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.size * 0.65, d.size * 0.38, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (d.kind === 2 || d.kind === 3) {
      // Fallen golden/copper autumn birch leaves!
      ctx.fillStyle = d.kind === 2 ? '#de9a3c' : '#c96532';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 4.2, 2.4, d.swayOffset, 0, Math.PI * 2); ctx.fill();
    } else if (d.kind === 4 && d.biome !== 'quarry') {
      ctx.fillStyle = d.biome === 'fen' ? '#8be0d4' : '#f2cf66';
      ctx.beginPath(); ctx.arc(d.x + sway * 0.35, d.y - 4, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}
