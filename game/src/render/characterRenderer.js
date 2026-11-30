import { INK } from './paletteAndTextures.js';

export function renderCharacter(ctx, state) {
  const p = state.player;
  const activeSlot = state.inventory.hotbar[p.activeSlot];
  const held = activeSlot ? activeSlot.item : 'hatchet';
  const bob = Math.sin(p.stepPhase * 2) * 3.0;
  const flip = Math.cos(p.facing) < 0 ? -1 : 1;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.18, 1.18);

  if (p.dodgeTimer > 0) {
    ctx.fillStyle = 'rgba(235, 217, 183, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-p.dodgeDirX * 16, -p.dodgeDirY * 16 - 8, 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 12, 14, 0.46)';
  ctx.beginPath(); ctx.ellipse(0, 12, 20, 8.5, 0, 0, Math.PI * 2); ctx.fill();

  // Boots
  const stride = Math.sin(p.stepPhase * 2) * 5;
  ctx.fillStyle = '#3d2719';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-10, 2 + stride * 0.4, 8, 11, 3);
  ctx.roundRect(2, 2 - stride * 0.4, 8, 11, 3);
  ctx.fill(); ctx.stroke();

  // Layered waxed forest cloak with sunlit/firelit trim
  ctx.fillStyle = p.hurtFlash > 0 ? '#e35d52' : '#2a5646';
  ctx.beginPath();
  ctx.moveTo(-17, 5 + bob * 0.4);
  ctx.lineTo(-13, -23 + bob);
  ctx.lineTo(13, -23 + bob);
  ctx.lineTo(17, 5 + bob * 0.4);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Cloak shadow fold & warm firelight rim highlight
  ctx.fillStyle = 'rgba(16, 36, 30, 0.42)';
  ctx.beginPath();
  ctx.moveTo(-16, 4 + bob * 0.4); ctx.lineTo(-11, -22 + bob); ctx.lineTo(-2, -22 + bob); ctx.lineTo(-5, 4 + bob * 0.4);
  ctx.closePath(); ctx.fill();
  if (p.nearHearth || held === 'torch') {
    ctx.strokeStyle = 'rgba(255, 204, 110, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(12, -22 + bob); ctx.lineTo(16, 4 + bob * 0.4); ctx.stroke();
  }

  // Ochre wool shoulder mantle & billowing dual-tail scarf
  const scarfWave = Math.sin(state.elapsed * 7 + p.stepPhase) * 4.5;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.fillStyle = '#d48d3b';
  ctx.beginPath();
  ctx.moveTo(-15, -18 + bob);
  ctx.quadraticCurveTo(0, -9 + bob, 15, -18 + bob);
  ctx.lineTo(12, -27 + bob);
  ctx.lineTo(-12, -27 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-9 * flip, -20 + bob);
  ctx.quadraticCurveTo(-22 * flip, -16 + scarfWave, -28 * flip, -6 + scarfWave);
  ctx.lineTo(-20 * flip, -3 + scarfWave);
  ctx.quadraticCurveTo(-14 * flip, -12, -7 * flip, -15 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Leather foraging satchel & brass buckle
  ctx.fillStyle = '#7d4b26';
  ctx.beginPath(); ctx.roundRect(-15 * flip - 4, -9 + bob * 0.5, 11, 13, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0c869';
  ctx.fillRect(-15 * flip, -4 + bob * 0.5, 3, 3);

  // Hooded head & warm expressive 3/4 face (two clear eyes under shadowed hood rim!)
  ctx.fillStyle = '#23473a';
  ctx.beginPath(); ctx.arc(0, -32 + bob, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Hood opening + face
  ctx.fillStyle = '#f2d2b3';
  ctx.beginPath(); ctx.ellipse(2.5 * flip, -30.5 + bob, 8.2, 7.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Shadowed hood brow rim arching cleanly over forehead
  ctx.fillStyle = '#1b382d';
  ctx.beginPath();
  ctx.arc(0, -33 + bob, 13, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(2 * flip, -35 + bob, -12, -31 + bob);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Two clear expressive eyes looking toward aim direction
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0.8 * flip, -30.5 + bob, 1.65, 0, Math.PI * 2);
  ctx.arc(6.2 * flip, -30.5 + bob, 1.65, 0, Math.PI * 2);
  ctx.fill();
  // Subtle eye glint & rosy cold-weather cheeks
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0.4 * flip, -31.1 + bob, 0.55, 0, Math.PI * 2);
  ctx.arc(5.8 * flip, -31.1 + bob, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(218, 114, 96, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-1.2 * flip, -27.5 + bob, 2.2, 1.2, 0, 0, Math.PI * 2);
  ctx.ellipse(7.5 * flip, -27.5 + bob, 2.0, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Held survival gear angled toward aim cursor
  ctx.save();
  ctx.translate(6 * flip, -14 + bob);
  const swingKick = p.attackTimer > 0 ? Math.sin((p.attackTimer / 0.24) * Math.PI) * 1.18 : 0;
  ctx.rotate(p.facing + swingKick * flip);

  if (held === 'spear') {
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(38, 0); ctx.stroke();
    ctx.strokeStyle = '#9e683b'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.fillStyle = '#e1ebf5'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(35, -5.5); ctx.lineTo(52, 0); ctx.lineTo(35, 5.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (held === 'torch') {
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeStyle = '#804f29'; ctx.lineWidth = 3.4; ctx.stroke();
    const f = 9 + Math.sin(state.elapsed * 22) * 2.5;
    ctx.fillStyle = '#ff861f'; ctx.beginPath(); ctx.arc(26, 0, f, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff28a'; ctx.beginPath(); ctx.arc(26, 0, f * 0.55, 0, Math.PI * 2); ctx.fill();
  } else if (held === 'lantern') {
    ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 2.6;
    ctx.strokeRect(14, -8, 14, 16);
    ctx.fillStyle = '#84f2ff'; ctx.fillRect(16, -6, 10, 12);
    ctx.fillStyle = 'rgba(124, 240, 255, 0.36)';
    ctx.beginPath(); ctx.arc(21, 0, 17, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeStyle = '#8f5c34'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c4cfd9'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(16, -3); ctx.lineTo(27, -12); ctx.lineTo(29, 2); ctx.lineTo(17, 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  if (p.stamina < 95) {
    ctx.beginPath();
    ctx.arc(0, 12, 22, 0.15 * Math.PI, (0.15 + 0.7 * (p.stamina / 100)) * Math.PI);
    ctx.strokeStyle = '#8ce08e';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}
