import { INK } from './paletteAndTextures.js';

export function renderCampHound(ctx, state) {
  const dog = state.companion;
  if (!dog) return;
  const flip = Math.cos(dog.facing) < 0 ? -1 : 1;
  const bounce = Math.sin(dog.stepPhase * 2) * 2.2;
  const wag = Math.sin(dog.tailPhase) * 5;

  ctx.save();
  ctx.translate(dog.x, dog.y);
  ctx.fillStyle = 'rgba(10, 8, 6, 0.34)';
  ctx.beginPath(); ctx.ellipse(0, 10, 18, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(flip * 1.22, 1.22);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.0;

  // Plumed wagging boreal sled-hound tail
  ctx.fillStyle = '#473c36';
  ctx.beginPath(); ctx.moveTo(-14, -7 + bounce); ctx.quadraticCurveTo(-29, -19 + wag, -22, -26 + wag); ctx.quadraticCurveTo(-18, -14, -12, -2 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Legs
  ctx.fillStyle = '#362d28';
  ctx.fillRect(-11, 0, 4.8, 9.5); ctx.strokeRect(-11, 0, 4.8, 9.5);
  ctx.fillRect(6, 0, 4.8, 9.5); ctx.strokeRect(6, 0, 4.8, 9.5);

  // Shaggy charcoal & warm amber-gold sled-hound coat with subtle firelight shoulder rim
  const dogG = ctx.createLinearGradient(-14, -14, 14, 2);
  dogG.addColorStop(0, '#3e332c'); dogG.addColorStop(0.65, '#5c4c42'); dogG.addColorStop(1, '#856c58');
  ctx.fillStyle = dogG;
  ctx.beginPath(); ctx.ellipse(-1, -6 + bounce, 17, 9.5, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e0a058';
  ctx.beginPath(); ctx.ellipse(4, -3 + bounce, 10, 5.6, 0, 0, Math.PI * 2); ctx.fill();

  // Crimson bandana collar + gleaming brass bell tag
  ctx.strokeStyle = '#cf3e34'; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.moveTo(7, -13 + bounce); ctx.lineTo(13, -3 + bounce); ctx.stroke();
  ctx.fillStyle = '#ffe073'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(13.5, -2.5 + bounce, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Alert sculpted head, cream cheek & perked ears
  ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.fillStyle = '#635349';
  ctx.beginPath();
  ctx.moveTo(8, -13 + bounce); ctx.lineTo(10, -25 + bounce); ctx.lineTo(15, -15 + bounce);
  ctx.lineTo(26, -9 + bounce); ctx.lineTo(18, -2 + bounce); ctx.lineTo(8, -4 + bounce);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(16.5, -10.5 + bounce, 2.4, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

export function renderCharacter(ctx, state) {
  const p = state.player;
  const activeSlot = state.inventory.hotbar[p.activeSlot];
  const held = activeSlot ? activeSlot.item : 'hatchet';
  const bob = Math.sin(p.stepPhase * 2) * 3.0;
  const flip = Math.cos(p.facing) < 0 ? -1 : 1;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(10, 8, 6, 0.38)';
  ctx.beginPath(); ctx.ellipse(0, 12, 21, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(1.18, 1.18);

  if (p.dodgeTimer > 0) {
    ctx.fillStyle = 'rgba(235, 217, 183, 0.28)';
    ctx.beginPath(); ctx.ellipse(-p.dodgeDirX * 16, -p.dodgeDirY * 16 - 8, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Quiver of fletched arrows strapped behind Maren's back
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.fillStyle = '#6e4122';
  ctx.beginPath(); ctx.roundRect(-14 * flip - 3, -24 + bob, 7, 16, 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f2e8d0'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-12 * flip, -24 + bob); ctx.lineTo(-15 * flip, -30 + bob); ctx.moveTo(-9 * flip, -24 + bob); ctx.lineTo(-11 * flip, -31 + bob); ctx.stroke();

  // Fur-cuffed leather boots
  const stride = Math.sin(p.stepPhase * 2) * 5;
  ctx.fillStyle = '#3d2719'; ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.roundRect(-10, 2 + stride * 0.4, 8, 11, 3); ctx.roundRect(2, 2 - stride * 0.4, 8, 11, 3); ctx.fill(); ctx.stroke();

  // Layered ranger greatcoat with shaded fold & brass belt
  ctx.fillStyle = p.hurtFlash > 0 ? '#e35d52' : '#254f40';
  ctx.beginPath();
  ctx.moveTo(-17, 6 + bob * 0.4); ctx.lineTo(-13, -23 + bob); ctx.lineTo(13, -23 + bob); ctx.lineTo(17, 6 + bob * 0.4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#366e59';
  ctx.beginPath(); ctx.moveTo(-2, -22 + bob); ctx.lineTo(11, -22 + bob); ctx.lineTo(14, 5 + bob * 0.4); ctx.lineTo(1, 5 + bob * 0.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5c391f'; ctx.fillRect(-14, -7 + bob * 0.5, 28, 4.5); ctx.strokeRect(-14, -7 + bob * 0.5, 28, 4.5);
  ctx.fillStyle = '#e3b859'; ctx.fillRect(-2.5, -7 + bob * 0.5, 5, 4.5);

  // Shaggy Wolf-Fur Mantle collar with individual fur tufts + bone clasp!
  const scarfWave = Math.sin(state.elapsed * 7 + p.stepPhase) * 4.5;
  ctx.fillStyle = p.hasFurMantle ? '#8a6b4c' : '#d48d3b';
  ctx.beginPath();
  ctx.moveTo(-18, -16 + bob); ctx.lineTo(-11, -12 + bob); ctx.lineTo(-5, -14 + bob); ctx.lineTo(0, -10 + bob);
  ctx.lineTo(5, -14 + bob); ctx.lineTo(11, -12 + bob); ctx.lineTo(18, -16 + bob); ctx.lineTo(14, -27 + bob); ctx.lineTo(-14, -27 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (p.hasFurMantle) {
    ctx.fillStyle = '#b5946d';
    ctx.beginPath(); ctx.ellipse(0, -21 + bob, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#efe5cf'; ctx.beginPath(); ctx.arc(0, -16 + bob, 2.8, 0, Math.PI * 2); ctx.fill();
  }

  // Flowing amber scarf tail
  ctx.fillStyle = '#d48d3b';
  ctx.beginPath();
  ctx.moveTo(-9 * flip, -20 + bob); ctx.quadraticCurveTo(-22 * flip, -16 + scarfWave, -28 * flip, -6 + scarfWave);
  ctx.lineTo(-20 * flip, -3 + scarfWave); ctx.quadraticCurveTo(-14 * flip, -12, -7 * flip, -15 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Hooded head with sculpted brow rim, firelight rim-highlight & expressive eyes
  ctx.fillStyle = '#1f4236';
  ctx.beginPath(); ctx.arc(0, -32 + bob, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (p.nearHearth || state.phase === 'DAWN') {
    ctx.strokeStyle = 'rgba(255, 224, 132, 0.65)'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(0, -32 + bob, 12.2, -1.1, 0.7); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  }
  ctx.fillStyle = '#f2d2b3';
  ctx.beginPath(); ctx.ellipse(2.5 * flip, -30.5 + bob, 8.2, 7.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#173329';
  ctx.beginPath(); ctx.arc(0, -33 + bob, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(2 * flip, -35 + bob, -12, -31 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(0.8 * flip, -30.5 + bob, 1.65, 0, Math.PI * 2); ctx.arc(6.2 * flip, -30.5 + bob, 1.65, 0, Math.PI * 2); ctx.fill();

  // Held survival gear
  ctx.save();
  ctx.translate(6 * flip, -14 + bob);
  const swingKick = p.attackTimer > 0 ? Math.sin((p.attackTimer / 0.24) * Math.PI) * 1.1 : 0;
  ctx.rotate(p.facing + (held === 'recurveBow' ? 0 : swingKick * flip));

  if (held === 'recurveBow') {
    ctx.strokeStyle = '#9c6334'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(8, 0, 17, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = '#e8dec6'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(15, -15); ctx.lineTo(11, 0); ctx.lineTo(15, 15); ctx.stroke();
    ctx.strokeStyle = '#d9b584'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(31, 0); ctx.stroke();
  } else if (held === 'emberFlask') {
    ctx.fillStyle = '#ff7b29'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(16, 0, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe578'; ctx.beginPath(); ctx.arc(16, -2, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (held === 'spear') {
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(38, 0); ctx.stroke();
    ctx.strokeStyle = '#9e683b'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.fillStyle = '#e1ebf5'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(35, -5.5); ctx.lineTo(52, 0); ctx.lineTo(35, 5.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (held === 'torch') {
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeStyle = '#804f29'; ctx.lineWidth = 3.4; ctx.stroke();
    const f = 9 + Math.sin(state.elapsed * 22) * 2.5;
    ctx.fillStyle = '#ff861f'; ctx.beginPath(); ctx.arc(26, 0, f, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff28a'; ctx.beginPath(); ctx.arc(26, 0, f * 0.55, 0, Math.PI * 2); ctx.fill();
  } else if (held === 'lantern') {
    ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 2.6; ctx.strokeRect(14, -8, 14, 16);
    ctx.fillStyle = '#84f2ff'; ctx.fillRect(16, -6, 10, 12);
    ctx.fillStyle = 'rgba(124, 240, 255, 0.36)'; ctx.beginPath(); ctx.arc(21, 0, 17, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeStyle = '#8f5c34'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c4cfd9'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(16, -3); ctx.lineTo(27, -12); ctx.lineTo(29, 2); ctx.lineTo(17, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  if (p.stamina < 95) {
    ctx.beginPath(); ctx.arc(0, 12, 22, 0.15 * Math.PI, (0.15 + 0.7 * (p.stamina / 100)) * Math.PI);
    ctx.strokeStyle = '#8ce08e'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
