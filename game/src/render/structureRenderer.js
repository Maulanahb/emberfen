import { INK } from './paletteAndTextures.js';
import { isPointSheltered } from '../world/lightingField.js';

export function renderLightLinks(ctx, state) {
  const links = state.world.lightLinks ?? [];
  if (links.length === 0) return;
  const over = (state.world.overchargeSec ?? 0) > 0;
  ctx.save();
  for (const lk of links) {
    const mx = (lk.x1 + lk.x2) * 0.5;
    const my = (lk.y1 + lk.y2) * 0.5 - 14;
    ctx.strokeStyle = over ? 'rgba(255, 232, 128, 0.55)' : 'rgba(255, 178, 72, 0.34)';
    ctx.lineWidth = over ? 11 : 7;
    ctx.beginPath(); ctx.moveTo(lk.x1, lk.y1 - 12); ctx.quadraticCurveTo(mx, my, lk.x2, lk.y2 - 22); ctx.stroke();

    ctx.strokeStyle = over ? '#fff3a8' : '#ffd26e';
    ctx.lineWidth = 2.6; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -state.elapsed * (over ? 72 : 34);
    ctx.beginPath(); ctx.moveTo(lk.x1, lk.y1 - 12); ctx.quadraticCurveTo(mx, my, lk.x2, lk.y2 - 22); ctx.stroke();
    ctx.setLineDash([]);

    // Gliding golden relay energy beads clearly showing Hearth -> Brazier -> Beacon power transfer!
    for (let b = 0; b < 2; b++) {
      const u = ((state.elapsed * 0.42 + b * 0.5) % 1);
      const inv = 1 - u;
      const bx = inv * inv * lk.x1 + 2 * inv * u * mx + u * u * lk.x2;
      const by = inv * inv * (lk.y1 - 12) + 2 * inv * u * my + u * u * (lk.y2 - 22);
      ctx.fillStyle = 'rgba(255, 214, 98, 0.42)';
      ctx.beginPath(); ctx.arc(bx, by, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5b8';
      ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function renderStructure(ctx, state, s) {
  if (s.hp <= 0) return;
  const t = state.elapsed;
  ctx.save();
  ctx.translate(s.x, s.y);

  if (s.type === 'hearth') {
    const lit = s.fuel > 0;
    const ratio = s.fuel / 100;
    const safeR = lit ? 175 + ratio * 155 : 0;
    if (lit) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, safeR * 0.85, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 190, 96, 0.24)'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.fillStyle = '#87542d';
    ctx.beginPath(); ctx.roundRect(29, 6, 22, 8, 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(31, 0, 18, 7, 3); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lit ? '#472115' : '#29211c';
    ctx.beginPath(); ctx.ellipse(0, 4, 30, 18, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#858279' : '#6b6860';
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 25, Math.sin(a) * 15 + 3, 10, 7, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(-15, 6); ctx.lineTo(15, -5); ctx.moveTo(-13, -5); ctx.lineTo(14, 7); ctx.stroke();
    ctx.strokeStyle = '#784623'; ctx.lineWidth = 4.2; ctx.stroke();

    // Iron tripod frame behind flames + suspended cast-iron stew kettle high above coals
    ctx.strokeStyle = '#2d3238'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-25, 2); ctx.lineTo(0, -52); ctx.lineTo(25, 2); ctx.stroke();
    ctx.strokeStyle = '#474f57'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = '#2c3238'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -30, 8.5, 0, Math.PI); ctx.lineTo(-8.5, -33); ctx.lineTo(8.5, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#80917a';
    ctx.beginPath(); ctx.ellipse(0, -33, 6.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();

    if (lit) {
      const flick = Math.sin(t * 16) * 3.2;
      const fh = (21 + ratio * 15) + flick;
      ctx.fillStyle = '#f2651f'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-16, 4); ctx.quadraticCurveTo(-19, -fh * 0.56, flick * 0.5, -fh); ctx.quadraticCurveTo(19, -fh * 0.56, 16, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe56b';
      ctx.beginPath();
      ctx.moveTo(-8.5, 3); ctx.quadraticCurveTo(-10, -fh * 0.42, -flick * 0.35, -fh * 0.72); ctx.quadraticCurveTo(10, -fh * 0.42, 8.5, 3);
      ctx.closePath(); ctx.fill();

      // Billowing multi-puff hearth woodsmoke rising from kettle & embers
      for (let i = 0; i < 3; i++) {
        const lift = ((t * 18 + i * 20) % 58);
        ctx.fillStyle = `rgba(218, 214, 206, ${(1 - lift / 58) * 0.28})`;
        ctx.beginPath(); ctx.arc(Math.sin(t * 2 + i) * 7 + lift * 0.14, -52 - lift, 5.5 + lift * 0.13, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (lit) {
      const roofed = isPointSheltered(state, s.x, s.y);
      ctx.fillStyle = 'rgba(18, 13, 10, 0.88)'; ctx.fillRect(-26, 22, 52, 7);
      ctx.fillStyle = s.fuel < 25 ? '#e04f3e' : '#f5a53b'; ctx.fillRect(-25, 23, 50 * ratio, 5);
      if (roofed) {
        ctx.font = '800 10.5px Segoe UI, sans-serif'; ctx.fillStyle = '#c4f2e1';
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.textAlign = 'center';
        ctx.strokeText('ROOFED', 0, 40); ctx.fillText('ROOFED', 0, 40);
      }
    }
  } else if (s.type === 'tidalWeir') {
    // Woven Timber & Wicker Tidal Fish-Weir sluice trap spanning Shatter Creek!
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    for (let i = -3; i <= 3; i++) {
      const sx = i * 9;
      ctx.fillStyle = i % 2 === 0 ? '#7d5432' : '#694426';
      ctx.fillRect(sx - 3, -18, 6, 30); ctx.strokeRect(sx - 3, -18, 6, 30);
    }
    ctx.fillStyle = '#b08b54';
    ctx.fillRect(-32, -9, 64, 7); ctx.strokeRect(-32, -9, 64, 7);
    ctx.fillRect(-32, 2, 64, 7); ctx.strokeRect(-32, 2, 64, 7);
    // Wicker trap basket + shimmering trapped silver trout when catchReady!
    ctx.fillStyle = '#9c7844';
    ctx.beginPath(); ctx.ellipse(0, 12, 16, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (s.catchReady) {
      ctx.fillStyle = '#b4f0ff';
      ctx.beginPath(); ctx.ellipse(-4, 11, 6, 3, -0.2, 0, Math.PI * 2); ctx.ellipse(5, 13, 5.5, 2.8, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '800 10px Segoe UI, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(16, 20, 24, 0.82)'; ctx.strokeStyle = '#6ad4e6'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-44, -38, 88, 17, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a8f6ff'; ctx.fillText('WEIR CATCH [E]', 0, -26);
    }
  } else if (s.type === 'brazier') {
    const lit = s.relayLit && !(s.frozenSec > 0);
    if (lit) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 198, 92, 0.22)'; ctx.lineWidth = 1.8; ctx.setLineDash([8, 10]); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.fillStyle = '#5c422c'; ctx.fillRect(-6, -34, 12, 42); ctx.strokeRect(-6, -34, 12, 42);
    ctx.fillStyle = '#384047';
    ctx.beginPath(); ctx.moveTo(-18, -34); ctx.lineTo(18, -34); ctx.lineTo(12, -20); ctx.lineTo(-12, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (s.frozenSec > 0) {
      ctx.fillStyle = 'rgba(136, 234, 255, 0.82)';
      ctx.beginPath(); ctx.moveTo(-18, -34); ctx.lineTo(-6, -54); ctx.lineTo(8, -48); ctx.lineTo(18, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (lit) {
      const f = 18 + Math.sin(t * 18 + s.id) * 3.5;
      ctx.fillStyle = '#ff8a24';
      ctx.beginPath(); ctx.moveTo(-12, -34); ctx.quadraticCurveTo(-14, -34 - f * 0.6, 0, -34 - f); ctx.quadraticCurveTo(14, -34 - f * 0.6, 12, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff08a'; ctx.beginPath(); ctx.arc(0, -40, 5.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s.type === 'shelter') {
    ctx.fillStyle = 'rgba(104, 82, 54, 0.28)';
    ctx.beginPath(); ctx.ellipse(0, 14, 72, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#633e22'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.fillRect(-52, -26, 9, 44); ctx.strokeRect(-52, -26, 9, 44);
    ctx.fillRect(43, -26, 9, 44); ctx.strokeRect(43, -26, 9, 44);
    ctx.fillStyle = '#523821';
    ctx.beginPath(); ctx.moveTo(-48, 2); ctx.lineTo(0, -34); ctx.lineTo(48, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Split cedar shingle layered roof with sunlit-to-shaded gouache gradient & under-eave AO
    const roofGrad = ctx.createLinearGradient(-64, -10, 44, -56);
    roofGrad.addColorStop(0, '#805c34'); roofGrad.addColorStop(0.55, '#a88250'); roofGrad.addColorStop(1, '#cfa467');
    ctx.fillStyle = roofGrad;
    ctx.beginPath(); ctx.moveTo(-64, -10); ctx.lineTo(0, -60); ctx.lineTo(64, -10); ctx.lineTo(50, 2); ctx.lineTo(0, -36); ctx.lineTo(-50, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(20, 14, 9, 0.26)';
    ctx.beginPath(); ctx.moveTo(-50, 2); ctx.lineTo(0, -36); ctx.lineTo(50, 2); ctx.lineTo(44, 6); ctx.lineTo(0, -28); ctx.lineTo(-44, 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(66, 44, 24, 0.55)'; ctx.lineWidth = 1.5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * 13, -26 + Math.abs(i) * 4); ctx.lineTo(i * 17, -10 + Math.abs(i) * 2); ctx.stroke();
    }
    // Warm hanging porch lantern under shelter eave!
    ctx.fillStyle = 'rgba(255, 198, 92, 0.42)'; ctx.beginPath(); ctx.arc(-44, -8, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe588'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.fillRect(-47, -13, 6, 9); ctx.strokeRect(-47, -13, 6, 9);
  } else if (s.type === 'palisade') {
    for (let i = -1.5; i <= 1.5; i += 1) {
      const sx = i * 12;
      const pGrad = ctx.createLinearGradient(sx - 5, 0, sx + 5, 0);
      pGrad.addColorStop(0, '#694224'); pGrad.addColorStop(0.55, '#916139'); pGrad.addColorStop(1, '#ad7847');
      ctx.fillStyle = pGrad;
      ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(sx - 5.5, 11); ctx.lineTo(sx - 5.5, -20); ctx.lineTo(sx, -33); ctx.lineTo(sx + 5.5, -20); ctx.lineTo(sx + 5.5, 11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e5c593';
      ctx.beginPath(); ctx.moveTo(sx - 3, -21); ctx.lineTo(sx, -31); ctx.lineTo(sx + 3, -21); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#5c3a1f'; ctx.fillRect(-25, -8, 50, 7); ctx.strokeRect(-25, -8, 50, 7);
    // Warm firelight bounce along southern face + hemp cross-lashings
    ctx.fillStyle = 'rgba(255, 178, 76, 0.22)'; ctx.fillRect(-23, 2, 46, 8);
    ctx.strokeStyle = '#c9ae77'; ctx.lineWidth = 1.6;
    for (const lx of [-18, 18]) { ctx.beginPath(); ctx.moveTo(lx - 3, -9); ctx.lineTo(lx + 3, 0); ctx.moveTo(lx + 3, -9); ctx.lineTo(lx - 3, 0); ctx.stroke(); }
    if (s.hp < s.maxHp) {
      ctx.fillStyle = 'rgba(16, 12, 10, 0.85)'; ctx.fillRect(-22, 15, 44, 5);
      ctx.fillStyle = '#e08d4a'; ctx.fillRect(-21, 16, 42 * (s.hp / s.maxHp), 3);
    }
  } else if (s.type === 'snare') {
    // Hinged forged-iron bear-trap jaws, anchor stake chain & notched steel fangs!
    ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.fillStyle = '#474f57'; ctx.beginPath(); ctx.roundRect(-27, -3, 10, 6, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#343c42';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c2024';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6c7782'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#dce8f2';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5.2 - 1.5, -10); ctx.lineTo(i * 5.2, -5.5); ctx.lineTo(i * 5.2 + 1.5, -10);
      ctx.moveTo(i * 5.2 - 1.5, 10); ctx.lineTo(i * 5.2, 5.5); ctx.lineTo(i * 5.2 + 1.5, 10);
      ctx.fill();
    }
    ctx.fillStyle = '#854032'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (s.type === 'dryingRack') {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.fillStyle = '#784e2d';
    ctx.fillRect(-25, -30, 6.5, 40); ctx.strokeRect(-25, -30, 6.5, 40);
    ctx.fillRect(18.5, -30, 6.5, 40); ctx.strokeRect(18.5, -30, 6.5, 40);
    ctx.fillRect(-29, -28, 58, 6.5); ctx.strokeRect(-29, -28, 58, 6.5);
    for (const mx of [-11, 0, 11]) {
      ctx.fillStyle = s.meatLoaded ? '#a84231' : '#664536';
      ctx.beginPath(); ctx.roundRect(mx - 4, -21, 8, 19, 2.5); ctx.fill(); ctx.stroke();
    }
  } else if (s.type === 'beacon') {
    const towerH = 30 + s.stage * 20;
    // Crisp volumetric golden lighthouse beams at Stage 3/3 (preserves ground & character contrast!)
    if (s.stage >= 3) {
      ctx.save();
      const topY = -22 - towerH;
      const rayGrad = ctx.createRadialGradient(0, topY, 10, 0, topY, 195);
      rayGrad.addColorStop(0, 'rgba(255, 236, 146, 0.28)');
      rayGrad.addColorStop(0.55, 'rgba(255, 192, 74, 0.10)');
      rayGrad.addColorStop(1, 'rgba(255, 186, 66, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath(); ctx.arc(0, topY, 195, 0, Math.PI * 2); ctx.fill();
      for (const ang of [-0.52, 0.16, 2.52, -2.55]) {
        ctx.fillStyle = 'rgba(255, 228, 128, 0.14)';
        ctx.beginPath();
        ctx.moveTo(0, topY);
        ctx.arc(0, topY, 240, ang - 0.11, ang + 0.11);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // Stacked chiseled Nordic masonry stonework plinth (replaces flat trapezoid!)
    const stoneG = ctx.createLinearGradient(-34, -18, 34, 14);
    stoneG.addColorStop(0, '#5a5950'); stoneG.addColorStop(0.6, '#7a786d'); stoneG.addColorStop(1, '#969285');
    ctx.fillStyle = stoneG; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-36, 14); ctx.lineTo(-26, -18); ctx.lineTo(26, -18); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(36, 25, 18, 0.45)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-30, -2); ctx.lineTo(30, -2);
    ctx.moveTo(-12, -18); ctx.lineTo(-14, -2); ctx.moveTo(10, -18); ctx.lineTo(12, -2);
    ctx.moveTo(-22, -2); ctx.lineTo(-24, 14); ctx.moveTo(0, -2); ctx.lineTo(0, 14); ctx.moveTo(20, -2); ctx.lineTo(22, 14);
    ctx.stroke();
    ctx.fillStyle = 'rgba(84, 118, 64, 0.62)';
    ctx.beginPath(); ctx.ellipse(-18, 6, 11, 4.5, 0.2, 0, Math.PI * 2); ctx.ellipse(19, -12, 8, 3.5, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = s.stage >= 1 ? '#87572e' : '#6a4424';
    ctx.fillRect(-18, -18 - towerH, 8, towerH); ctx.strokeRect(-18, -18 - towerH, 8, towerH);
    ctx.fillRect(10, -18 - towerH, 8, towerH); ctx.strokeRect(10, -18 - towerH, 8, towerH);
    ctx.strokeStyle = '#57361c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(12, -18 - towerH + 8); ctx.moveTo(12, -18); ctx.lineTo(-12, -18 - towerH + 8); ctx.stroke();

    const wave = Math.sin(t * 6) * 4;
    ctx.fillStyle = '#b83b32'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(18, -14 - towerH); ctx.lineTo(44, -8 - towerH + wave); ctx.lineTo(35, 4 - towerH + wave); ctx.lineTo(18, 2 - towerH); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fillStyle = '#30373d';
    ctx.beginPath(); ctx.moveTo(-25, -18 - towerH); ctx.lineTo(25, -18 - towerH); ctx.lineTo(17, -5 - towerH); ctx.lineTo(-17, -5 - towerH); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (s.stage > 0) {
      const f = 22 + s.stage * 13 + Math.sin(t * 14) * 4;
      ctx.fillStyle = '#ff9424';
      ctx.beginPath(); ctx.moveTo(-16, -18 - towerH); ctx.quadraticCurveTo(-18, -18 - towerH - f * 0.6, 0, -18 - towerH - f); ctx.quadraticCurveTo(18, -18 - towerH - f * 0.6, 16, -18 - towerH); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff59e'; ctx.beginPath(); ctx.arc(0, -25 - towerH, 8 + s.stage * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    const tag = `SIGNAL BEACON ${s.stage}/3`;
    ctx.font = '800 11.5px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    const tw = ctx.measureText(tag).width + 16;
    ctx.fillStyle = 'rgba(22, 16, 11, 0.84)';
    ctx.strokeStyle = s.stage >= 3 ? '#ffd870' : '#9c7840';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-tw * 0.5, 19, tw, 19, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText(tag, 0, 32.5);
  }
  ctx.restore();
}
