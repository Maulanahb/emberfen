import { getActiveLightSources, isPointSheltered } from '../world/lightingField.js';
import { getWeatherSpec } from '../world/weatherSystem.js';

let lightCanvas = null;
let lightCtx = null;

function ensureLightBuffer(w, h) {
  if (!lightCanvas || lightCanvas.width !== w || lightCanvas.height !== h) {
    lightCanvas = document.createElement('canvas');
    lightCanvas.width = w;
    lightCanvas.height = h;
    lightCtx = lightCanvas.getContext('2d');
  }
  return lightCtx;
}

export function renderLightingAndWeather(ctx, state, viewW, viewH) {
  const cam = state.camera;
  const worldToScreen = (wx, wy) => ({
    sx: (wx - cam.x) * cam.zoom + viewW * 0.5 - cam.shakeX,
    sy: (wy - cam.y) * cam.zoom + viewH * 0.5 - cam.shakeY,
  });

  const sources = getActiveLightSources(state);

  // 1. Golden sunbeams on Clear Day / Dawn warmth
  if (state.darkness < 0.25) {
    ctx.save();
    const sunAlpha = state.phase === 'DAWN' ? 0.20 : 0.12;
    const grad = ctx.createLinearGradient(0, 0, viewW * 0.85, viewH);
    grad.addColorStop(0, `rgba(255, 226, 146, ${sunAlpha})`);
    grad.addColorStop(0.55, `rgba(255, 204, 118, ${sunAlpha * 0.35})`);
    grad.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  // 2. Dynamic Dusk (burnt-amber + violet twilight) & Night (Prussian indigo) darkness veil
  const ambientAlpha = state.phase === 'DUSK' ? Math.max(0.38, state.darkness * 0.86) : state.darkness * 0.90;
  if (ambientAlpha > 0.04) {
    const lctx = ensureLightBuffer(viewW, viewH);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, viewW, viewH);

    if (state.phase === 'DUSK') {
      const duskGrad = lctx.createLinearGradient(0, 0, viewW, viewH);
      duskGrad.addColorStop(0, `rgba(52, 24, 34, ${ambientAlpha * 0.92})`);
      duskGrad.addColorStop(0.5, `rgba(24, 19, 40, ${ambientAlpha})`);
      duskGrad.addColorStop(1, `rgba(14, 18, 34, ${ambientAlpha * 1.08})`);
      lctx.fillStyle = duskGrad;
    } else {
      lctx.fillStyle = `rgba(7, 13, 25, ${ambientAlpha})`;
    }
    lctx.fillRect(0, 0, viewW, viewH);

    lctx.globalCompositeOperation = 'destination-out';
    for (const src of sources) {
      const { sx, sy } = worldToScreen(src.x, src.y);
      const flick = src.isHearth ? Math.sin(state.elapsed * 13) * 8 : 0;
      const rad = (src.radius + flick) * cam.zoom;
      const cut = lctx.createRadialGradient(sx, sy, rad * 0.14, sx, sy, rad);
      cut.addColorStop(0, 'rgba(0,0,0,1)');
      cut.addColorStop(0.66, 'rgba(0,0,0,0.82)');
      cut.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = cut;
      lctx.beginPath();
      lctx.arc(sx, sy, rad, 0, Math.PI * 2);
      lctx.fill();
    }
    ctx.drawImage(lightCanvas, 0, 0);

    // Warm amber / cyan additive bounce glow inside light pools
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const src of sources) {
      const { sx, sy } = worldToScreen(src.x, src.y);
      const rad = src.radius * cam.zoom * 0.95;
      const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, rad);
      if (src.color === 'cyan') {
        g.addColorStop(0, 'rgba(98, 232, 255, 0.28)');
        g.addColorStop(0.55, 'rgba(64, 186, 224, 0.08)');
        g.addColorStop(1, 'rgba(96, 224, 255, 0)');
      } else {
        g.addColorStop(0, 'rgba(255, 168, 66, 0.30)');
        g.addColorStop(0.55, 'rgba(255, 118, 38, 0.11)');
        g.addColorStop(1, 'rgba(255, 92, 24, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Re-highlight glowing predator eyes through night darkness!
  if (ambientAlpha > 0.26) {
    for (const c of state.creatures) {
      const { sx, sy } = worldToScreen(c.x, c.y);
      if (sx < -40 || sx > viewW + 40 || sy < -40 || sy > viewH + 40) continue;
      ctx.save();
      if (c.kind === 'mireStalker') {
        ctx.fillStyle = '#8affff';
        ctx.shadowColor = '#5ce6ff';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(sx - 5.5, sy - 43, 3.6, 0, Math.PI * 2);
        ctx.arc(sx + 5.5, sy - 43, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.kind === 'ashWolf') {
        ctx.fillStyle = '#ff8038';
        ctx.shadowColor = '#ff5e24';
        ctx.shadowBlur = 12;
        const flip = Math.cos(c.facing) < 0 ? -1 : 1;
        ctx.beginPath();
        ctx.arc(sx + 25 * flip, sy - 16, 3.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (c.kind === 'frostLeviathan') {
        ctx.fillStyle = c.carapaceCrackedSec > 0 ? '#ffd078' : '#a8f8ff';
        ctx.shadowColor = c.carapaceCrackedSec > 0 ? '#ff9d3b' : '#5ce6ff';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(sx + Math.cos(c.facing) * 16 - Math.sin(c.facing) * 8, sy + Math.sin(c.facing) * 16 + Math.cos(c.facing) * 8, 4.2, 0, Math.PI * 2);
        ctx.arc(sx + Math.cos(c.facing) * 16 + Math.sin(c.facing) * 8, sy + Math.sin(c.facing) * 16 - Math.cos(c.facing) * 8, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 4. Weather layer: Drifting Fen Fog, Slanting Sleet Squall + Wet Splash Rings (outside Shelter!)
  const wSpec = getWeatherSpec(state.weather.id);
  const intens = state.weather.intensity;
  if (wSpec.fogAlpha * intens > 0.02) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const drift = ((state.elapsed * (18 + i * 5) + i * 240) % (viewW + 520)) - 260;
      const fy = 105 + i * 115;
      const fog = ctx.createRadialGradient(drift, fy, 20, drift, fy, 270);
      fog.addColorStop(0, `rgba(148, 186, 190, ${wSpec.fogAlpha * intens * 0.48})`);
      fog.addColorStop(1, 'rgba(148, 186, 190, 0)');
      ctx.fillStyle = fog;
      ctx.fillRect(drift - 270, fy - 140, 540, 280);
    }
    ctx.restore();
  }

  if (state.weather.id === 'SLEET_SQUALL' && intens > 0.1) {
    ctx.save();
    ctx.strokeStyle = `rgba(192, 232, 252, ${0.52 * intens})`;
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 125; i++) {
      const rx = ((i * 113 + state.elapsed * -280) % (viewW + 180) + viewW + 180) % (viewW + 180) - 90;
      const ry = ((i * 79 + state.elapsed * 520) % (viewH + 120));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 26);
      ctx.stroke();
      // Wet ground splash ring strictly outside dry Lean-To Shelter!
      if (i % 5 === 0) {
        const wx = cam.x + (rx - viewW * 0.5) / cam.zoom;
        const wy = cam.y + (ry - viewH * 0.5) / cam.zoom;
        if (!isPointSheltered(state, wx, wy)) {
          ctx.beginPath();
          ctx.ellipse(rx - 14, ry + 27, 6, 2.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  } else if (state.weather.id === 'ASH_GALE' && intens > 0.1) {
    ctx.save();
    for (let i = 0; i < 65; i++) {
      const ax = ((i * 97 + state.elapsed * -210) % (viewW + 120) + viewW + 120) % (viewW + 120) - 60;
      const ay = ((i * 61 + state.elapsed * 95) % viewH);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 162, 74, 0.74)' : 'rgba(210, 205, 196, 0.45)';
      ctx.beginPath(); ctx.arc(ax, ay, i % 3 === 0 ? 2.5 : 1.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
