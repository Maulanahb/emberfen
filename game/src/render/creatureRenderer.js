import { CREATURE_SPECS } from '../config/creatures.js';
import { INK } from './paletteAndTextures.js';

function drawTelegraph(ctx, c) {
  if (c.state === 'TELEGRAPH_LUNGE' || c.state === 'TELEGRAPH_AMBUSH') {
    const col = c.kind === 'mireStalker' ? 'rgba(104, 238, 255, 0.34)' : 'rgba(235, 68, 54, 0.36)';
    const edge = c.kind === 'mireStalker' ? '#7cf2ff' : '#ff6b57';
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.telegraphAngle);
    ctx.fillStyle = col; ctx.strokeStyle = edge; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 132, -0.30, 0.30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(74, -14); ctx.lineTo(94, 0); ctx.lineTo(74, 14); ctx.stroke();
    ctx.restore();
  } else if (c.state === 'TELEGRAPH_CHARGE') {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.telegraphAngle);
    ctx.fillStyle = 'rgba(235, 88, 48, 0.32)'; ctx.strokeStyle = '#ff7b47'; ctx.lineWidth = 2.6;
    ctx.setLineDash([12, 7]); ctx.beginPath(); ctx.roundRect(14, -24, 210, 48, 8); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 198, 128, 0.85)'; ctx.lineWidth = 2.6;
    for (const cx of [70, 118, 166]) {
      ctx.beginPath(); ctx.moveTo(cx - 10, -11); ctx.lineTo(cx + 6, 0); ctx.lineTo(cx - 10, 11); ctx.stroke();
    }
    ctx.restore();
  } else if (c.state === 'TELEGRAPH_FROST_CONE') {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.telegraphAngle);
    ctx.fillStyle = 'rgba(116, 232, 255, 0.28)'; ctx.strokeStyle = '#8ef5ff'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 225, -0.46, 0.46); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(0, 0, 145, -0.44, 0.44); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
}

export function renderCreature(ctx, state, c) {
  const spec = CREATURE_SPECS[c.kind];
  drawTelegraph(ctx, c);

  if (c.kind === 'frostLeviathan') {
    const segs = c.segments ?? [{ x: c.x, y: c.y }];
    const cracked = (c.carapaceCrackedSec ?? 0) > 0;
    for (let i = segs.length - 1; i >= 1; i--) {
      const seg = segs[i];
      const sr = Math.max(10, 26 - i * 2.1);
      ctx.save(); ctx.translate(seg.x, seg.y);
      // Cold glacier aura around armored coils
      ctx.fillStyle = cracked ? 'rgba(255, 164, 68, 0.20)' : 'rgba(120, 232, 255, 0.18)';
      ctx.beginPath(); ctx.arc(0, -6, sr + 8, 0, Math.PI * 2); ctx.fill();
      // Beveled armored frost-plate ring + icy dorsal rim sheen
      const sGrad = ctx.createRadialGradient(-4, -12, 3, 0, -6, sr);
      sGrad.addColorStop(0, cracked ? '#4c7b91' : '#5bb2cf');
      sGrad.addColorStop(0.55, i % 2 === 0 ? '#1d526e' : '#2c7191');
      sGrad.addColorStop(1, '#123447');
      ctx.fillStyle = sGrad;
      ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.arc(0, -6, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = cracked ? 'rgba(255, 198, 96, 0.72)' : 'rgba(196, 250, 255, 0.62)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -6, sr - 2.2, -2.2, -0.35); ctx.stroke();
      if (cracked) {
        ctx.strokeStyle = '#ffbe52'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-sr * 0.6, -8); ctx.lineTo(0, -3); ctx.lineTo(sr * 0.55, -10); ctx.stroke();
      }
      ctx.fillStyle = cracked ? '#ffc266' : '#aef8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-6, -sr + 1); ctx.lineTo(0, -sr - 16); ctx.lineTo(6, -sr + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.facing);
    ctx.fillStyle = c.hurtFlash > 0 ? '#ffb5a8' : '#1b4a63';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-24, -22); ctx.lineTo(14, -26); ctx.lineTo(38, -10); ctx.lineTo(38, 10); ctx.lineTo(14, 26); ctx.lineTo(-24, 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (cracked) {
      ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(4, 0); ctx.lineTo(18, -9); ctx.moveTo(4, 0); ctx.lineTo(15, 11); ctx.stroke();
    }
    ctx.fillStyle = '#b4f8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, -24); ctx.lineTo(-28, -46); ctx.lineTo(8, -18);
    ctx.moveTo(-6, 24); ctx.lineTo(-28, 46); ctx.lineTo(8, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = cracked ? '#ffe078' : '#9efffa';
    ctx.beginPath(); ctx.arc(20, -10, 4.2, 0, Math.PI * 2); ctx.arc(20, 10, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  const flip = Math.cos(c.facing) < 0 ? -1 : 1;
  const bounce = Math.sin(c.animPhase * 2) * 2.8;
  ctx.save(); ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(10, 8, 6, 0.38)';
  ctx.beginPath(); ctx.ellipse(0, 13, c.kind === 'briarBoar' ? 28 : 22, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(1.22, 1.22); ctx.strokeStyle = INK; ctx.lineWidth = 2.1;

  if (c.kind === 'ashWolf') {
    ctx.save(); ctx.scale(flip, 1);
    ctx.fillStyle = '#3f454a';
    ctx.fillRect(-16, 0, 5.5, 12); ctx.strokeRect(-16, 0, 5.5, 12);
    ctx.fillRect(8, 0, 5.5, 12); ctx.strokeRect(8, 0, 5.5, 12);
    // Shaggy plumed tail & gradient-shaded lupine torso
    ctx.beginPath(); ctx.moveTo(-20, -9 + bounce); ctx.quadraticCurveTo(-34, -22 + bounce, -39, -15 + bounce); ctx.lineTo(-29, -2 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    const wGrad = ctx.createLinearGradient(-22, -18, 20, 4);
    wGrad.addColorStop(0, '#414a52'); wGrad.addColorStop(0.65, '#5d6770'); wGrad.addColorStop(1, '#818c96');
    ctx.fillStyle = c.hurtFlash > 0 ? '#f07167' : wGrad;
    ctx.beginPath(); ctx.ellipse(-2, -7 + bounce, 23, 12, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Jagged shoulder ruff hackles
    ctx.fillStyle = '#8b959e';
    ctx.beginPath(); ctx.moveTo(2, -19 + bounce); ctx.lineTo(9, -25 + bounce); ctx.lineTo(13, -18 + bounce); ctx.lineTo(19, -12 + bounce); ctx.lineTo(10, -2 + bounce); ctx.lineTo(1, -9 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.hurtFlash > 0 ? '#f59890' : '#737d87';
    ctx.beginPath(); ctx.moveTo(11, -18 + bounce); ctx.lineTo(15, -31 + bounce); ctx.lineTo(21, -18 + bounce); ctx.lineTo(35, -10 + bounce); ctx.lineTo(23, -1 + bounce); ctx.lineTo(9, -6 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5e6'; ctx.beginPath(); ctx.moveTo(27, -7 + bounce); ctx.lineTo(29, -1.5 + bounce); ctx.lineTo(31, -7 + bounce); ctx.fill();
    ctx.fillStyle = spec.eyeColor; ctx.beginPath(); ctx.arc(21, -13 + bounce, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (c.kind === 'briarBoar') {
    ctx.save(); ctx.scale(flip, 1);
    ctx.fillStyle = '#2d211b';
    ctx.fillRect(-16, 3, 7, 10); ctx.strokeRect(-16, 3, 7, 10);
    ctx.fillRect(9, 3, 7, 10); ctx.strokeRect(9, 3, 7, 10);
    const bGrad = ctx.createLinearGradient(-26, -26, 22, 6);
    bGrad.addColorStop(0, '#452e23'); bGrad.addColorStop(0.6, '#654738'); bGrad.addColorStop(1, '#8c6551');
    ctx.fillStyle = c.hurtFlash > 0 ? '#f07167' : bGrad;
    ctx.beginPath(); ctx.ellipse(-2, -11 + bounce, 28, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7d5b49'; ctx.beginPath(); ctx.ellipse(7, -15 + bounce, 14, 9, 0.2, 0, Math.PI * 2); ctx.fill();
    // Tangled bramble-thorn dorsal crest
    ctx.fillStyle = '#33241c';
    ctx.beginPath(); ctx.moveTo(-25, -20 + bounce); ctx.lineTo(-15, -35 + bounce); ctx.lineTo(-6, -24 + bounce); ctx.lineTo(4, -37 + bounce); ctx.lineTo(16, -23 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5ecd4';
    ctx.beginPath(); ctx.moveTo(22, -7 + bounce); ctx.quadraticCurveTo(37, -8 + bounce, 36, -22 + bounce); ctx.lineTo(29, -15 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.eyeColor; ctx.beginPath(); ctx.arc(18, -15 + bounce, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (c.kind === 'mireStalker') {
    const hover = Math.sin(state.elapsed * 3.5 + c.id) * 4;
    ctx.fillStyle = c.hurtFlash > 0 ? '#9cf5ff' : '#121e27';
    ctx.beginPath(); ctx.moveTo(-19, 10); ctx.quadraticCurveTo(-21, -22 + hover, -11, -46 + hover); ctx.lineTo(11, -46 + hover); ctx.quadraticCurveTo(21, -22 + hover, 19, 10); ctx.lineTo(9, 1); ctx.lineTo(0, 11); ctx.lineTo(-9, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Glowing phantom rib-core
    ctx.strokeStyle = 'rgba(116, 240, 255, 0.52)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, -18 + hover); ctx.lineTo(6, -18 + hover); ctx.moveTo(-5, -12 + hover); ctx.lineTo(5, -12 + hover); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
    ctx.fillStyle = '#d0dde0';
    ctx.beginPath(); ctx.moveTo(-8, -42 + hover); ctx.lineTo(8, -42 + hover); ctx.lineTo(5, -28 + hover); ctx.lineTo(0, -24 + hover); ctx.lineTo(-5, -28 + hover); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Forked frosted stag antlers
    ctx.strokeStyle = '#bde0e8'; ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-7, -45 + hover); ctx.lineTo(-22, -66 + hover); ctx.moveTo(-14, -55 + hover); ctx.lineTo(-10, -67 + hover);
    ctx.moveTo(7, -45 + hover); ctx.lineTo(22, -66 + hover); ctx.moveTo(14, -55 + hover); ctx.lineTo(10, -67 + hover);
    ctx.stroke();
    ctx.fillStyle = '#80f6ff'; ctx.beginPath(); ctx.arc(-4.2, -36 + hover, 3.0, 0, Math.PI * 2); ctx.arc(4.2, -36 + hover, 3.0, 0, Math.PI * 2); ctx.fill();
  } else if (c.kind === 'cinderMoth') {
    const flap = Math.sin(state.elapsed * 26 + c.id) * 8;
    ctx.fillStyle = '#e86f2a';
    ctx.beginPath(); ctx.ellipse(-11, -24 + flap * 0.4, 13, 7.5, -0.35, 0, Math.PI * 2); ctx.ellipse(11, -24 - flap * 0.4, 13, 7.5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe580'; ctx.beginPath(); ctx.arc(0, -24, 5.5, 0, Math.PI * 2); ctx.fill();
  }

  if (c.snareTimer > 0) {
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 5, 24, 12, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (c.hp < c.maxHp) {
    ctx.fillStyle = 'rgba(15, 11, 9, 0.88)'; ctx.fillRect(-20, 16, 40, 5);
    ctx.fillStyle = '#e04f3e'; ctx.fillRect(-19, 17, 38 * Math.max(0, c.hp / c.maxHp), 3);
  }
  ctx.restore();
}
