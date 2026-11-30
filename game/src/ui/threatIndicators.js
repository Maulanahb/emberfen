import { CREATURE_SPECS } from '../config/creatures.js';
import { WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';

export function renderThreatIndicators(ctx, state, viewW, viewH) {
  const cam = state.camera;
  const padX = 62;
  const padY = 96;

  // 1. Off-screen approaching predator warning chevrons ("camera shows danger before it arrives")
  for (const c of state.creatures) {
    const sx = (c.x - cam.x) * cam.zoom + viewW * 0.5;
    const sy = (c.y - cam.y) * cam.zoom + viewH * 0.5;
    if (sx > 24 && sx < viewW - 24 && sy > 24 && sy < viewH - 24) continue;

    const worldDist = Math.hypot(c.x - state.player.x, c.y - state.player.y);
    if (worldDist > 780) continue;

    const ang = Math.atan2(sy - viewH * 0.5, sx - viewW * 0.5);
    const ix = clamp(viewW * 0.5 + Math.cos(ang) * (viewW * 0.5 - padX), padX, viewW - padX);
    const iy = clamp(viewH * 0.5 + Math.sin(ang) * (viewH * 0.5 - padY), padY, viewH - padY);
    const meters = Math.max(4, Math.round(worldDist / 16));
    const col = c.kind === 'mireStalker' ? '#7cf2ff' : '#ff6b57';
    const shortName = CREATURE_SPECS[c.kind]?.name.split(' ').pop()?.toUpperCase() ?? 'FOE';

    ctx.save();
    ctx.translate(ix, iy);
    ctx.fillStyle = 'rgba(24, 16, 14, 0.90)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.roundRect(-44, -14, 88, 28, 14); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(50, 0); ctx.lineTo(41, -6); ctx.lineTo(41, 6); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.font = '800 11.5px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = col;
    ctx.fillText(`${shortName} ${meters}m`, 0, 4);
    ctx.restore();
  }

  // 2. Camp Hearth return compass marker strictly when camp center is well off-screen
  const campDist = Math.hypot(state.player.x - WORLD.campX, state.player.y - WORLD.campY);
  if (campDist > 520) {
    const sx = (WORLD.campX - cam.x) * cam.zoom + viewW * 0.5;
    const sy = (WORLD.campY - cam.y) * cam.zoom + viewH * 0.5;
    if (sx < -60 || sx > viewW + 60 || sy < -60 || sy > viewH + 60) {
      const ang = Math.atan2(sy - viewH * 0.5, sx - viewW * 0.5);
      const ix = clamp(viewW * 0.5 + Math.cos(ang) * (viewW * 0.5 - 76), 74, viewW - 74);
      const iy = clamp(viewH * 0.5 + Math.sin(ang) * (viewH * 0.5 - 108), 108, viewH - 108);
      ctx.save();
      ctx.translate(ix, iy);
      ctx.fillStyle = 'rgba(28, 21, 15, 0.92)';
      ctx.strokeStyle = '#f2b857';
      ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.roundRect(-52, -14, 104, 28, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 11.5px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`CAMP ${Math.round(campDist / 16)}m`, 0, 4);
      ctx.restore();
    }
  }
}
