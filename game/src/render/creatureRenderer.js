import { CREATURE_SPECS } from '../config/creatures.js';
import { INK, SOFT_INK } from './paletteAndTextures.js';

function drawTelegraph(ctx, c) {
  if (c.state === 'TELEGRAPH_LUNGE' || c.state === 'TELEGRAPH_AMBUSH') {
    const isStalker = c.kind === 'mireStalker';
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.telegraphAngle);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 128);
    g.addColorStop(0, isStalker ? 'rgba(104, 238, 255, 0.34)' : 'rgba(235, 76, 48, 0.34)');
    g.addColorStop(0.68, isStalker ? 'rgba(104, 238, 255, 0.14)' : 'rgba(220, 62, 42, 0.14)');
    g.addColorStop(1, 'rgba(220, 62, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 128, -0.26, 0.26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = isStalker ? 'rgba(130, 244, 255, 0.85)' : 'rgba(255, 118, 76, 0.84)';
    ctx.lineWidth = 2.0; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(118, -28); ctx.moveTo(14, 4); ctx.lineTo(118, 28); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = isStalker ? '#96f6ff' : '#ffb078'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(64, -13); ctx.lineTo(82, 0); ctx.lineTo(64, 13); ctx.moveTo(82, -11); ctx.lineTo(98, 0); ctx.lineTo(82, 11); ctx.stroke();
    ctx.restore();
  } else if (c.state === 'TELEGRAPH_CHARGE') {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.telegraphAngle);
    ctx.fillStyle = 'rgba(235, 88, 48, 0.30)'; ctx.strokeStyle = '#ff7b47'; ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 7]); ctx.beginPath(); ctx.roundRect(14, -24, 210, 48, 8); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 198, 128, 0.85)'; ctx.lineWidth = 2.5;
    for (const cx of [70, 118, 166]) {
      ctx.beginPath(); ctx.moveTo(cx - 10, -11); ctx.lineTo(cx + 6, 0); ctx.lineTo(cx - 10, 11); ctx.stroke();
    }
    ctx.restore();
  } else if (c.state === 'TELEGRAPH_FROST_CONE') {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.telegraphAngle);
    const fg = ctx.createRadialGradient(0, 0, 18, 0, 0, 215);
    fg.addColorStop(0, 'rgba(92, 220, 255, 0.34)');
    fg.addColorStop(0.62, 'rgba(72, 194, 246, 0.14)');
    fg.addColorStop(1, 'rgba(72, 194, 246, 0.02)');
    ctx.fillStyle = fg; ctx.strokeStyle = 'rgba(136, 240, 255, 0.78)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 215, -0.42, 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(176, 248, 255, 0.72)'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(0, 0, 138, -0.40, 0.40); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
}

export function renderCreature(ctx, state, c) {
  const spec = CREATURE_SPECS[c.kind];
  drawTelegraph(ctx, c);

  if (c.kind === 'frostLeviathan') {
    // Articulated 8-segment Rime-Carapace Leviathan (faceted hex glacier armor plates + horned dragon-serpent jaws!)
    const segs = c.segments ?? [{ x: c.x, y: c.y }];
    const cracked = (c.carapaceCrackedSec ?? 0) > 0;
    for (let i = segs.length - 1; i >= 1; i--) {
      const seg = segs[i];
      const prev = segs[i - 1];
      const segAng = Math.atan2(prev.y - seg.y, prev.x - seg.x);
      const sr = Math.max(10, 27 - i * 2.1);
      ctx.save(); ctx.translate(seg.x, seg.y); ctx.rotate(segAng);
      ctx.fillStyle = cracked ? 'rgba(255, 146, 56, 0.20)' : 'rgba(114, 230, 255, 0.18)';
      ctx.beginPath(); ctx.ellipse(0, 0, sr + 10, sr + 7, 0, 0, Math.PI * 2); ctx.fill();

      // Faceted hexagonal glacier carapace shell
      const sGrad = ctx.createLinearGradient(-sr, -sr, sr, sr);
      sGrad.addColorStop(0, cracked ? '#4c758a' : '#58b4d1');
      sGrad.addColorStop(0.55, i % 2 === 0 ? '#1d526e' : '#2c7191');
      sGrad.addColorStop(1, '#102f40');
      ctx.fillStyle = sGrad; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sr * 1.1, 0); ctx.lineTo(sr * 0.4, -sr * 0.96); ctx.lineTo(-sr * 0.65, -sr * 0.82);
      ctx.lineTo(-sr * 1.05, 0); ctx.lineTo(-sr * 0.65, sr * 0.82); ctx.lineTo(sr * 0.4, sr * 0.96);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Shimmering dorsal frost ridge + glowing molten magma fissures when cracked!
      ctx.strokeStyle = cracked ? '#ffbe52' : 'rgba(198, 250, 255, 0.68)'; ctx.lineWidth = cracked ? 2.4 : 1.7;
      ctx.beginPath(); ctx.moveTo(-sr * 0.6, -sr * 0.45); ctx.lineTo(sr * 0.15, 0); ctx.lineTo(sr * 0.6, -sr * 0.35); ctx.stroke();

      // Swept crystalline dorsal ice spike
      ctx.fillStyle = cracked ? '#ffc46b' : '#b8f9ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(sr * 0.2, -sr * 0.4); ctx.lineTo(-sr * 0.55, -sr * 1.45); ctx.lineTo(-sr * 0.45, -sr * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Articulated Horned Serpent Skull & Jagged Ice Fangs
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.facing);
    const hGrad = ctx.createLinearGradient(-24, -26, 38, 26);
    hGrad.addColorStop(0, '#13394f'); hGrad.addColorStop(0.6, '#235c7a'); hGrad.addColorStop(1, '#4ca1bd');
    ctx.fillStyle = c.hurtFlash > 0 ? '#ffb5a8' : hGrad;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-26, -20); ctx.lineTo(6, -27); ctx.lineTo(36, -13); ctx.lineTo(44, -4);
    ctx.lineTo(32, 0); ctx.lineTo(44, 4); ctx.lineTo(36, 13); ctx.lineTo(6, 27); ctx.lineTo(-26, 20);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Glacial fangs
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath(); ctx.moveTo(30, -10); ctx.lineTo(39, -6); ctx.lineTo(31, -4); ctx.moveTo(30, 10); ctx.lineTo(39, 6); ctx.lineTo(31, 4); ctx.fill();
    if (cracked) {
      ctx.strokeStyle = '#ffbe4f'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(4, 0); ctx.lineTo(20, -10); ctx.moveTo(4, 0); ctx.lineTo(18, 12); ctx.stroke();
    }
    // Swept glacier crown horns
    ctx.fillStyle = '#baf9ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -22); ctx.quadraticCurveTo(-18, -36, -34, -46); ctx.quadraticCurveTo(-14, -26, 10, -16); ctx.closePath();
    ctx.moveTo(-4, 22); ctx.quadraticCurveTo(-18, 36, -34, 46); ctx.quadraticCurveTo(-14, 26, 10, 16); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = cracked ? '#ffe078' : '#9efffa';
    ctx.beginPath(); ctx.arc(20, -10, 4.3, 0, Math.PI * 2); ctx.arc(20, 10, 4.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  const flip = Math.cos(c.facing) < 0 ? -1 : 1;
  const bounce = Math.sin(c.animPhase * 2) * 2.5;
  ctx.save(); ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(12, 10, 8, 0.36)';
  ctx.beginPath(); ctx.ellipse(0, 13, c.kind === 'briarBoar' ? 28 : 24, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(1.22, 1.22); ctx.strokeStyle = INK; ctx.lineWidth = 1.9;

  if (c.kind === 'ashWolf') {
    // Articulated Prowling Ash-Wolf (tapered muscular torso, bent running legs, ragged hackles & snarling jaw!)
    ctx.save(); ctx.scale(flip, 1);
    const stride = Math.sin(c.animPhase * 3.5) * 4;
    // Far-side bent predator legs
    ctx.fillStyle = '#33393e';
    ctx.beginPath(); ctx.moveTo(-16, -2 + bounce); ctx.lineTo(-22 - stride, 5); ctx.lineTo(-18 - stride, 13); ctx.lineTo(-14 - stride, 13); ctx.lineTo(-15, 4); ctx.lineTo(-10, -2 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -3 + bounce); ctx.lineTo(10 + stride, 5); ctx.lineTo(8 + stride, 13); ctx.lineTo(12 + stride, 13); ctx.lineTo(14 + stride, 4); ctx.lineTo(11, -3 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Bushy jagged predator tail
    ctx.fillStyle = '#474f57';
    ctx.beginPath(); ctx.moveTo(-19, -9 + bounce); ctx.quadraticCurveTo(-32, -21 + bounce, -41, -13 + bounce); ctx.lineTo(-34, -8 + bounce); ctx.lineTo(-37, -3 + bounce); ctx.quadraticCurveTo(-26, -1, -18, -3 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Tapered muscular wolf torso (broad chest, tucked flank)
    const wGrad = ctx.createLinearGradient(-22, -20, 20, 4);
    wGrad.addColorStop(0, '#3e474f'); wGrad.addColorStop(0.58, '#5f6973'); wGrad.addColorStop(1, '#87929c');
    ctx.fillStyle = c.hurtFlash > 0 ? '#f07167' : wGrad;
    ctx.beginPath();
    ctx.moveTo(-21, -8 + bounce);
    ctx.quadraticCurveTo(-12, -17 + bounce, 6, -18 + bounce);
    ctx.quadraticCurveTo(18, -16 + bounce, 18, -4 + bounce);
    ctx.quadraticCurveTo(10, 4 + bounce, -2, 0 + bounce);
    ctx.quadraticCurveTo(-14, 2 + bounce, -21, -8 + bounce);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Near-side articulated legs with claws
    ctx.fillStyle = '#525b63';
    ctx.beginPath(); ctx.moveTo(-15, -2 + bounce); ctx.lineTo(-17 + stride, 5); ctx.lineTo(-13 + stride, 13.5); ctx.lineTo(-8 + stride, 13.5); ctx.lineTo(-11 + stride, 5); ctx.lineTo(-9, -1 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -3 + bounce); ctx.lineTo(12 - stride, 6); ctx.lineTo(14 - stride, 13.5); ctx.lineTo(19 - stride, 13.5); ctx.lineTo(16 - stride, 5); ctx.lineTo(14, -3 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Bristling silver-ash shoulder hackles
    ctx.fillStyle = '#9aa4ad';
    ctx.beginPath(); ctx.moveTo(0, -18 + bounce); ctx.lineTo(7, -26 + bounce); ctx.lineTo(12, -19 + bounce); ctx.lineTo(17, -23 + bounce); ctx.lineTo(20, -11 + bounce); ctx.lineTo(9, -3 + bounce); ctx.lineTo(0, -10 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Sculpted angular lupine head, laid-back ears & snarling fanged muzzle
    ctx.fillStyle = c.hurtFlash > 0 ? '#f59890' : '#737e88';
    ctx.beginPath();
    ctx.moveTo(10, -18 + bounce); ctx.lineTo(13, -31 + bounce); ctx.lineTo(19, -20 + bounce);
    ctx.lineTo(25, -25 + bounce); ctx.lineTo(24, -17 + bounce);
    ctx.lineTo(36, -11 + bounce); ctx.lineTo(34, -5.5 + bounce); ctx.lineTo(25, -6 + bounce);
    ctx.lineTo(29, -2 + bounce); ctx.lineTo(19, -1 + bounce); ctx.lineTo(9, -7 + bounce);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff5e6';
    ctx.beginPath(); ctx.moveTo(27, -6.5 + bounce); ctx.lineTo(29, -1.5 + bounce); ctx.lineTo(31, -6.5 + bounce); ctx.fill();
    ctx.fillStyle = spec.eyeColor; ctx.beginPath(); ctx.arc(21.5, -13.5 + bounce, 3.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (c.kind === 'briarBoar') {
    // Articulated Armored Briar Boar (hunched silhouette, cloven trotters, thorny bramble spine & sweeping ivory tusks!)
    ctx.save(); ctx.scale(flip, 1);
    const stride = Math.sin(c.animPhase * 3.5) * 3.5;
    // Articulated cloven legs
    ctx.fillStyle = '#2b2019';
    ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-20 - stride, 12); ctx.lineTo(-13 - stride, 13); ctx.lineTo(-11, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 1); ctx.lineTo(12 + stride, 13); ctx.lineTo(19 + stride, 13); ctx.lineTo(15, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d2c23';
    ctx.beginPath(); ctx.moveTo(-13, 1); ctx.lineTo(-14 + stride, 13.5); ctx.lineTo(-7 + stride, 13.5); ctx.lineTo(-6, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 1); ctx.lineTo(14 - stride, 13.5); ctx.lineTo(21 - stride, 13.5); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Hunched muscular bristle-back body (wider shoulders tapering to rump)
    const bGrad = ctx.createLinearGradient(-26, -28, 26, 6);
    bGrad.addColorStop(0, '#422b20'); bGrad.addColorStop(0.55, '#694a3a'); bGrad.addColorStop(1, '#916a54');
    ctx.fillStyle = c.hurtFlash > 0 ? '#f07167' : bGrad;
    ctx.beginPath();
    ctx.moveTo(-26, -6 + bounce);
    ctx.quadraticCurveTo(-24, -22 + bounce, -4, -27 + bounce);
    ctx.quadraticCurveTo(16, -30 + bounce, 26, -15 + bounce);
    ctx.lineTo(29, -5 + bounce);
    ctx.quadraticCurveTo(16, 6 + bounce, -4, 4 + bounce);
    ctx.quadraticCurveTo(-22, 5 + bounce, -26, -6 + bounce);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Bristle shoulder plates & tangled bramble-thorn dorsal ridge
    ctx.strokeStyle = SOFT_INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(6, -12 + bounce, 12, -1.2, 0.9); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.fillStyle = '#31221a';
    ctx.beginPath(); ctx.moveTo(-23, -18 + bounce); ctx.lineTo(-14, -34 + bounce); ctx.lineTo(-6, -24 + bounce); ctx.lineTo(4, -37 + bounce); ctx.lineTo(16, -24 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Sweeping ivory war-tusk & fierce eye
    ctx.fillStyle = '#f7eed8';
    ctx.beginPath(); ctx.moveTo(22, -6 + bounce); ctx.quadraticCurveTo(38, -7 + bounce, 37, -23 + bounce); ctx.lineTo(30, -15 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.eyeColor; ctx.beginPath(); ctx.arc(19, -16 + bounce, 3.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (c.kind === 'mireStalker') {
    const hover = Math.sin(state.elapsed * 3.5 + c.id) * 4;
    const mGrad = ctx.createLinearGradient(0, -46, 0, 12);
    mGrad.addColorStop(0, '#0e1921'); mGrad.addColorStop(0.65, '#172833'); mGrad.addColorStop(1, '#263e4a');
    ctx.fillStyle = c.hurtFlash > 0 ? '#9cf5ff' : mGrad;
    ctx.beginPath(); ctx.moveTo(-20, 10); ctx.quadraticCurveTo(-22, -22 + hover, -11, -46 + hover); ctx.lineTo(11, -46 + hover); ctx.quadraticCurveTo(22, -22 + hover, 20, 10); ctx.lineTo(9, 1); ctx.lineTo(0, 12); ctx.lineTo(-9, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(116, 240, 255, 0.56)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, -18 + hover); ctx.lineTo(6, -18 + hover); ctx.moveTo(-5, -12 + hover); ctx.lineTo(5, -12 + hover); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.fillStyle = '#d4e1e4';
    ctx.beginPath(); ctx.moveTo(-8, -42 + hover); ctx.lineTo(8, -42 + hover); ctx.lineTo(5, -28 + hover); ctx.lineTo(0, -24 + hover); ctx.lineTo(-5, -28 + hover); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c4e6ee'; ctx.lineWidth = 3.0;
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
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(0, 5, 24, 12, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (c.hp < c.maxHp) {
    ctx.fillStyle = 'rgba(15, 11, 9, 0.88)'; ctx.fillRect(-20, 16, 40, 5);
    ctx.fillStyle = '#e04f3e'; ctx.fillRect(-19, 17, 38 * Math.max(0, c.hp / c.maxHp), 3);
  }
  ctx.restore();
}
