import { ITEMS } from '../config/constants.js';
import { getCycleInfo } from '../config/cycleForecast.js';
import { formatPhaseCountdown } from '../world/dayNightCycle.js';
import { drawWoodcutPanel, INK } from '../render/paletteAndTextures.js';

function drawVitalIcon(ctx, kind, cx, cy) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  if (kind === 'health') {
    ctx.fillStyle = '#e04f44';
    ctx.beginPath();
    ctx.moveTo(0, 5); ctx.bezierCurveTo(-7.5, 0, -7.5, -6.5, -3.2, -6.5); ctx.bezierCurveTo(-1, -6.5, 0, -4.2, 0, -3.2);
    ctx.bezierCurveTo(0, -4.2, 1, -6.5, 3.2, -6.5); ctx.bezierCurveTo(7.5, -6.5, 7.5, 0, 0, 5);
    ctx.fill(); ctx.stroke();
  } else if (kind === 'hunger') {
    ctx.fillStyle = '#e69f3c';
    ctx.beginPath(); ctx.ellipse(-1, -1, 5.8, 4.1, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5ebd1'; ctx.beginPath(); ctx.arc(4.6, 2.8, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (kind === 'stamina') {
    ctx.fillStyle = '#7de08b';
    ctx.beginPath(); ctx.moveTo(1, -6.5); ctx.lineTo(-4.5, 0.5); ctx.lineTo(0, 0.5); ctx.lineTo(-1, 6.5); ctx.lineTo(4.5, -0.5); ctx.lineTo(0, -0.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#f5822b';
    ctx.beginPath();
    ctx.moveTo(0, -7); ctx.quadraticCurveTo(6, -1, 4.2, 4.6); ctx.quadraticCurveTo(0, 7, -4.2, 4.6); ctx.quadraticCurveTo(-6, -1, 0, -7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe570'; ctx.beginPath(); ctx.arc(0, 1.4, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  if (itemId === 'wood') {
    ctx.fillStyle = '#a86b3c'; ctx.beginPath(); ctx.roundRect(-12, -5, 24, 10, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6a674'; ctx.beginPath(); ctx.ellipse(10, 0, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#9aa8b5'; ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-4, -10); ctx.lineTo(10, -4); ctx.lineTo(8, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (itemId === 'sulfur') {
    ctx.fillStyle = '#f0d246'; ctx.beginPath(); ctx.moveTo(-9, 7); ctx.lineTo(-5, -9); ctx.lineTo(7, -8); ctx.lineTo(10, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (itemId === 'berries') {
    ctx.fillStyle = '#cf3c49';
    for (const [bx, by] of [[-5, 2], [5, 3], [0, -5]]) { ctx.beginPath(); ctx.arc(bx, by, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  } else if (itemId === 'rawMeat' || itemId === 'jerky') {
    ctx.fillStyle = itemId === 'jerky' ? '#8c3b27' : '#cc544b';
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2e4c9'; ctx.beginPath(); ctx.arc(-4, -1, 3, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'bogIron') {
    ctx.fillStyle = '#6c7f8f'; ctx.beginPath(); ctx.moveTo(-11, 7); ctx.lineTo(-8, -8); ctx.lineTo(5, -10); ctx.lineTo(12, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d97b43'; ctx.fillRect(-3, -4, 6, 5);
  } else if (itemId === 'resin') {
    ctx.fillStyle = '#f0a332'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(10, 2, 0, 10); ctx.quadraticCurveTo(-10, 2, 0, -11); ctx.fill(); ctx.stroke();
  } else if (itemId === 'reeds') {
    ctx.strokeStyle = '#a8b865'; ctx.lineWidth = 2.6;
    for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(dx, 10); ctx.lineTo(dx + 2, -10); ctx.stroke(); }
  } else if (itemId === 'silverMoss' || itemId === 'poultice') {
    ctx.fillStyle = '#75ccb8'; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8fff9'; ctx.fillRect(-2, -6, 4, 12); ctx.fillRect(-6, -2, 12, 4);
  } else if (itemId === 'salt') {
    ctx.fillStyle = '#ddf2fa'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(9, 0); ctx.lineTo(0, 11); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (itemId === 'hatchet') {
    ctx.strokeStyle = '#99643a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-9, 10); ctx.lineTo(7, -8); ctx.stroke();
    ctx.fillStyle = '#c4cfd9'; ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(12, -10); ctx.lineTo(11, 0); ctx.lineTo(3, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (itemId === 'torch') {
    ctx.strokeStyle = '#85532c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(5, -3); ctx.stroke();
    ctx.fillStyle = '#ff9029'; ctx.beginPath(); ctx.arc(7, -6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff080'; ctx.beginPath(); ctx.arc(7, -6, 3.6, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'spear') {
    ctx.strokeStyle = '#9e6b40'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, 11); ctx.lineTo(8, -9); ctx.stroke();
    ctx.fillStyle = '#dde7f0'; ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(13, -13); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (itemId === 'recurveBow') {
    ctx.strokeStyle = '#c4854a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-2, 0, 11, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = '#f2e8d0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(-1, 0); ctx.lineTo(2, 10); ctx.stroke();
    ctx.strokeStyle = '#ffe599'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(12, 0); ctx.stroke();
  } else if (itemId === 'emberFlask') {
    ctx.fillStyle = '#ff7324'; ctx.beginPath(); ctx.arc(0, 2, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe473'; ctx.beginPath(); ctx.arc(-1, 1, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8f5c34'; ctx.fillRect(-3, -10, 6, 4);
  } else if (itemId === 'lantern') {
    ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 2.4; ctx.strokeRect(-7, -8, 14, 16);
    ctx.fillStyle = '#7ceeff'; ctx.fillRect(-5, -6, 10, 12);
  } else if (itemId === 'furMantle') {
    ctx.fillStyle = '#8a6644';
    ctx.beginPath(); ctx.moveTo(-11, 8); ctx.lineTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(11, 8); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c49d70'; ctx.beginPath(); ctx.ellipse(0, -6, 9, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5ebd1'; ctx.beginPath(); ctx.arc(0, -2, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'tidalWeir') {
    ctx.fillStyle = '#8c5e34'; ctx.fillRect(-10, -7, 20, 12); ctx.strokeRect(-10, -7, 20, 12);
    ctx.fillStyle = '#9bf0ff'; ctx.beginPath(); ctx.ellipse(0, 4, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawVitalBar(ctx, x, y, w, label, value, color, iconKind) {
  drawVitalIcon(ctx, iconKind, x + 6, y + 6);
  ctx.fillStyle = '#f2e0bd'; ctx.font = '800 11.5px Segoe UI, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 17, y + 10.5);
  ctx.textAlign = 'right'; ctx.fillStyle = value < 25 ? '#ff7c70' : '#fff5dc'; ctx.font = '800 12.5px Consolas, monospace';
  ctx.fillText(`${Math.round(value)}`, x + w, y + 10.5);
  ctx.fillStyle = '#140f0c'; ctx.beginPath(); ctx.roundRect(x, y + 13.5, w, 7.5, 3.5); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 1, y + 14.5, Math.max(0, (w - 2) * (value / 100)), 5.5, 2.5); ctx.fill();
}

export function renderHud(ctx, state, viewW, viewH) {
  const p = state.player;
  state.ui.clickableRects = [];
  const cycle = getCycleInfo(state.day);

  // 1. TOP-LEFT: Clean Compact 3-Vital Woodcut Plaque (R2 #25 proportions; Stamina is diegetic under Maren!)
  drawWoodcutPanel(ctx, 16, 14, 238, 128, 9);
  drawVitalBar(ctx, 27, 21, 216, 'HEALTH', p.health, '#d94b41', 'health');
  drawVitalBar(ctx, 27, 45, 216, 'HUNGER', p.hunger, '#de983a', 'hunger');
  drawVitalBar(ctx, 27, 69, 216, 'WARMTH', p.warmth, p.warmth < 28 ? '#6bc5e8' : '#f27d32', 'warmth');

  const statusCol = p.statusTag.includes('BLEED') || p.statusTag.includes('FREEZ') || p.statusTag.includes('STARV')
    ? '#a6322b' : p.statusTag.includes('SHELTER') || p.statusTag.includes('WARM') ? '#35694b' : '#4a3a28';
  ctx.fillStyle = statusCol; ctx.beginPath(); ctx.roundRect(27, 96, 112, 16, 4); ctx.fill();
  ctx.fillStyle = '#fff5dc'; ctx.font = '800 9.8px Segoe UI, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(p.statusTag, 83, 107.5);

  const dogAlert = (state.companion?.hunger ?? 0) > 15;
  ctx.fillStyle = dogAlert ? '#42593e' : '#733e2b';
  ctx.beginPath(); ctx.roundRect(143, 96, 100, 16, 4); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = '800 9.8px Segoe UI, sans-serif';
  ctx.fillText(dogAlert ? 'SOOT · ALERT' : 'SOOT · FEED [E]', 193, 107.5);

  const hasGrid = (state.world.activeRelayCount ?? 0) > 0;
  ctx.fillStyle = hasGrid ? (state.world.relaysEnabled ? '#9c6626' : '#3d4f5c') : '#382c22';
  ctx.beginPath(); ctx.roundRect(27, 117, 216, 16, 4); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = '700 9.8px Consolas, monospace';
  const gridTxt = hasGrid
    ? (state.world.relaysEnabled ? `RELAYS ${state.world.activeRelayCount} · ${state.world.gridDrawMult.toFixed(1)}x FUEL [T]` : 'RELAYS SEVERED · FUEL SAVED [T]')
    : 'NO RELAYS LINKED · CRAFT BRAZIER';
  ctx.fillText(gridTxt, 135, 128.5);

  // 2. TOP-CENTER: Brass Sundial, Named Cycle, Tidal Basin & Snow/Weather Medallion
  const dialW = 434;
  const dialX = Math.round((viewW - dialW) * 0.5);
  drawWoodcutPanel(ctx, dialX, 14, dialW, 66, 10);

  const arcCx = dialX + 36;
  const arcCy = 55;
  ctx.strokeStyle = '#6b4f33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(arcCx, arcCy, 20, Math.PI, Math.PI * 2); ctx.stroke();
  const needleAng = Math.PI + state.dayProgress * Math.PI;
  ctx.fillStyle = state.phase === 'NIGHT' ? '#8ce4ff' : state.phase === 'DUSK' ? '#ff9142' : '#ffe169';
  ctx.beginPath(); ctx.arc(arcCx + Math.cos(needleAng) * 20, arcCy + Math.sin(needleAng) * 20, 6.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();

  ctx.textAlign = 'left'; ctx.fillStyle = '#f7e1b5'; ctx.font = '800 14px Georgia, serif';
  ctx.fillText(`DAY ${state.day} · ${state.phase}`, dialX + 64, 35);
  ctx.fillStyle = state.phase === 'DUSK' ? '#ffb366' : '#c9b48d'; ctx.font = '700 11.5px Consolas, monospace';
  ctx.fillText(formatPhaseCountdown(state.dayProgress), dialX + 64, 51);

  ctx.textAlign = 'right';
  ctx.fillStyle = state.weather.id === 'SLEET_SQUALL' ? '#9be0ff' : '#ebd9b7'; ctx.font = '700 11px Segoe UI, sans-serif';
  ctx.fillText(`${cycle.name.toUpperCase()} · ${state.weather.label.toUpperCase()}`, dialX + dialW - 14, 35);
  ctx.fillStyle = '#f5d27e'; ctx.font = '800 11.5px Consolas, monospace';
  ctx.fillText(`BEACON ${state.world.beaconStage}/3`, dialX + dialW - 14, 51);

  const snowTag = (state.world.snowCover ?? 0) > 0.45 ? ' · FROST WHITEOUT' : '';
  ctx.fillStyle = state.world.tideLevel > 0.65 || snowTag ? '#8fe3ff' : 'rgba(224, 204, 166, 0.86)';
  ctx.font = '700 10.2px Segoe UI, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`${state.world.tideLabel}${snowTag} · NEXT: ${state.weather.nextLabel.toUpperCase()}`, dialX + dialW * 0.5 + 14, 70);

  // 3. BOTTOM-CENTER: Carved 8-Slot Inventory Hotbar + Quick Craft/Log Buttons
  const slotSize = 54;
  const gap = 6;
  const barW = 8 * slotSize + 7 * gap + 156;
  const barH = 72;
  const barX = Math.round((viewW - barW) * 0.5);
  const barY = viewH - barH - 14;
  drawWoodcutPanel(ctx, barX, barY, barW, barH, 10);

  for (let i = 0; i < 8; i++) {
    const sx = barX + 10 + i * (slotSize + gap);
    const sy = barY + 9;
    const selected = i === p.activeSlot;
    ctx.fillStyle = selected ? 'rgba(202, 146, 60, 0.36)' : 'rgba(18, 13, 10, 0.78)';
    ctx.strokeStyle = selected ? '#f7d47c' : '#63492f';
    ctx.lineWidth = selected ? 2.4 : 1.4;
    ctx.beginPath(); ctx.roundRect(sx, sy, slotSize, slotSize, 6); ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(235, 217, 183, 0.68)'; ctx.font = '700 10px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, sx + 4, sy + 12);

    const slot = state.inventory.hotbar[i];
    if (slot) {
      drawItemIcon(ctx, slot.item, sx + slotSize * 0.5, sy + slotSize * 0.5 - 2);
      if (slot.count > 1) {
        ctx.fillStyle = '#fff5dc'; ctx.font = '800 13px Consolas, monospace'; ctx.textAlign = 'right';
        ctx.fillText(`${slot.count}`, sx + slotSize - 4, sy + slotSize - 5);
      }
    }
    state.ui.clickableRects.push({ x: sx, y: sy, w: slotSize, h: slotSize, action: 'slot', index: i });
  }

  const btnX = barX + 14 + 8 * (slotSize + gap);
  const buttons = [
    { label: '[C] CRAFT', y: barY + 10, action: 'toggleCraft', active: state.ui.craftOpen },
    { label: '[J] LOG', y: barY + 40, action: 'toggleChronicle', active: state.ui.chronicleOpen },
  ];
  for (const b of buttons) {
    ctx.fillStyle = b.active ? '#b07832' : '#332519';
    ctx.strokeStyle = b.active ? '#f7d47c' : '#8c6940'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(btnX, b.y, 128, 24, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = '800 12px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(b.label, btnX + 64, b.y + 16);
    state.ui.clickableRects.push({ x: btnX, y: b.y, w: 128, h: 24, action: b.action });
  }

  const curSlot = state.inventory.hotbar[p.activeSlot];
  if (curSlot && ITEMS[curSlot.item] && !state.ui.craftOpen && state.mode === 'playing') {
    const spec = ITEMS[curSlot.item];
    const extras = (p.nearHearth ? ' · [F] Stoke' : '') + ' · [E] Gather/Feed/Weir · [G] Bait · [T] Relays';
    const caption = `${spec.name} · ${spec.tag}${extras}`;
    ctx.font = '700 11.8px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.strokeText(caption, viewW * 0.5, barY - 8);
    ctx.fillStyle = '#f5dfb1'; ctx.fillText(caption, viewW * 0.5, barY - 8);
  }

  if (state.ui.toastTimer > 0 && state.ui.toastText) {
    const tw = Math.min(500, ctx.measureText(state.ui.toastText).width + 44);
    drawWoodcutPanel(ctx, (viewW - tw) * 0.5, 92, tw, 32, 7);
    ctx.fillStyle = '#ffe5a3'; ctx.font = '700 13px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.ui.toastText, viewW * 0.5, 113);
  }
}

export { drawItemIcon };
