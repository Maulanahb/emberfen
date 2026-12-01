import { INK } from './paletteAndTextures.js';

export function renderResourceNode(ctx, node, elapsed) {
  if (node.submerged) return;
  const shakeX = node.shake > 0 ? Math.sin(elapsed * 75) * node.shake * 14 : 0;
  const x = node.x + shakeX;
  const y = node.y;
  const s = node.scale;

  ctx.save();
  ctx.translate(x, y);

  if (node.depleted) {
    const isRock = node.kind.includes('flint') || node.kind.includes('Iron') || node.kind.includes('salt') || node.kind === 'sulfurDeposit';
    ctx.fillStyle = isRock ? '#585c62' : node.kind === 'birchTree' ? '#dcd5c3' : '#7a5131';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-14, -9, 28, 16, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isRock ? '#8c949e' : '#dfb984';
    ctx.beginPath(); ctx.ellipse(0, -9, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }

  if (node.kind === 'birchTree') {
    // Iconic Golden Autumn Birch (chalk-white striped bark + lush amber-gold canopy!)
    const sway = Math.sin(elapsed * 2.1 + node.id) * 3.0;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
    ctx.fillStyle = '#e3dfd3';
    ctx.beginPath();
    ctx.moveTo(-8 * s, 7 * s); ctx.lineTo(-5.5 * s, -34 * s); ctx.lineTo(5.5 * s, -34 * s); ctx.lineTo(8 * s, 7 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Black birch bark stripes
    ctx.strokeStyle = '#332f2a'; ctx.lineWidth = 1.8;
    for (const by of [-4, -14, -24]) {
      ctx.beginPath(); ctx.moveTo(-5 * s, by * s); ctx.lineTo(3 * s, (by - 1) * s); ctx.stroke();
    }
    // Layered golden-amber & burnt-copper foliage tufts
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    const puffs = [
      [-18, -38, 18, '#b86228'], [17, -36, 17, '#c7752c'],
      [-10, -54, 21, '#df9836'], [12, -52, 19, '#ebae3f'],
      [0, -64, 18, '#f5c752'],
    ];
    for (const [px, py, r, col] of puffs) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc((px + sway * 0.6) * s, py * s, r * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 240, 170, 0.40)';
    ctx.beginPath(); ctx.arc((4 + sway * 0.6) * s, -67 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
  } else if (node.kind === 'pineTree' || node.kind === 'resinStump') {
    const sway = Math.sin(elapsed * 1.8 + node.id) * 2.6;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.fillStyle = '#5e3c24';
    ctx.beginPath();
    ctx.moveTo(-11 * s, 7 * s); ctx.lineTo(-8 * s, -22 * s); ctx.lineTo(8 * s, -22 * s); ctx.lineTo(11 * s, 7 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    if (node.kind === 'resinStump') {
      ctx.fillStyle = '#f5a838';
      ctx.beginPath(); ctx.arc(-4 * s, -12 * s, 5.8 * s, 0, Math.PI * 2); ctx.arc(4 * s, -5 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Sculpted jagged Alpine Spruce boughs (NOT plain triangles!)
      const tiers = [
        { yOff: -12, w: 40, h: 31, col: '#1f3b28', lit: '#305739' },
        { yOff: -33, w: 32, h: 29, col: '#284c32', lit: '#3f6e46' },
        { yOff: -53, w: 23, h: 27, col: '#345e3d', lit: '#528252' },
      ];
      for (const l of tiers) {
        const sw = sway * 0.5;
        ctx.fillStyle = l.col;
        ctx.beginPath();
        ctx.moveTo(sw, (l.yOff - l.h) * s);
        ctx.lineTo((l.w * 0.62) * s + sw, (l.yOff - l.h * 0.45) * s);
        ctx.lineTo(l.w * s + sw, l.yOff * s);
        ctx.lineTo((l.w * 0.35) * s + sw, (l.yOff + 4) * s);
        ctx.lineTo(sw, (l.yOff - 2) * s);
        ctx.lineTo((-l.w * 0.35) * s + sw, (l.yOff + 4) * s);
        ctx.lineTo(-l.w * s + sw, l.yOff * s);
        ctx.lineTo((-l.w * 0.62) * s + sw, (l.yOff - l.h * 0.45) * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = l.lit;
        ctx.beginPath();
        ctx.moveTo(sw, (l.yOff - l.h + 3) * s);
        ctx.lineTo((l.w - 4) * s + sw, (l.yOff - 2) * s);
        ctx.lineTo(2 * s + sw, (l.yOff - 3) * s);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (node.kind === 'sulfurDeposit') {
    // Glowing golden-yellow Tidal Sulfur Shoal crystal cluster!
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.fillStyle = '#7a6c52';
    ctx.beginPath(); ctx.ellipse(0, 2, 23 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const [cx, cy, h, col] of [[-9, 2, 22, '#d9b02b'], [6, 3, 26, '#f5d94c'], [0, -2, 30, '#fff08a']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo((cx - 7) * s, cy * s); ctx.lineTo(cx * s, (cy - h) * s); ctx.lineTo((cx + 7) * s, cy * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (node.kind === 'flintVein' || node.kind === 'bogIron' || node.kind === 'saltCluster') {
    const base = node.kind === 'flintVein' ? '#58626e' : node.kind === 'bogIron' ? '#59483f' : '#8cb6c4';
    const lit = node.kind === 'flintVein' ? '#7b8999' : node.kind === 'bogIron' ? '#7a6357' : '#b7dce8';
    const vein = node.kind === 'flintVein' ? '#d4e2f0' : node.kind === 'bogIron' ? '#d9783b' : '#f2fcff';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.moveTo(-25 * s, 7); ctx.lineTo(-18 * s, -19 * s); ctx.lineTo(2 * s, -30 * s);
    ctx.lineTo(22 * s, -15 * s); ctx.lineTo(26 * s, 7);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lit;
    ctx.beginPath(); ctx.moveTo(2 * s, -28 * s); ctx.lineTo(20 * s, -14 * s); ctx.lineTo(23 * s, 5); ctx.lineTo(4 * s, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = vein;
    ctx.beginPath(); ctx.moveTo(-5 * s, -22 * s); ctx.lineTo(11 * s, -12 * s); ctx.lineTo(4 * s, -3 * s); ctx.lineTo(-10 * s, -9 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (node.kind === 'berryBramble') {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.fillStyle = '#2d4e2c';
    ctx.beginPath(); ctx.arc(-10, -6, 14, 0, Math.PI * 2); ctx.arc(9, -8, 15, 0, Math.PI * 2); ctx.arc(0, -17, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const [bx, by] of [[-10, -8], [-2, -17], [9, -11], [4, -3], [-4, -1]]) {
      ctx.fillStyle = '#d93848'; ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff9ea8'; ctx.beginPath(); ctx.arc(bx - 1.2, by - 1.2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (node.kind === 'reedPatch' || node.kind === 'silverMoss') {
    const col = node.kind === 'reedPatch' ? '#b0bf68' : '#7dd4c6';
    const sway = Math.sin(elapsed * 2.5 + node.id) * 4;
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = INK; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(i * 6.5, 4); ctx.quadraticCurveTo(i * 7 + sway * 0.5, -15, i * 8 + sway, -30 + Math.abs(i) * 3); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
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
  ctx.save();
  ctx.translate(drop.x, drop.y + bob);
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
    ctx.fillStyle = '#d49a4c';
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  if (drop.count > 1) {
    ctx.font = '800 12px Consolas, monospace';
    ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.strokeText(`x${drop.count}`, 8, 9); ctx.fillText(`x${drop.count}`, 8, 9);
  }
  ctx.restore();
}
