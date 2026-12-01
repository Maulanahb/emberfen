import { INK, SOFT_INK } from './paletteAndTextures.js';

/** Soot — Articulated Boreal Sled-Hound Companion (organic chest, bent legs, plumed tail, crimson scarf). */
export function renderCampHound(ctx, state) {
  const dog = state.companion;
  if (!dog) return;
  const flip = Math.cos(dog.facing) < 0 ? -1 : 1;
  const bounce = Math.sin(dog.stepPhase * 2) * 2.0;
  const wag = Math.sin(dog.tailPhase) * 4.5;

  ctx.save();
  ctx.translate(dog.x, dog.y);
  ctx.fillStyle = 'rgba(12, 10, 8, 0.34)';
  ctx.beginPath(); ctx.ellipse(0, 10, 19, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(flip * 1.24, 1.24);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.9;

  // Back-side bent haunch & foreleg (darker depth tone)
  ctx.fillStyle = '#332924';
  ctx.beginPath(); ctx.moveTo(-12, -2 + bounce); ctx.lineTo(-16, 4); ctx.lineTo(-13, 10); ctx.lineTo(-9, 10); ctx.lineTo(-10, 4); ctx.lineTo(-7, -1 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -2 + bounce); ctx.lineTo(4, 9); ctx.lineTo(8, 9); ctx.lineTo(9, -1 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Curled plumed boreal husky tail
  ctx.fillStyle = '#4a3d35';
  ctx.beginPath();
  ctx.moveTo(-14, -7 + bounce);
  ctx.quadraticCurveTo(-27, -16 + wag, -22, -25 + wag);
  ctx.quadraticCurveTo(-15, -22 + wag, -14, -14 + bounce);
  ctx.quadraticCurveTo(-12, -8, -11, -3 + bounce);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d4b48c';
  ctx.beginPath(); ctx.arc(-20, -21 + wag, 3.2, 0, Math.PI * 2); ctx.fill();

  // Tapered muscular torso (broad furred chest -> narrow waist -> haunch)
  const dogG = ctx.createLinearGradient(-15, -14, 14, 4);
  dogG.addColorStop(0, '#3f342d'); dogG.addColorStop(0.55, '#5d4d42'); dogG.addColorStop(1, '#856c57');
  ctx.fillStyle = dogG;
  ctx.beginPath();
  ctx.moveTo(-14, -6 + bounce);
  ctx.quadraticCurveTo(-6, -15 + bounce, 6, -15 + bounce);
  ctx.quadraticCurveTo(15, -13 + bounce, 14, -4 + bounce);
  ctx.quadraticCurveTo(8, 3 + bounce, -2, 1 + bounce);
  ctx.quadraticCurveTo(-11, 2 + bounce, -14, -6 + bounce);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Warm cream-ochre chest ruff & belly fur
  ctx.fillStyle = '#e3b374';
  ctx.beginPath(); ctx.moveTo(2, -10 + bounce); ctx.quadraticCurveTo(12, -8 + bounce, 13, -1 + bounce); ctx.quadraticCurveTo(7, 3 + bounce, 1, 0 + bounce); ctx.closePath(); ctx.fill();

  // Near-side articulated hind leg & foreleg with paws
  ctx.fillStyle = '#4f423a';
  ctx.beginPath(); ctx.moveTo(-10, -2 + bounce); ctx.lineTo(-12, 5); ctx.lineTo(-9, 10.5); ctx.lineTo(-4.5, 10.5); ctx.lineTo(-7, 4); ctx.lineTo(-5, -1 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -2 + bounce); ctx.lineTo(9, 10.5); ctx.lineTo(13.5, 10.5); ctx.lineTo(12, 4); ctx.lineTo(12, -2 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Crimson ranger scarf collar + gleaming brass bell
  ctx.fillStyle = '#c93c32';
  ctx.beginPath(); ctx.moveTo(6, -14 + bounce); ctx.lineTo(14, -9 + bounce); ctx.lineTo(12, -3 + bounce); ctx.lineTo(5, -8 + bounce); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe378';
  ctx.beginPath(); ctx.arc(13.5, -3 + bounce, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Sculpted alert canine head, pointed ears, dark muzzle & amber eye
  ctx.fillStyle = '#66554a';
  ctx.beginPath();
  ctx.moveTo(7, -14 + bounce);
  ctx.lineTo(9, -26 + bounce); ctx.lineTo(14, -17 + bounce);
  ctx.lineTo(18, -24 + bounce); ctx.lineTo(20, -15 + bounce);
  ctx.lineTo(27, -10 + bounce); ctx.lineTo(25, -5.5 + bounce);
  ctx.lineTo(16, -4 + bounce); ctx.lineTo(8, -7 + bounce);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8c494';
  ctx.beginPath(); ctx.ellipse(18, -8 + bounce, 5, 2.8, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f1712';
  ctx.beginPath(); ctx.arc(26.2, -9.2 + bounce, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe582';
  ctx.beginPath(); ctx.arc(17.5, -12 + bounce, 2.1, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

/** Maren — Sculpted Boreal Warden (layered hooded cloak, fur mantle, satchel, quiver & boots — zero cartoon circle-pawn!). */
export function renderCharacter(ctx, state) {
  const p = state.player;
  const activeSlot = state.inventory.hotbar[p.activeSlot];
  const held = activeSlot ? activeSlot.item : 'hatchet';
  const bob = Math.sin(p.stepPhase * 2) * 2.6;
  const flip = Math.cos(p.facing) < 0 ? -1 : 1;
  const warmLit = p.nearHearth || state.phase === 'DAWN' || state.phase === 'DUSK';

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(12, 10, 8, 0.38)';
  ctx.beginPath(); ctx.ellipse(0, 12, 20, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(1.20, 1.20);

  if (p.dodgeTimer > 0) {
    ctx.fillStyle = 'rgba(235, 217, 183, 0.26)';
    ctx.beginPath(); ctx.ellipse(-p.dodgeDirX * 16, -p.dodgeDirY * 16 - 8, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Leather arrow quiver + fletching behind shoulder
  ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
  ctx.fillStyle = '#6b3e20';
  ctx.beginPath(); ctx.roundRect(-14 * flip - 3, -25 + bob, 7, 17, 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f2e8d0'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-12 * flip, -25 + bob); ctx.lineTo(-16 * flip, -32 + bob); ctx.moveTo(-9 * flip, -25 + bob); ctx.lineTo(-12 * flip, -33 + bob); ctx.stroke();

  // Flowing back-cloak hem & amber scarf tail
  const scarfWave = Math.sin(state.elapsed * 6.5 + p.stepPhase) * 4.2;
  ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
  ctx.fillStyle = '#1b3b30';
  ctx.beginPath();
  ctx.moveTo(-8 * flip, -22 + bob);
  ctx.quadraticCurveTo(-22 * flip, -6 + bob, -19 * flip, 9 + bob * 0.3);
  ctx.lineTo(-4 * flip, 8 + bob * 0.3);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Fur-cuffed tall trekking boots with articulated stride
  const stride = Math.sin(p.stepPhase * 2) * 4.5;
  ctx.fillStyle = '#3d2618'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-9.5, 1 + stride * 0.4, 7.5, 11.5, 3);
  ctx.roundRect(2, 1 - stride * 0.4, 7.5, 11.5, 3);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9c8364';
  ctx.fillRect(-9.5, 1 + stride * 0.4, 7.5, 3); ctx.fillRect(2, 1 - stride * 0.4, 7.5, 3);

  // Tailored layered ranger greatcoat with shaded pleats, leather satchel & brass buckle
  const coatG = ctx.createLinearGradient(-15, -22, 16, 6);
  coatG.addColorStop(0, '#1d4034'); coatG.addColorStop(0.55, '#2d5c4a'); coatG.addColorStop(1, '#437d65');
  ctx.fillStyle = p.hurtFlash > 0 ? '#e35d52' : coatG;
  ctx.beginPath();
  ctx.moveTo(-16, 7 + bob * 0.4);
  ctx.quadraticCurveTo(-15, -8 + bob * 0.6, -12, -23 + bob);
  ctx.lineTo(12, -23 + bob);
  ctx.quadraticCurveTo(15, -8 + bob * 0.6, 16, 7 + bob * 0.4);
  ctx.lineTo(4, 5 + bob * 0.4); ctx.lineTo(0, 8 + bob * 0.4); ctx.lineTo(-4, 5 + bob * 0.4);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Subtle cloak pleat fold & leather belt + hip satchel
  ctx.strokeStyle = SOFT_INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-4, -18 + bob); ctx.lineTo(-6, 5 + bob * 0.4); ctx.moveTo(5, -18 + bob); ctx.lineTo(7, 5 + bob * 0.4); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.fillStyle = '#5c381f'; ctx.fillRect(-13.5, -7 + bob * 0.5, 27, 4.4); ctx.strokeRect(-13.5, -7 + bob * 0.5, 27, 4.4);
  ctx.fillStyle = '#e8bd5d'; ctx.fillRect(-2.4, -7 + bob * 0.5, 4.8, 4.4);
  ctx.fillStyle = '#754927'; ctx.beginPath(); ctx.roundRect(-12 * flip - 3, -5 + bob * 0.5, 8, 9, 2); ctx.fill(); ctx.stroke();

  // Shaggy Wolf-Fur Mantle shoulder pelt with bone clasp
  ctx.fillStyle = p.hasFurMantle ? '#8c6b4a' : '#d68f3c';
  ctx.beginPath();
  ctx.moveTo(-17, -15 + bob); ctx.lineTo(-10, -11 + bob); ctx.lineTo(-4, -13 + bob); ctx.lineTo(0, -9 + bob);
  ctx.lineTo(4, -13 + bob); ctx.lineTo(10, -11 + bob); ctx.lineTo(17, -15 + bob); ctx.lineTo(13, -26 + bob); ctx.lineTo(-13, -26 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (p.hasFurMantle) {
    ctx.fillStyle = '#bfa078';
    ctx.beginPath(); ctx.ellipse(1, -21 + bob, 11.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2e8d2'; ctx.beginPath(); ctx.arc(0, -15.5 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
  }

  // Flowing woven amber scarf tail
  ctx.fillStyle = '#de953e';
  ctx.beginPath();
  ctx.moveTo(-8 * flip, -19 + bob); ctx.quadraticCurveTo(-21 * flip, -15 + scarfWave, -27 * flip, -5 + scarfWave);
  ctx.lineTo(-19 * flip, -2 + scarfWave); ctx.quadraticCurveTo(-13 * flip, -11, -6 * flip, -14 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Pointed Storybook Ranger Hood (sculpted cowl peak + deep brow shadow + expressive face — NO plain circle head!)
  const hoodG = ctx.createLinearGradient(-12, -45, 13, -22);
  hoodG.addColorStop(0, '#18362c'); hoodG.addColorStop(0.65, '#255242'); hoodG.addColorStop(1, '#3b735d');
  ctx.fillStyle = hoodG;
  ctx.beginPath();
  ctx.moveTo(-12.5, -24 + bob);
  ctx.quadraticCurveTo(-15, -36 + bob, -6 * flip, -44 + bob);
  ctx.quadraticCurveTo(4 * flip, -48 + bob, 12.5, -35 + bob);
  ctx.quadraticCurveTo(14, -27 + bob, 10, -22 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Shaded face inside deep hood opening + warm cheek + determined eyes
  ctx.fillStyle = '#edc9a8';
  ctx.beginPath(); ctx.ellipse(2.6 * flip, -30.5 + bob, 7.2, 6.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(30, 22, 16, 0.28)';
  ctx.beginPath(); ctx.ellipse(2.6 * flip, -34.2 + bob, 7.0, 3.0, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9987e';
  ctx.beginPath(); ctx.arc(5.5 * flip, -28.5 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#211812';
  ctx.beginPath(); ctx.arc(1.2 * flip, -30.8 + bob, 1.45, 0, Math.PI * 2); ctx.arc(5.8 * flip, -30.8 + bob, 1.45, 0, Math.PI * 2); ctx.fill();
  // Warm golden firelight rim along hood & cloak edge
  if (warmLit) {
    ctx.strokeStyle = 'rgba(255, 222, 128, 0.72)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(4 * flip, -44 + bob); ctx.quadraticCurveTo(12 * flip, -36 + bob, 11 * flip, -25 + bob); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
  }

  // Held survival gear
  ctx.save();
  ctx.translate(6 * flip, -14 + bob);
  const swingKick = p.attackTimer > 0 ? Math.sin((p.attackTimer / 0.24) * Math.PI) * 1.1 : 0;
  ctx.rotate(p.facing + (held === 'recurveBow' ? 0 : swingKick * flip));

  if (held === 'recurveBow') {
    ctx.strokeStyle = '#9e6535'; ctx.lineWidth = 3.6;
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
    ctx.strokeStyle = INK; ctx.lineWidth = 5.6; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(38, 0); ctx.stroke();
    ctx.strokeStyle = '#9e683b'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.fillStyle = '#e1ebf5'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(35, -5.5); ctx.lineTo(52, 0); ctx.lineTo(35, 5.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (held === 'torch') {
    ctx.strokeStyle = INK; ctx.lineWidth = 5.6; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeStyle = '#804f29'; ctx.lineWidth = 3.4; ctx.stroke();
    const f = 9 + Math.sin(state.elapsed * 22) * 2.5;
    ctx.fillStyle = '#ff861f'; ctx.beginPath(); ctx.arc(26, 0, f, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff28a'; ctx.beginPath(); ctx.arc(26, 0, f * 0.55, 0, Math.PI * 2); ctx.fill();
  } else if (held === 'lantern') {
    ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 2.6; ctx.strokeRect(14, -8, 14, 16);
    ctx.fillStyle = '#84f2ff'; ctx.fillRect(16, -6, 10, 12);
    ctx.fillStyle = 'rgba(124, 240, 255, 0.36)'; ctx.beginPath(); ctx.arc(21, 0, 17, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = INK; ctx.lineWidth = 5.2; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeStyle = '#8f5c34'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c4cfd9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(16, -3); ctx.lineTo(27, -12); ctx.lineTo(29, 2); ctx.lineTo(17, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  if (p.stamina < 95) {
    ctx.beginPath(); ctx.arc(0, 12, 22, 0.15 * Math.PI, (0.15 + 0.7 * (p.stamina / 100)) * Math.PI);
    ctx.strokeStyle = '#8ce08e'; ctx.lineWidth = 2.8; ctx.stroke();
  }
  ctx.restore();
}
