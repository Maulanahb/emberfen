import { INK } from './paletteAndTextures.js';
import { isPointSheltered } from '../world/lightingField.js';

/** Renders pulsing golden Light-Line ember tether arcs connecting Hearth -> Braziers -> Beacon! */
export function renderLightLinks(ctx, state) {
  const links = state.world.lightLinks ?? [];
  if (links.length === 0) return;
  const over = (state.world.overchargeSec ?? 0) > 0;
  ctx.save();
  for (const lk of links) {
    const mx = (lk.x1 + lk.x2) * 0.5;
    const my = (lk.y1 + lk.y2) * 0.5 - 14;
    // Soft golden tether glow
    ctx.strokeStyle = over ? 'rgba(255, 232, 128, 0.55)' : 'rgba(255, 178, 72, 0.34)';
    ctx.lineWidth = over ? 11 : 7;
    ctx.beginPath(); ctx.moveTo(lk.x1, lk.y1 - 12); ctx.quadraticCurveTo(mx, my, lk.x2, lk.y2 - 22); ctx.stroke();

    // Animated flowing ember energy dashes along tether
    ctx.strokeStyle = over ? '#fff3a8' : '#ffd26e';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -state.elapsed * (over ? 72 : 34);
    ctx.beginPath(); ctx.moveTo(lk.x1, lk.y1 - 12); ctx.quadraticCurveTo(mx, my, lk.x2, lk.y2 - 22); ctx.stroke();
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

    // Stacked firewood cordwood beside hearth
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

    if (lit) {
      const flick = Math.sin(t * 16) * 3.8;
      const fh = (24 + ratio * 24) + flick;
      ctx.fillStyle = '#f2651f'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-17, 4); ctx.quadraticCurveTo(-20, -fh * 0.58, flick * 0.6, -fh); ctx.quadraticCurveTo(20, -fh * 0.58, 17, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe56b';
      ctx.beginPath();
      ctx.moveTo(-9, 3); ctx.quadraticCurveTo(-11, -fh * 0.42, -flick * 0.4, -fh * 0.72); ctx.quadraticCurveTo(11, -fh * 0.42, 9, 3);
      ctx.closePath(); ctx.fill();
    }

    // Iron cooking tripod & simmering Stew-Kettle hung over the fire!
    ctx.strokeStyle = '#2b2f33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(0, -48); ctx.lineTo(24, 2); ctx.stroke();
    ctx.fillStyle = '#2f353b'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -24, 9.5, 0, Math.PI); ctx.lineTo(-9.5, -27); ctx.lineTo(9.5, -27); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (lit) {
      ctx.fillStyle = 'rgba(240, 232, 210, 0.42)';
      ctx.beginPath(); ctx.arc(Math.sin(t * 3) * 4, -36 - (t * 14 % 14), 4.5, 0, Math.PI * 2); ctx.fill();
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
  } else if (s.type === 'brazier') {
    // Tall Wrought-Iron Pitch Brazier Relay Pylon!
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
      // Crystalline ice crust when frozen by Leviathan!
      ctx.fillStyle = 'rgba(136, 234, 255, 0.82)';
      ctx.beginPath(); ctx.moveTo(-18, -34); ctx.lineTo(-6, -54); ctx.lineTo(8, -48); ctx.lineTo(18, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (lit) {
      const f = 18 + Math.sin(t * 18 + s.id) * 3.5;
      ctx.fillStyle = '#ff8a24';
      ctx.beginPath(); ctx.moveTo(-12, -34); ctx.quadraticCurveTo(-14, -34 - f * 0.6, 0, -34 - f); ctx.quadraticCurveTo(14, -34 - f * 0.6, 12, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff08a';
      ctx.beginPath(); ctx.arc(0, -40, 5.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s.type === 'shelter') {
    ctx.fillStyle = 'rgba(104, 82, 54, 0.28)';
    ctx.beginPath(); ctx.ellipse(0, 14, 72, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4426'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.fillRect(-52, -26, 9, 44); ctx.strokeRect(-52, -26, 9, 44);
    ctx.fillRect(43, -26, 9, 44); ctx.strokeRect(43, -26, 9, 44);
    ctx.fillStyle = '#5c4128';
    ctx.beginPath(); ctx.moveTo(-48, 2); ctx.lineTo(0, -34); ctx.lineTo(48, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a38252';
    ctx.beginPath();
    ctx.moveTo(-64, -10); ctx.lineTo(0, -60); ctx.lineTo(64, -10);
    ctx.lineTo(50, 2); ctx.lineTo(0, -36); ctx.lineTo(-50, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5c4428'; ctx.lineWidth = 1.8;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * 13, -26 + Math.abs(i) * 4); ctx.lineTo(i * 17, -10 + Math.abs(i) * 2); ctx.stroke();
    }
  } else if (s.type === 'palisade') {
    for (let i = -1.5; i <= 1.5; i += 1) {
      const sx = i * 12;
      ctx.fillStyle = i % 2 === 0 ? '#91623b' : '#7d522f';
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx - 5.5, 11); ctx.lineTo(sx - 5.5, -20); ctx.lineTo(sx, -33); ctx.lineTo(sx + 5.5, -20); ctx.lineTo(sx + 5.5, 11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0be8d';
      ctx.beginPath(); ctx.moveTo(sx - 3, -21); ctx.lineTo(sx, -31); ctx.lineTo(sx + 3, -21); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#59391f'; ctx.fillRect(-25, -8, 50, 7); ctx.strokeRect(-25, -8, 50, 7);
    if (s.hp < s.maxHp) {
      ctx.fillStyle = 'rgba(16, 12, 10, 0.85)'; ctx.fillRect(-22, 15, 44, 5);
      ctx.fillStyle = '#e08d4a'; ctx.fillRect(-21, 16, 42 * (s.hp / s.maxHp), 3);
    }
  } else if (s.type === 'snare') {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.fillStyle = '#58646e';
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#dce9f2'; ctx.lineWidth = 2.2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 6.5, -10); ctx.lineTo(i * 5, -3); ctx.moveTo(i * 6.5, 10); ctx.lineTo(i * 5, 3); ctx.stroke();
    }
    ctx.fillStyle = '#cf4840'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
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
    ctx.fillStyle = '#78776e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-36, 14); ctx.lineTo(-26, -18); ctx.lineTo(26, -18); ctx.lineTo(36, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    const towerH = 30 + s.stage * 20;
    ctx.fillStyle = '#6e4727';
    ctx.fillRect(-18, -18 - towerH, 8, towerH); ctx.strokeRect(-18, -18 - towerH, 8, towerH);
    ctx.fillRect(10, -18 - towerH, 8, towerH); ctx.strokeRect(10, -18 - towerH, 8, towerH);
    ctx.strokeStyle = '#5c3b20'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(12, -18 - towerH + 8); ctx.moveTo(12, -18); ctx.lineTo(-12, -18 - towerH + 8); ctx.stroke();

    // Fluttering crimson-gold warden banner on watchtower!
    const wave = Math.sin(t * 6) * 4;
    ctx.fillStyle = '#b83b32'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(18, -14 - towerH); ctx.lineTo(42, -8 - towerH + wave); ctx.lineTo(34, 4 - towerH + wave); ctx.lineTo(18, 2 - towerH); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.fillStyle = '#333a40';
    ctx.beginPath(); ctx.moveTo(-25, -18 - towerH); ctx.lineTo(25, -18 - towerH); ctx.lineTo(17, -5 - towerH); ctx.lineTo(-17, -5 - towerH); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (s.stage > 0) {
      const f = 22 + s.stage * 13 + Math.sin(t * 14) * 4;
      ctx.fillStyle = '#ff9424';
      ctx.beginPath(); ctx.moveTo(-16, -18 - towerH); ctx.quadraticCurveTo(-18, -18 - towerH - f * 0.6, 0, -18 - towerH - f); ctx.quadraticCurveTo(18, -18 - towerH - f * 0.6, 16, -18 - towerH); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff59e'; ctx.beginPath(); ctx.arc(0, -25 - towerH, 8 + s.stage * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = '800 12px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe59c'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    const tag = `SIGNAL BEACON ${s.stage}/3`;
    ctx.strokeText(tag, 0, 31); ctx.fillText(tag, 0, 31);
  }
  ctx.restore();
}
