import { isPointThawed } from '../world/tideAndVents.js';
import { INK, SOFT_INK } from './paletteAndTextures.js';

export function renderResourceNode(ctx, node, elapsed, atlas, state) {
  if (node.submerged) return;
  const shakeX = node.shake > 0 ? Math.sin(elapsed * 75) * node.shake * 14 : 0;
  const x = node.x + shakeX;
  const y = node.y;
  const s = node.scale;

  ctx.save();
  ctx.translate(x, y);

  if (node.depleted) {
    const isRock = node.kind.includes('flint') || node.kind.includes('Iron') || node.kind.includes('salt') || node.kind === 'sulfurDeposit';
    ctx.fillStyle = isRock ? '#585c62' : node.kind === 'birchTree' ? '#dcd5c3' : '#6e4628';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.roundRect(-14, -9, 28, 16, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isRock ? '#8c949e' : '#dfb984';
    ctx.beginPath(); ctx.ellipse(0, -9, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }

  if (node.kind === 'birchTree' && atlas?.birch) {
    const sway = Math.sin(elapsed * 2.0 + node.id) * 0.028;
    ctx.transform(1, 0, sway, 1, 0, 0);
    const sp = atlas.birch;
    ctx.drawImage(sp.canvas, -sp.ox * s * 0.88, -sp.oy * s * 0.88, sp.w * s * 0.88, sp.h * s * 0.88);
  } else if (node.kind === 'pineTree' && atlas?.spruce) {
    const sway = Math.sin(elapsed * 1.7 + node.id) * 0.022;
    ctx.transform(1, 0, sway, 1, 0, 0);
    const frosted = state && (state.world.snowCover ?? 0) > 0.45 && !isPointThawed(state, node.x, node.y);
    const sp = frosted && atlas.snowSpruce ? atlas.snowSpruce : atlas.spruce;
    ctx.drawImage(sp.canvas, -sp.ox * s * 0.88, -sp.oy * s * 0.88, sp.w * s * 0.88, sp.h * s * 0.88);
  } else if (node.kind === 'resinStump') {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.fillStyle = '#5a3820';
    ctx.beginPath(); ctx.moveTo(-14 * s, 7 * s); ctx.lineTo(-9 * s, -20 * s); ctx.lineTo(9 * s, -20 * s); ctx.lineTo(14 * s, 7 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c49964'; ctx.beginPath(); ctx.ellipse(0, -20 * s, 9 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5a632';
    ctx.beginPath(); ctx.arc(-4 * s, -11 * s, 5.8 * s, 0, Math.PI * 2); ctx.arc(5 * s, -5 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (node.kind === 'sulfurDeposit') {
    // Glowing faceted Tidal Sulfur Shoal crystals
    ctx.fillStyle = 'rgba(255, 224, 96, 0.24)';
    ctx.beginPath(); ctx.ellipse(0, -6, 28 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
    ctx.fillStyle = '#6e614a';
    ctx.beginPath(); ctx.ellipse(0, 2, 23 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const [cx, cy, h, col] of [[-10, 2, 22, '#cfa325'], [8, 3, 26, '#f2d344'], [0, -2, 32, '#fff08a']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo((cx - 7) * s, cy * s); ctx.lineTo(cx * s, (cy - h) * s); ctx.lineTo((cx + 7) * s, cy * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (node.kind === 'flintVein' || node.kind === 'bogIron' || node.kind === 'saltCluster') {
    const base = node.kind === 'flintVein' ? '#4a5460' : node.kind === 'bogIron' ? '#544238' : '#5f7e8a';
    const lit = node.kind === 'flintVein' ? '#718194' : node.kind === 'bogIron' ? '#7a6154' : '#8cb4c2';
    const shard = node.kind === 'flintVein' ? '#c8d9e8' : node.kind === 'bogIron' ? '#e08340' : '#dcf8ff';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
    // Craggy multi-faceted basalt host boulder
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.moveTo(-26 * s, 7); ctx.lineTo(-21 * s, -15 * s); ctx.lineTo(-6 * s, -27 * s); ctx.lineTo(9 * s, -24 * s); ctx.lineTo(22 * s, -12 * s); ctx.lineTo(26 * s, 7);
    ctx.quadraticCurveTo(0, 11 * s, -26 * s, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sunlit eastern rock face & mossy crevice
    ctx.fillStyle = lit;
    ctx.beginPath(); ctx.moveTo(-1 * s, -25 * s); ctx.lineTo(9 * s, -23 * s); ctx.lineTo(21 * s, -11 * s); ctx.lineTo(24 * s, 6); ctx.lineTo(2 * s, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(84, 118, 64, 0.58)';
    ctx.beginPath(); ctx.ellipse(-12 * s, 3 * s, 9 * s, 4.5 * s, 0.25, 0, Math.PI * 2); ctx.fill();
    // Clustered protruding crystalline mineral shards bursting cleanly out of rock (NO white square sticker!)
    ctx.fillStyle = shard; ctx.strokeStyle = SOFT_INK; ctx.lineWidth = 1.4;
    for (const [sx, sy, sh, sw, tilt] of [[-7, -14, 15, 5, -0.25], [2, -16, 19, 6, 0.12], [11, -10, 13, 4.8, 0.42]]) {
      ctx.save(); ctx.translate(sx * s, sy * s); ctx.rotate(tilt);
      ctx.beginPath(); ctx.moveTo(-sw * s, 4 * s); ctx.lineTo(0, -sh * s); ctx.lineTo(sw * s, 4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.arc(3 * s, -25 * s, 2.0 * s, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  } else if (node.kind === 'berryBramble') {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
    ctx.fillStyle = '#254226';
    ctx.beginPath(); ctx.arc(-11, -6, 14, 0, Math.PI * 2); ctx.arc(10, -8, 15, 0, Math.PI * 2); ctx.arc(0, -17, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#386336';
    ctx.beginPath(); ctx.arc(-4, -14, 9, 0, Math.PI * 2); ctx.arc(8, -10, 8, 0, Math.PI * 2); ctx.fill();
    for (const [bx, by] of [[-10, -8], [-2, -17], [9, -11], [4, -3], [-4, -1]]) {
      ctx.fillStyle = '#d93848'; ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffa6b0'; ctx.beginPath(); ctx.arc(bx - 1.2, by - 1.2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (node.kind === 'reedPatch' || node.kind === 'silverMoss') {
    const col = node.kind === 'reedPatch' ? '#b0bf68' : '#7dd4c6';
    const sway = Math.sin(elapsed * 2.5 + node.id) * 4;
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(i * 6.5, 4); ctx.quadraticCurveTo(i * 7 + sway * 0.5, -15, i * 8 + sway, -30 + Math.abs(i) * 3); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.3; ctx.stroke();
    }
  }

  if (node.hp < node.maxHp) {
    const ratio = Math.max(0, node.hp / node.maxHp);
    ctx.fillStyle = 'rgba(18, 14, 11, 0.85)'; ctx.fillRect(-22, 13, 44, 6);
    ctx.fillStyle = '#f0bf5a'; ctx.fillRect(-21, 14, 42 * ratio, 4);
  }
  ctx.restore();
}

export function renderGroundDrop(ctx, drop, elapsed) {
  const bob = Math.sin(elapsed * 4.5 + drop.id) * 3;
  ctx.save(); ctx.translate(drop.x, drop.y + bob);
  ctx.fillStyle = 'rgba(255, 224, 142, 0.28)';
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;

  if (drop.item === 'wood') {
    ctx.fillStyle = '#9c6034'; ctx.beginPath(); ctx.roundRect(-11, -5, 22, 9, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b57644'; ctx.beginPath(); ctx.roundRect(-9, -10, 18, 7, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0b784'; ctx.beginPath(); ctx.ellipse(9, -1, 3, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (drop.item === 'sulfur') {
    ctx.fillStyle = '#f5d94c';
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 0); ctx.lineTo(0, 10); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (drop.item === 'flint' || drop.item === 'bogIron') {
    ctx.fillStyle = drop.item === 'flint' ? '#a6b6c4' : '#738594';
    ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-4, -9); ctx.lineTo(10, -4); ctx.lineTo(8, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (drop.item === 'bogIron') { ctx.fillStyle = '#de7e40'; ctx.fillRect(-3, -3, 6, 4); }
  } else if (drop.item === 'resin') {
    ctx.fillStyle = '#f2a434';
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(9, 2, 0, 9); ctx.quadraticCurveTo(-9, 2, 0, -10); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#d49a4c'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (drop.count > 1) {
    ctx.font = '800 12px Consolas, monospace'; ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.strokeText(`x${drop.count}`, 8, 9); ctx.fillText(`x${drop.count}`, 8, 9);
  }
  ctx.restore();
}
