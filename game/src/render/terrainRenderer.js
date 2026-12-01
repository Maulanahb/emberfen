import { WORLD } from '../config/constants.js';
import { getRiverHalfWidth, getThawDomes, sampleRiverCenterY } from '../world/tideAndVents.js';
import { INK } from './paletteAndTextures.js';

let snowCanvas = null;
let snowCtx = null;

function ensureSnowCanvas(w, h) {
  if (!snowCanvas || snowCanvas.width !== w || snowCanvas.height !== h) {
    snowCanvas = document.createElement('canvas');
    snowCanvas.width = w;
    snowCanvas.height = h;
    snowCtx = snowCanvas.getContext('2d');
  }
  return snowCtx;
}

function drawMossyFlagstoneCourtyard(ctx, cx, cy) {
  ctx.save();
  // Soft organic earthy apron (no harsh oval edge!)
  const grad = ctx.createRadialGradient(cx, cy, 45, cx, cy, WORLD.campRadius + 40);
  grad.addColorStop(0, 'rgba(138, 128, 76, 0.52)');
  grad.addColorStop(0.68, 'rgba(108, 114, 62, 0.28)');
  grad.addColorStop(1, 'rgba(74, 88, 52, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(cx, cy, WORLD.campRadius + 40, 0, Math.PI * 2); ctx.fill();

  // Hand-laid mossy Hearth flagstones ringing camp center
  const stones = [
    [-68, -28, 22, 13, 0.2], [-34, -48, 24, 14, -0.15], [14, -52, 26, 14, 0.1],
    [58, -32, 22, 13, 0.3], [74, 8, 20, 14, -0.2], [54, 44, 24, 13, 0.15],
    [10, 56, 26, 13, -0.05], [-38, 48, 23, 14, 0.2], [-74, 14, 21, 13, -0.25],
    [-22, 12, 20, 12, 0.12], [26, 16, 21, 11, -0.18], [4, -18, 19, 11, 0.08],
  ];
  for (const [sx, sy, rx, ry, rot] of stones) {
    ctx.save();
    ctx.translate(cx + sx, cy + sy);
    ctx.rotate(rot);
    ctx.fillStyle = '#7c786a'; ctx.strokeStyle = 'rgba(26, 21, 16, 0.62)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-rx, -ry, rx * 2, ry * 2, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(180, 174, 152, 0.32)';
    ctx.beginPath(); ctx.roundRect(-rx + 3, -ry + 2, rx * 1.4, ry * 0.7, 3); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawWeatheredBoardwalk(ctx, x1, y1, x2, y2) {
  const dx = x2 - x1; const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);
  // Subtle worn soil bed
  ctx.fillStyle = 'rgba(84, 65, 42, 0.42)';
  ctx.fillRect(0, -16, dist, 32);
  // Weathered timber stepping planks
  ctx.strokeStyle = 'rgba(24, 17, 12, 0.58)'; ctx.lineWidth = 1.3;
  for (let px = 38; px < dist - 34; px += 22) {
    const wobble = Math.sin(px * 0.17) * 2.5;
    ctx.fillStyle = (px / 22) % 2 === 0 ? '#875f39' : '#755130';
    ctx.fillRect(px, -11 + wobble, 11, 22);
    ctx.strokeRect(px, -11 + wobble, 11, 22);
  }
  ctx.restore();
}

function renderShatterCreekAndBridge(ctx, state, view) {
  if (view.right < 1340) return;
  const xStart = Math.max(1380, Math.floor(view.left / 40) * 40 - 40);
  const xEnd = Math.min(WORLD.width + 40, Math.ceil(view.right / 40) * 40 + 40);
  const hw = getRiverHalfWidth(state.world.tideLevel);
  const shoalHw = getRiverHalfWidth(1) + 20;

  const traceBand = (halfW) => {
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 36) {
      const y = sampleRiverCenterY(x) - halfW;
      if (x === xStart) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = xEnd; x >= xStart; x -= 36) ctx.lineTo(x, sampleRiverCenterY(x) + halfW);
    ctx.closePath();
  };

  ctx.save();
  // Wet gravel & amber-sand tidal shoals
  traceBand(shoalHw);
  ctx.fillStyle = '#998768'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(54, 46, 35, 0.62)'; ctx.stroke();

  // Layered glacier-blue Shatter Creek (shallow turquoise edge + deep sapphire center)
  traceBand(hw);
  ctx.fillStyle = state.darkness > 0.45 ? '#1b475c' : '#2f7c98'; ctx.fill();
  ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();

  traceBand(hw * 0.56);
  ctx.fillStyle = state.darkness > 0.45 ? '#123345' : '#205f7a'; ctx.fill();

  // Animated whitewater foam ribbons & shoreline pebbles
  ctx.strokeStyle = state.darkness > 0.45 ? 'rgba(154, 232, 250, 0.34)' : 'rgba(224, 248, 255, 0.58)';
  ctx.lineWidth = 2.1; ctx.setLineDash([20, 26]); ctx.lineDashOffset = -state.elapsed * 44;
  for (const offset of [-hw * 0.42, 0, hw * 0.42]) {
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 36) {
      const y = sampleRiverCenterY(x) + offset;
      if (x === xStart) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Mossy river stones & bank reeds along creek shoals
  for (let rx = xStart + 40; rx < xEnd; rx += 92) {
    if (Math.abs(rx - WORLD.bridgeX) < 70) continue;
    const cy = sampleRiverCenterY(rx);
    const side = ((rx / 92) | 0) % 2 === 0 ? -1 : 1;
    const sy = cy + side * (hw + 12);
    ctx.fillStyle = '#6c685e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(rx, sy, 10, 6.5, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c7847';
    ctx.beginPath(); ctx.arc(rx - 3, sy - 2, 4, 0, Math.PI * 2); ctx.fill();
  }

  // Planked Timber Footbridge with pilings & rope rails
  const bx = WORLD.bridgeX;
  const by = sampleRiverCenterY(bx);
  if (bx > view.left - 130 && bx < view.right + 130 && by > view.top - 150 && by < view.bottom + 150) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = 'rgba(8, 16, 22, 0.44)'; ctx.fillRect(-34, -108, 78, 226);
    ctx.fillStyle = '#5a3920'; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
    ctx.fillRect(-39, -114, 10, 228); ctx.strokeRect(-39, -114, 10, 228);
    ctx.fillRect(29, -114, 10, 228); ctx.strokeRect(29, -114, 10, 228);
    for (let py = -106; py <= 104; py += 16) {
      ctx.fillStyle = (py / 16) % 2 === 0 ? '#96683f' : '#805531';
      ctx.fillRect(-30, py, 60, 13); ctx.strokeRect(-30, py, 60, 13);
      ctx.strokeStyle = 'rgba(42, 26, 14, 0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-26, py + 6); ctx.lineTo(24, py + 6); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    }
    for (const [px, py] of [[-34, -108], [34, -108], [-34, 0], [34, 0], [-34, 108], [34, 108]]) {
      ctx.fillStyle = '#dba952'; ctx.beginPath(); ctx.arc(px, py, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function renderSnowfrontAndThawZones(ctx, state, patterns, view) {
  const cover = state.world.snowCover ?? 0;
  if (cover < 0.08) return;
  const w = Math.ceil(view.right - view.left);
  const h = Math.ceil(view.bottom - view.top);
  const sctx = ensureSnowCanvas(w, h);
  sctx.globalCompositeOperation = 'source-over';
  sctx.clearRect(0, 0, w, h);
  sctx.save();
  sctx.translate(-view.left, -view.top);
  sctx.globalAlpha = Math.min(0.92, cover * 0.94);
  sctx.fillStyle = patterns.snowTundra;
  sctx.fillRect(view.left, view.top, w, h);
  sctx.restore();

  // Punch warm melted sanctuary holes around Hearth, lit Braziers, Beacon, Steam Vents & Ember Fire-Pools!
  const domes = getThawDomes(state);
  sctx.globalCompositeOperation = 'destination-out';
  for (const d of domes) {
    const lx = d.x - view.left;
    const ly = d.y - view.top;
    const g = sctx.createRadialGradient(lx, ly, d.r * 0.42, lx, ly, d.r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.76, 'rgba(0,0,0,0.92)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = g;
    sctx.beginPath(); sctx.arc(lx, ly, d.r, 0, Math.PI * 2); sctx.fill();
  }
  ctx.drawImage(snowCanvas, view.left, view.top);

  // Subtle wet frost-melt rim sparkle along active thaw borders
  ctx.save();
  for (const d of domes) {
    ctx.strokeStyle = 'rgba(205, 238, 255, 0.34)';
    ctx.lineWidth = 3.5; ctx.setLineDash([14, 18]);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.92, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function renderTerrain(ctx, state, patterns, view) {
  const { left, top, right, bottom } = view;
  ctx.fillStyle = patterns.pines;
  ctx.fillRect(left, top, right - left, bottom - top);

  // Shatter Quarry basalt highlands
  ctx.save();
  ctx.beginPath(); ctx.ellipse(WORLD.campX + 740, WORLD.campY - 340, 790, 650, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = patterns.quarry; ctx.fill();
  ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(62, 55, 45, 0.40)'; ctx.stroke();
  ctx.restore();

  // Sunken Fen southern basin
  ctx.save();
  ctx.beginPath(); ctx.ellipse(WORLD.campX + 60, WORLD.campY + 670, 1220, 530, 0, 0, Math.PI * 2);
  ctx.fillStyle = patterns.fen; ctx.fill();
  ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(24, 42, 38, 0.44)'; ctx.stroke();
  ctx.restore();

  // Organic Mossy Flagstone Camp Courtyard + Weathered Timber Boardwalks
  drawMossyFlagstoneCourtyard(ctx, WORLD.campX, WORLD.campY);
  const bridgeY = sampleRiverCenterY(WORLD.bridgeX);
  drawWeatheredBoardwalk(ctx, WORLD.campX + 42, WORLD.campY - 26, WORLD.beaconX - 18, WORLD.beaconY + 14);
  drawWeatheredBoardwalk(ctx, WORLD.beaconX + 20, WORLD.beaconY - 10, WORLD.bridgeX - 42, bridgeY - 8);

  // Soft footpaths to West Pines & Southern Fen
  ctx.save(); ctx.lineCap = 'round';
  for (const path of state.world.paths.slice(3)) {
    ctx.strokeStyle = 'rgba(98, 78, 52, 0.36)'; ctx.lineWidth = 28;
    ctx.beginPath(); ctx.moveTo(path.x1, path.y1); ctx.lineTo(path.x2, path.y2); ctx.stroke();
  }
  ctx.restore();

  // Thermal-Melt Snowfront overlay on Day 4+ / Night 5 Glacier Whiteout (drawn under river & vents!)
  renderSnowfrontAndThawZones(ctx, state, patterns, view);

  // Dynamic Tidal Shatter Creek + Planked Timber Footbridge
  renderShatterCreekAndBridge(ctx, state, view);

  // Geothermal Steam Vents
  for (const v of state.world.vents ?? []) {
    if (v.x < left - 120 || v.x > right + 120 || v.y < top - 120 || v.y > bottom + 120) continue;
    ctx.save(); ctx.translate(v.x, v.y);
    ctx.fillStyle = '#47433c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = v.erupting ? '#6be8dc' : '#24292b';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (v.erupting) {
      const pulse = 0.65 + Math.sin(state.elapsed * 5 + v.id) * 0.25;
      const g = ctx.createRadialGradient(0, -10, 6, 0, -10, 68);
      g.addColorStop(0, `rgba(126, 245, 228, ${0.44 * pulse})`);
      g.addColorStop(0.6, `rgba(255, 206, 120, ${0.18 * pulse})`);
      g.addColorStop(1, 'rgba(126, 240, 224, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -10, 68, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const sy = -14 - ((state.elapsed * 34 + i * 22) % 58);
        ctx.fillStyle = 'rgba(216, 248, 245, 0.36)';
        ctx.beginPath(); ctx.arc(Math.sin(state.elapsed * 3 + i) * 7, sy, 9 + i * 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Interactive Ancient Waystone Shrines (glowing Nordic monoliths)
  for (const sh of state.world.shrines ?? []) {
    if (sh.x < left - 60 || sh.x > right + 60 || sh.y < top - 60 || sh.y > bottom + 60) continue;
    ctx.save(); ctx.translate(sh.x, sh.y);
    ctx.fillStyle = 'rgba(18, 16, 14, 0.35)';
    ctx.beginPath(); ctx.ellipse(2, 6, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c615d'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, 6); ctx.lineTo(-12, -26); ctx.lineTo(0, -40); ctx.lineTo(13, -24); ctx.lineTo(14, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = sh.salvaged ? 'rgba(110, 118, 115, 0.45)' : '#7cf6ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -6); ctx.moveTo(-6, -20); ctx.lineTo(6, -14); ctx.moveTo(6, -22); ctx.lineTo(-5, -12); ctx.stroke();
    if (!sh.salvaged) {
      ctx.fillStyle = 'rgba(124, 246, 255, 0.22)';
      ctx.beginPath(); ctx.arc(0, -18, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Sunken Fen peat pools
  for (const pool of state.world.pools) {
    if (pool.x + pool.rx < left || pool.x - pool.rx > right || pool.y + pool.ry < top || pool.y - pool.ry > bottom) continue;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(pool.x, pool.y, pool.rx + 10, pool.ry + 8, 0, 0, Math.PI * 2); ctx.fillStyle = '#253632'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(pool.x, pool.y, pool.rx, pool.ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#18333b'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    const ripple = (state.elapsed * 0.65 + pool.phase) % 1;
    ctx.beginPath(); ctx.ellipse(pool.x - 18, pool.y - 6, pool.rx * (0.32 + ripple * 0.34), pool.ry * (0.32 + ripple * 0.34), 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(145, 218, 230, ${(1 - ripple) * 0.34})`; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  // Wind-swaying ferns, moss pebbles & fallen autumn copper leaves
  const sway = Math.sin(state.elapsed * 2.4) * 3.2;
  for (const d of state.world.decor) {
    if (d.x < left - 20 || d.x > right + 20 || d.y < top - 20 || d.y > bottom + 20) continue;
    if (d.kind === 0) {
      ctx.strokeStyle = d.biome === 'quarry' ? '#5c584f' : '#263b22'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 4 + sway * 0.6, d.y - d.size); ctx.moveTo(d.x + 3, d.y); ctx.lineTo(d.x + 6 + sway, d.y - d.size * 0.85); ctx.stroke();
    } else if (d.kind === 1) {
      ctx.fillStyle = d.biome === 'quarry' ? '#968e7e' : '#5f6851';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.size * 0.65, d.size * 0.38, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (d.kind === 2 || d.kind === 3) {
      ctx.fillStyle = d.kind === 2 ? '#df9b3c' : '#c7612f';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 4.4, 2.5, d.swayOffset, 0, Math.PI * 2); ctx.fill();
    } else if (d.kind === 4 && d.biome !== 'quarry') {
      ctx.fillStyle = d.biome === 'fen' ? '#8be0d4' : '#f2cf66';
      ctx.beginPath(); ctx.arc(d.x + sway * 0.35, d.y - 4, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}
