import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

export function renderBossBar(ctx, state, viewW) {
  const boss = state.creatures.find((c) => c.kind === 'frostLeviathan' && c.hp > 0);
  if (!boss || state.ui.craftOpen || state.ui.chronicleOpen) return;

  const w = 492;
  const h = 44;
  const x = Math.round((viewW - w) * 0.5);
  const y = 86;
  const cracked = (boss.carapaceCrackedSec ?? 0) > 0;

  drawWoodcutPanel(ctx, x, y, w, h, 8, 'rgba(18, 25, 34, 0.94)', cracked ? '#ffb454' : '#7ae8ff');

  ctx.textAlign = 'left';
  ctx.fillStyle = cracked ? '#ffd37a' : '#a8f6ff';
  ctx.font = '800 12.5px Georgia, serif';
  ctx.fillText('BOSS · RIME-CARAPACE LEVIATHAN', x + 14, y + 18);

  ctx.textAlign = 'right';
  ctx.fillStyle = cracked ? '#ffe078' : '#d6f7ff';
  ctx.font = '800 11.5px Consolas, monospace';
  const statusTxt = cracked ? `CRACKED x1.5 · ${Math.max(0, Math.round(boss.hp))}/${boss.maxHp}` : `${Math.max(0, Math.round(boss.hp))}/${boss.maxHp}`;
  ctx.fillText(statusTxt, x + w - 14, y + 18);

  const barX = x + 14;
  const barY = y + 25;
  const barW = w - 28;
  ctx.fillStyle = '#0c1117';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, 10, 4); ctx.fill();
  ctx.fillStyle = cracked ? '#f5923b' : '#58d4eb';
  ctx.beginPath(); ctx.roundRect(barX + 1, barY + 1, Math.max(0, (barW - 2) * (boss.hp / boss.maxHp)), 8, 3); ctx.fill();
}
