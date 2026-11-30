import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

export function renderDilemmaModal(ctx, state, viewW, viewH) {
  const active = state.dilemma.active;
  if (!active || state.ui.craftOpen || state.ui.chronicleOpen) return;

  const w = 318;
  const h = 152;
  const x = viewW - w - 16;
  const y = viewH - h - 96;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(30, 22, 16, 0.94)', '#e0a448');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7cf79';
  ctx.font = '800 13px Georgia, serif';
  ctx.fillText(`⚖ ${active.title}`, x + 14, y + 23);

  ctx.fillStyle = '#e5d4b3';
  ctx.font = '600 11.5px Segoe UI, sans-serif';
  // Clean 2-line wrap of concise stakes
  const words = active.prompt.split(' ');
  let line1 = '';
  let line2 = '';
  for (const wd of words) {
    if ((line1 + ' ' + wd).length <= 44) line1 = (line1 ? line1 + ' ' : '') + wd;
    else line2 = (line2 ? line2 + ' ' : '') + wd;
  }
  ctx.fillText(line1, x + 14, y + 41);
  if (line2) ctx.fillText(line2, x + 14, y + 56);

  const opts = [
    { opt: active.optionA, by: y + 66, accent: '#f08a3c', key: '1' },
    { opt: active.optionB, by: y + 107, accent: '#75b5d4', key: '2' },
  ];

  for (const item of opts) {
    const hovered = state.ui.hoverDilemmaChoice === item.key;
    ctx.fillStyle = hovered ? 'rgba(205, 148, 62, 0.28)' : 'rgba(18, 13, 10, 0.80)';
    ctx.strokeStyle = hovered ? '#ffe08a' : item.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x + 12, item.by, w - 24, 34, 6); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fff3d6';
    ctx.font = '800 12px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`[${item.key}] ${item.opt.label}`, x + 22, item.by + 15);

    ctx.fillStyle = '#f0a695';
    ctx.font = '700 10.5px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(item.opt.costText, x + w - 20, item.by + 15);

    ctx.fillStyle = '#9fe3a8';
    ctx.font = '700 10.5px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`→ ${item.opt.gainText}`, x + 22, item.by + 29);

    state.ui.clickableRects.push({
      x: x + 12,
      y: item.by,
      w: w - 24,
      h: 34,
      action: 'dilemmaChoice',
      choice: item.key,
    });
  }
}
