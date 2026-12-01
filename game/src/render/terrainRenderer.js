import { WORLD } from '../config/constants.js';
import { getBridgeAngle, getRiverHalfWidth, getThawDomes, sampleRiverCenterY } from '../world/tideAndVents.js';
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

  // Animated whitewater foam ribbons, bank shadow & warm specular water glints
  ctx.strokeStyle = 'rgba(10, 22, 32, 0.32)'; ctx.lineWidth = 8;
  ctx.beginPath();
  for (let x = xStart; x <= xEnd; x += 36) {
    const y = sampleRiverCenterY(x) - hw + 5;
    if (x === xStart) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = state.darkness > 0.45 ? 'rgba(148, 224, 248, 0.28)' : 'rgba(228, 250, 255, 0.62)';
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

  // Warm sunlit/dawn/dusk specular reflections & Beacon/Dawnbreaker water shimmer!
  const glintCol = state.phase === 'DAWN' ? 'rgba(255, 226, 148, 0.52)'
    : state.phase === 'DUSK' ? 'rgba(255, 178, 108, 0.36)'
      : state.darkness > 0.45 ? 'rgba(130, 218, 255, 0.28)' : 'rgba(240, 252, 255, 0.46)';
  ctx.strokeStyle = glintCol; ctx.lineWidth = 2.4;
  for (let gx = xStart + 28; gx < xEnd; gx += 68) {
    const gy = sampleRiverCenterY(gx) + Math.sin(gx * 0.05 + state.elapsed * 2) * (hw * 0.42);
    ctx.beginPath(); ctx.moveTo(gx - 12, gy); ctx.lineTo(gx + 14, gy + 5); ctx.stroke();
  }
  if ((state.world.beaconStage ?? 0) >= 1) {
    const rx = WORLD.bridgeX - 140;
    const ry = sampleRiverCenterY(rx);
    if (rx > view.left - 180 && rx < view.right + 180) {
      const refG = ctx.createRadialGradient(rx, ry, 6, rx, ry, 96);
      refG.addColorStop(0, state.phase === 'DAWN' ? 'rgba(255, 224, 126, 0.38)' : 'rgba(255, 168, 72, 0.24)');
      refG.addColorStop(1, 'rgba(255, 168, 72, 0)');
      ctx.fillStyle = refG;
      ctx.beginPath(); ctx.ellipse(rx, ry, 96, hw * 0.72, 0.48, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Mossy river stones & bank reeds along creek shoals (skip bridge footprint)
  for (let rx = xStart + 40; rx < xEnd; rx += 92) {
    if (Math.abs(rx - WORLD.bridgeX) < 110) continue;
    const cy = sampleRiverCenterY(rx);
    const side = ((rx / 92) | 0) % 2 === 0 ? -1 : 1;
    const sy = cy + side * (hw + 12);
    ctx.fillStyle = '#6c685e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(rx, sy, 10, 6.5, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c7847';
    ctx.beginPath(); ctx.arc(rx - 3, sy - 2, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/**
 * Hand-crafted Arched Nordic Stone-Abutment & Timber Suspension Footbridge,
 * aligned perpendicular to Shatter Creek and rendered ABOVE river water & boat wakes!
 */
export function renderTimberBridge(ctx, state, view) {
  const bx = WORLD.bridgeX;
  const by = sampleRiverCenterY(bx);
  if (bx < view.left - 180 || bx > view.right + 180 || by < view.top - 180 || by > view.bottom + 180) return;

  const ang = getBridgeAngle();
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(ang);

  // 1. Arched water drop shadow beneath the span (widens gently near center arch for 2.5D elevation!)
  ctx.fillStyle = 'rgba(7, 16, 26, 0.42)';
  ctx.beginPath();
  ctx.moveTo(-26, -104);
  ctx.quadraticCurveTo(-36, 0, -26, 104);
  ctx.lineTo(48, 104);
  ctx.quadraticCurveTo(56, 0, 48, -104);
  ctx.closePath();
  ctx.fill();

  // 2. Submerged river oak pilings + foaming whitewater eddies lapping against them
  for (const py of [-46, 46]) {
    for (const px of [-36, 36]) {
      ctx.strokeStyle = 'rgba(220, 248, 255, 0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(px - 6, py, 12, 6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#472d18'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // 3. Twin Mossy Cobblestone Masonry Abutments anchoring both bridgeheads into the banks
  const drawAbutment = (yBase, dir) => {
    // Packed gravel ramp apron
    ctx.fillStyle = 'rgba(94, 78, 56, 0.72)';
    ctx.beginPath(); ctx.roundRect(-44, yBase + (dir > 0 ? -4 : -26), 88, 30, 8); ctx.fill();
    // Stacked fieldstone masonry blocks
    const blocks = [[-36, 0, 22, 14], [-12, -2, 24, 15], [14, -1, 22, 14], [-30, 12, 20, 11], [-6, 12, 22, 11], [18, 11, 18, 11]];
    for (const [ox, oy, bw, bh] of blocks) {
      ctx.fillStyle = (ox + oy) % 3 === 0 ? '#7f7c72' : '#6b685f';
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ox, yBase + oy * dir - (dir < 0 ? bh : 0), bw, bh, 4); ctx.fill(); ctx.stroke();
    }
    // Moss tufts tucked into stonework
    ctx.fillStyle = '#5c7847';
    ctx.beginPath(); ctx.ellipse(-28, yBase + 4 * dir, 7, 4, 0.2, 0, Math.PI * 2);
    ctx.ellipse(26, yBase + 5 * dir, 6, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
  };
  drawAbutment(-116, -1);
  drawAbutment(116, 1);

  // 4. Heavy Hewn Oak Longitudinal Stringers supporting the arched deck
  ctx.fillStyle = '#4f311b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.fillRect(-35, -112, 8, 224); ctx.strokeRect(-35, -112, 8, 224);
  ctx.fillRect(27, -112, 8, 224); ctx.strokeRect(27, -112, 8, 224);

  // 5. Hand-Hewn Cedar Deck Planks (slight arch-crown highlight & natural timber variation)
  const plankColors = ['#9c6d42', '#8c5e37', '#a6764a', '#815530'];
  let idx = 0;
  for (let py = -108; py <= 98; py += 12) {
    const archRatio = 1 - Math.abs(py + 5) / 112; // 1.0 at mid-river arch crown
    const halfW = 30 + archRatio * 3.2;
    const jitter = ((idx * 7) % 3) - 1;
    ctx.fillStyle = plankColors[idx % plankColors.length];
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.roundRect(-halfW + jitter * 0.6, py, halfW * 2, 10.5, 2); ctx.fill(); ctx.stroke();

    // Sunlit arch-crown sheen + wood-grain line + iron rivet studs
    if (archRatio > 0.35) {
      ctx.fillStyle = `rgba(255, 224, 158, ${(archRatio - 0.35) * 0.24})`;
      ctx.fillRect(-halfW + 3, py + 1.5, halfW * 2 - 6, 3.2);
    }
    ctx.strokeStyle = 'rgba(42, 24, 12, 0.38)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-halfW + 6, py + 6.5); ctx.lineTo(halfW - 6, py + 6.5); ctx.stroke();
    ctx.fillStyle = '#2d2926';
    ctx.beginPath(); ctx.arc(-halfW + 5, py + 5, 1.3, 0, Math.PI * 2); ctx.arc(halfW - 5, py + 5, 1.3, 0, Math.PI * 2); ctx.fill();
    idx++;
  }

  // 6. Raised Timber Curbs, Sagging Braided Hemp Suspension Ropes & Corner Brass Lantern Posts
  const postYs = [-108, -38, 38, 108];
  for (const side of [-1, 1]) {
    const rx = side * 34;
    // Twin sagging rope cables spanning between balustrade posts
    ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    for (let i = 0; i < postYs.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(rx, postYs[i]);
      ctx.quadraticCurveTo(rx + side * 6.5, (postYs[i] + postYs[i + 1]) * 0.5, rx, postYs[i + 1]);
      ctx.stroke();
    }
    ctx.strokeStyle = '#cfb07a'; ctx.lineWidth = 2.0;
    for (let i = 0; i < postYs.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(rx, postYs[i]);
      ctx.quadraticCurveTo(rx + side * 6.5, (postYs[i] + postYs[i + 1]) * 0.5, rx, postYs[i + 1]);
      ctx.stroke();
    }

    // Hewn oak balustrade posts + glowing brass corner finials
    for (const py of postYs) {
      const isCorner = Math.abs(py) > 90;
      ctx.fillStyle = '#5c381c'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(rx - 5.5, py - 5.5, 11, 11, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isCorner ? '#f2c15a' : '#b8894a';
      ctx.beginPath(); ctx.arc(rx, py, isCorner ? 4.4 : 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (isCorner && state.darkness > 0.25) {
        ctx.fillStyle = 'rgba(255, 214, 112, 0.36)';
        ctx.beginPath(); ctx.arc(rx, py, 14, 0, Math.PI * 2); ctx.fill();
      }
    }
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
  sctx.globalAlpha = Math.min(0.84, cover * 0.86);
  sctx.fillStyle = patterns.snowTundra;
  sctx.fillRect(view.left, view.top, w, h);
  sctx.restore();

  // Organic multi-lobe thermal thaw cutouts around Hearth, lit Braziers, Beacon, Vents & Fire-Pools
  const domes = getThawDomes(state);
  sctx.globalCompositeOperation = 'destination-out';
  for (const d of domes) {
    const lx = d.x - view.left;
    const ly = d.y - view.top;
    const g = sctx.createRadialGradient(lx, ly, d.r * 0.36, lx, ly, d.r * 1.06);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.72, 'rgba(0,0,0,0.92)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = g;
    sctx.beginPath(); sctx.arc(lx, ly, d.r * 1.06, 0, Math.PI * 2); sctx.fill();
    for (let k = 0; k < 5; k++) {
      const ang = k * 1.256 + (d.x * 0.01);
      const sx = lx + Math.cos(ang) * d.r * 0.42;
      const sy = ly + Math.sin(ang) * d.r * 0.38;
      const sr = d.r * 0.62;
      const sg = sctx.createRadialGradient(sx, sy, sr * 0.25, sx, sy, sr);
      sg.addColorStop(0, 'rgba(0,0,0,0.95)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = sg;
      sctx.beginPath(); sctx.arc(sx, sy, sr, 0, Math.PI * 2); sctx.fill();
    }
  }
  ctx.drawImage(snowCanvas, view.left, view.top);
}

/** Organic faceted basalt rock outcrops framing Shatter Quarry above Shatter Creek. */
function drawQuarryCliffLedges(ctx, view) {
  const crags = [
    { x: 2050, y: 550, s: 1.15 },
    { x: 2335, y: 710, s: 1.05 },
    { x: 1825, y: 470, s: 0.95 },
  ];
  for (const c of crags) {
    if (c.x + 120 < view.left || c.x - 120 > view.right || c.y + 80 < view.top || c.y - 80 > view.bottom) continue;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    // Ground contact shadow
    ctx.fillStyle = 'rgba(14, 12, 10, 0.34)';
    ctx.beginPath(); ctx.ellipse(4, 16, 68, 22, 0.14, 0, Math.PI * 2); ctx.fill();
    // Layered craggy faceted basalt outcrop (matches world boulder ink-and-gouache style)
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.fillStyle = '#534d44';
    ctx.beginPath();
    ctx.moveTo(-62, 14); ctx.lineTo(-46, -18); ctx.lineTo(-14, -30); ctx.lineTo(18, -24); ctx.lineTo(48, -12); ctx.lineTo(64, 14);
    ctx.quadraticCurveTo(0, 22, -62, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sunlit eastern basalt facets
    ctx.fillStyle = '#7c7467';
    ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(18, -24); ctx.lineTo(48, -12); ctx.lineTo(60, 12); ctx.lineTo(6, 15); ctx.lineTo(-4, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#99907f';
    ctx.beginPath(); ctx.moveTo(16, -22); ctx.lineTo(46, -11); ctx.lineTo(36, 4); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill();
    // Mossy hillside cushions tucked into crag base
    ctx.fillStyle = '#577043'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(-36, 12, 18, 7, 0.1, 0, Math.PI * 2); ctx.ellipse(24, 14, 15, 6, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

function traceOrganicRegion(ctx, cx, cy, rx, ry, rot, seedPhase) {
  ctx.beginPath();
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wob = 1 + Math.sin(a * 5 + seedPhase) * 0.055 + Math.cos(a * 9 - seedPhase * 1.7) * 0.028;
    const lx = Math.cos(a) * rx * wob;
    const ly = Math.sin(a) * ry * wob;
    const px = cx + lx * Math.cos(rot) - ly * Math.sin(rot);
    const py = cy + lx * Math.sin(rot) + ly * Math.cos(rot);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function renderTerrain(ctx, state, patterns, view) {
  const { left, top, right, bottom } = view;
  ctx.fillStyle = patterns.pines;
  ctx.fillRect(left, top, right - left, bottom - top);

  // Shatter Quarry basalt highlands (organic undulating rim — zero compass ellipses!)
  ctx.save();
  traceOrganicRegion(ctx, WORLD.campX + 740, WORLD.campY - 340, 790, 650, -0.18, 1.3);
  ctx.fillStyle = patterns.quarry; ctx.fill();
  ctx.lineWidth = 28; ctx.strokeStyle = 'rgba(62, 55, 45, 0.34)'; ctx.stroke();
  ctx.restore();
  drawQuarryCliffLedges(ctx, view);

  // Sunken Fen southern basin (organic scalloped marsh shoreline — zero compass ellipses!)
  ctx.save();
  traceOrganicRegion(ctx, WORLD.campX + 60, WORLD.campY + 670, 1220, 530, 0, 2.7);
  ctx.fillStyle = patterns.fen; ctx.fill();
  ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(24, 42, 38, 0.38)'; ctx.stroke();
  ctx.restore();

  // Organic Mossy Flagstone Camp Courtyard + Weathered Timber Boardwalks
  drawMossyFlagstoneCourtyard(ctx, WORLD.campX, WORLD.campY);
  const bridgeY = sampleRiverCenterY(WORLD.bridgeX);
  drawWeatheredBoardwalk(ctx, WORLD.campX + 42, WORLD.campY - 26, WORLD.beaconX - 18, WORLD.beaconY + 14);
  drawWeatheredBoardwalk(ctx, WORLD.beaconX + 24, WORLD.beaconY + 14, WORLD.bridgeX - 64, bridgeY + 104);
  drawWeatheredBoardwalk(ctx, WORLD.bridgeX + 64, bridgeY - 104, WORLD.bridgeX + 265, bridgeY - 195);

  // Soft footpaths to West Pines & Southern Fen
  ctx.save(); ctx.lineCap = 'round';
  for (const path of state.world.paths.slice(3)) {
    ctx.strokeStyle = 'rgba(98, 78, 52, 0.36)'; ctx.lineWidth = 28;
    ctx.beginPath(); ctx.moveTo(path.x1, path.y1); ctx.lineTo(path.x2, path.y2); ctx.stroke();
  }
  ctx.restore();

  // Golden fallen birch-leaf scatter & firelit mossy rainwater puddles (naturally buried by unthawed snow!)
  renderFallenBirchLeavesAndPuddles(ctx, state, view);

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

  // Environmental storytelling props (bleached Leviathan ribcage, camp woodblock/signpost, broken jetty & skiff)
  renderEnvironmentalStorytelling(ctx, state, view);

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

function renderFallenBirchLeavesAndPuddles(ctx, state, view) {
  const { left, top, right, bottom } = view;
  // 1. Subtle golden-ochre fallen leaf clusters tucked around standing Birch tree bases
  ctx.save();
  for (const n of state.world.nodes) {
    if (n.depleted || n.kind !== 'birchTree') continue;
    if (n.x < left - 45 || n.x > right + 45 || n.y < top - 45 || n.y > bottom + 45) continue;
    for (let k = 0; k < 5; k++) {
      const ang = k * 1.28 + (n.x * 0.03);
      const lx = n.x + Math.cos(ang) * (15 + (k % 3) * 6);
      const ly = n.y + 5 + Math.sin(ang) * 7.5;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(228, 168, 62, 0.72)' : 'rgba(196, 108, 44, 0.68)';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 4.2, 2.2, ang * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. Reflective mossy rainwater puddles mirroring twilight sky & warm amber hearth firelight
  const puddles = [
    { x: WORLD.campX - 184, y: WORLD.campY + 124, rx: 32, ry: 15, rot: -0.14, warm: true },
    { x: WORLD.campX + 126, y: WORLD.campY + 102, rx: 25, ry: 12, rot: 0.16, warm: true },
    { x: WORLD.campX - 166, y: WORLD.campY - 96, rx: 23, ry: 11, rot: -0.2, warm: false },
  ];
  const isNightish = state.darkness > 0.35;
  const skyCol = state.phase === 'DAWN' ? '#4a707e'
    : state.phase === 'DUSK' ? '#2c485c'
      : isNightish ? '#182b40' : '#3a7a92';
  for (const p of puddles) {
    if (p.x + p.rx < left || p.x - p.rx > right || p.y + p.ry < top || p.y - p.ry > bottom) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    // Damp dark-earth puddle rim
    ctx.fillStyle = 'rgba(34, 28, 22, 0.36)';
    ctx.beginPath(); ctx.ellipse(0, 1, p.rx + 5, p.ry + 3.5, 0, 0, Math.PI * 2); ctx.fill();
    // Sky-tinted mirror basin
    ctx.fillStyle = skyCol;
    ctx.strokeStyle = 'rgba(36, 25, 18, 0.62)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Warm amber hearth/brazier firelight reflection shimmer
    if (p.warm && (state.phase === 'DUSK' || isNightish || state.phase === 'DAWN')) {
      const shimmer = 0.72 + Math.sin(state.elapsed * 4.2 + p.x) * 0.18;
      const rg = ctx.createRadialGradient(p.rx * 0.14, -p.ry * 0.1, 2, p.rx * 0.1, 0, p.rx * 0.85);
      rg.addColorStop(0, `rgba(255, 198, 102, ${0.58 * shimmer})`);
      rg.addColorStop(0.6, `rgba(255, 134, 52, ${0.24 * shimmer})`);
      rg.addColorStop(1, 'rgba(255, 134, 52, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(0, 0, p.rx * 0.92, p.ry * 0.86, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Fine porcelain sky specular arc + delicate water ripple
    ctx.strokeStyle = 'rgba(224, 246, 255, 0.42)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(-p.rx * 0.28, -p.ry * 0.12, p.ry * 0.45, Math.PI * 1.15, Math.PI * 1.75); ctx.stroke();
    ctx.restore();
  }
}

function renderEnvironmentalStorytelling(ctx, state, view) {
  const inView = (x, y, pad = 90) => x >= view.left - pad && x <= view.right + pad && y >= view.top - pad && y <= view.bottom + pad;

  // 1. Ancient Bleached Leviathan Fossil Spine, Curved Ribcage & Horned Skull half-sunk in Sunken Fen!
  const rx = WORLD.campX - 245;
  const ry = WORLD.campY + 216;
  if (inView(rx, ry)) {
    ctx.save(); ctx.translate(rx, ry);
    ctx.fillStyle = 'rgba(10, 22, 24, 0.48)';
    ctx.beginPath(); ctx.ellipse(4, 6, 56, 18, -0.08, 0, Math.PI * 2); ctx.fill();
    // Curved weathered vertebral spine
    ctx.strokeStyle = INK; ctx.lineWidth = 6.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-42, 6); ctx.quadraticCurveTo(0, -3, 44, 5); ctx.stroke();
    ctx.strokeStyle = '#c8c0aa'; ctx.lineWidth = 3.4; ctx.stroke();
    // Arched interlocking ivory rib pairs sweeping up out of mire
    for (const [bx, h, curve] of [[-26, 22, -10], [-10, 28, -5], [6, 26, 3], [21, 20, 9]]) {
      ctx.strokeStyle = INK; ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.moveTo(bx, 5); ctx.quadraticCurveTo(bx + curve, -h * 0.6, bx + curve * 0.15, -h); ctx.stroke();
      ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = 2.8; ctx.stroke();
    }
    // Half-buried horned leviathan skull on eastern end
    ctx.fillStyle = '#ddd5c0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(30, 8); ctx.lineTo(42, -9); ctx.lineTo(56, 2); ctx.lineTo(46, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f2b2d'; ctx.beginPath(); ctx.arc(44, 1, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 2. Camp Chopping Block with Embedded Hatchet, Firewood Stack & Crooked Trail Signpost
  const cx = WORLD.campX + 190;
  const cy = WORLD.campY + 64;
  if (inView(cx, cy)) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(14, 12, 10, 0.34)';
    ctx.beginPath(); ctx.ellipse(0, 6, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
    // Stacked split firewood logs
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    for (const [lx, ly] of [[-22, 0], [-14, 2], [-18, -5]]) {
      ctx.fillStyle = '#87542d'; ctx.beginPath(); ctx.roundRect(lx, ly, 16, 6.5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9b07e'; ctx.beginPath(); ctx.arc(lx + 15, ly + 3.2, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    // Stump chopping block + embedded steel hatchet
    ctx.fillStyle = '#694022'; ctx.beginPath(); ctx.roundRect(2, -7, 16, 14, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6ac78'; ctx.beginPath(); ctx.ellipse(10, -7, 8, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b4c2cf'; ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(18, -16); ctx.lineTo(20, -10); ctx.lineTo(11, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a562d'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(18, -13); ctx.lineTo(29, -21); ctx.stroke();
    // Crooked carved wooden trail signpost pointing NE toward Beacon & Bridge
    ctx.fillStyle = '#5c381e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.fillRect(-10, -28, 5, 24); ctx.strokeRect(-10, -28, 5, 24);
    ctx.fillStyle = '#996a3f';
    ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(7, -28); ctx.lineTo(13, -23); ctx.lineTo(6, -18); ctx.lineTo(-14, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 3. Weathered Broken Riverside Jetty & Half-Sunken Wooden Skiff downstream + Dawn Landing Mooring Post
  const jx = WORLD.bridgeX + 368;
  const jy = sampleRiverCenterY(jx) + 52;
  if (inView(jx, jy)) {
    ctx.save(); ctx.translate(jx, jy); ctx.rotate(0.45);
    ctx.fillStyle = 'rgba(10, 22, 30, 0.38)'; ctx.beginPath(); ctx.ellipse(0, 6, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Broken jetty planks jutting into turquoise creek
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#784e2d' : '#633f23';
      ctx.fillRect(-34 + i * 11, -18, 9, 28); ctx.strokeRect(-34 + i * 11, -18, 9, 28);
    }
    // Half-sunken mossy wooden rowboat skiff
    ctx.fillStyle = '#5e3c22';
    ctx.beginPath(); ctx.moveTo(14, -10); ctx.quadraticCurveTo(38, -2, 46, 12); ctx.quadraticCurveTo(22, 18, 4, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#855a36';
    ctx.beginPath(); ctx.moveTo(15, -5); ctx.quadraticCurveTo(32, 0, 38, 10); ctx.quadraticCurveTo(22, 13, 10, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  const mx = WORLD.bridgeX - 188;
  const my = sampleRiverCenterY(mx) + 64;
  if (inView(mx, my)) {
    ctx.save(); ctx.translate(mx, my);
    ctx.fillStyle = 'rgba(14, 12, 10, 0.34)'; ctx.beginPath(); ctx.ellipse(2, 5, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cbb07c'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(7, 3, 9, 4.5, 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#5c3a1f'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-5, -16, 10, 22, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a87d4b'; ctx.beginPath(); ctx.ellipse(0, -16, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 4. Abandoned Quarry Ore-Cart, Rails & Timber Shaft Archway on northeast basalt highland (Shot 2 landmark!)
  const qx = WORLD.bridgeX + 355;
  const qy = sampleRiverCenterY(WORLD.bridgeX) - 185;
  if (inView(qx, qy, 120)) {
    ctx.save(); ctx.translate(qx, qy);
    ctx.fillStyle = 'rgba(14, 12, 10, 0.36)'; ctx.beginPath(); ctx.ellipse(6, 10, 56, 20, -0.15, 0, Math.PI * 2); ctx.fill();
    // Rusty narrow-gauge timber ties & iron rails
    ctx.strokeStyle = '#5c4128'; ctx.lineWidth = 4;
    for (let i = -3; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 15 - 8, 16 - i * 3); ctx.lineTo(i * 15 + 4, 24 - i * 3); ctx.stroke();
    }
    ctx.strokeStyle = '#4f5a63'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-48, 22); ctx.lineTo(34, 8); ctx.moveTo(-44, 29); ctx.lineTo(38, 15); ctx.stroke();
    // Timber shaft archway built into basalt crag
    ctx.fillStyle = '#54351d'; ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
    ctx.fillRect(10, -34, 9, 42); ctx.strokeRect(10, -34, 9, 42);
    ctx.fillRect(44, -34, 9, 42); ctx.strokeRect(44, -34, 9, 42);
    ctx.fillStyle = '#1b1714'; ctx.fillRect(19, -26, 25, 34);
    ctx.fillStyle = '#754c2a'; ctx.fillRect(4, -40, 56, 11); ctx.strokeRect(4, -40, 56, 11);
    // Warm hanging miner lantern on arch beam
    ctx.fillStyle = 'rgba(255, 208, 96, 0.34)'; ctx.beginPath(); ctx.arc(14, -22, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe88a'; ctx.fillRect(11, -26, 6, 8); ctx.strokeRect(11, -26, 6, 8);
    // Derails wooden ore-cart brimming with glittering bog-iron & salt crystals
    ctx.save(); ctx.translate(-22, 14); ctx.rotate(-0.18);
    ctx.fillStyle = '#6e4526'; ctx.beginPath(); ctx.moveTo(-18, -12); ctx.lineTo(18, -12); ctx.lineTo(14, 4); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b4e4f2'; ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(-3, -21); ctx.lineTo(5, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#de8542'; ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(9, -19); ctx.lineTo(14, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#333940'; ctx.beginPath(); ctx.arc(-9, 6, 5, 0, Math.PI * 2); ctx.arc(9, 6, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
}
