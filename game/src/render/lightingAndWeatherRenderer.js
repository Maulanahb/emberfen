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

function renderNorthernAurora(ctx, state, viewW, viewH) {
  const isNight = state.phase === 'NIGHT';
  const strength = isNight ? 0.25 : state.phase === 'DUSK' ? 0.08 : 0;
  if (strength <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Delicate high-horizon Northern Aurora strictly confined to top 19% sky margin (preserves deep midnight camp contrast!)
  for (let i = 0; i < 2; i++) {
    const yBase = 4 + i * 26;
    const bandH = isNight ? 96 : 62;
    const g = ctx.createLinearGradient(0, yBase, 0, yBase + bandH);
    g.addColorStop(0, 'rgba(64, 245, 190, 0)');
    g.addColorStop(0.32, i === 0 ? `rgba(68, 244, 182, ${strength})` : `rgba(82, 224, 248, ${strength * 0.85})`);
    g.addColorStop(0.68, `rgba(136, 114, 245, ${strength * 0.55})`);
    g.addColorStop(1, 'rgba(72, 180, 224, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, yBase + bandH);
    for (let x = 0; x <= viewW; x += 56) {
      const wave = Math.sin(x * 0.0052 + state.elapsed * (0.4 + i * 0.15) + i * 2.2) * 18;
      ctx.lineTo(x, yBase + wave);
    }
    ctx.lineTo(viewW, yBase + bandH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function renderLightingAndWeather(ctx, state, viewW, viewH) {
  const cam = state.camera;
  const worldToScreen = (wx, wy) => ({
    sx: (wx - cam.x) * cam.zoom + viewW * 0.5 - cam.shakeX,
    sy: (wy - cam.y) * cam.zoom + viewH * 0.5 - cam.shakeY,
  });

  const sources = getActiveLightSources(state);

  // 1. Diagonal Golden Sunbeams on Clear Day / Dawn Climax
  if (state.darkness < 0.28) {
    ctx.save();
    const climax = state.world.beaconStage >= 3 ? 1.45 : 1.0;
    const sunAlpha = (state.phase === 'DAWN' ? 0.22 : 0.12) * climax;
    const grad = ctx.createLinearGradient(0, 0, viewW * 0.88, viewH);
    grad.addColorStop(0, `rgba(255, 228, 148, ${sunAlpha})`);
    grad.addColorStop(0.55, `rgba(255, 204, 118, ${sunAlpha * 0.38})`);
    grad.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  // 2. Deep Midnight & Atmospheric Dusk Veil with Radial Light Cutouts + Warm Hearth Bounce
  const ambientAlpha = state.phase === 'DUSK' ? Math.max(0.38, state.darkness * 0.85) : state.darkness * 0.91;
  if (ambientAlpha > 0.04) {
    const lctx = ensureLightBuffer(viewW, viewH);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, viewW, viewH);

    if (state.phase === 'DUSK') {
      const duskGrad = lctx.createLinearGradient(0, 0, viewW, viewH);
      duskGrad.addColorStop(0, `rgba(50, 22, 36, ${ambientAlpha * 0.90})`);
      duskGrad.addColorStop(0.5, `rgba(20, 18, 40, ${ambientAlpha})`);
      duskGrad.addColorStop(1, `rgba(10, 16, 32, ${ambientAlpha * 1.06})`);
      lctx.fillStyle = duskGrad;
    } else {
      lctx.fillStyle = `rgba(5, 11, 24, ${ambientAlpha})`;
    }
    lctx.fillRect(0, 0, viewW, viewH);

    lctx.globalCompositeOperation = 'destination-out';
    for (const src of sources) {
      const { sx, sy } = worldToScreen(src.x, src.y);
      const flick = src.isHearth ? Math.sin(state.elapsed * 13) * 8 : 0;
      const rad = (src.radius + flick) * cam.zoom;
      const cut = lctx.createRadialGradient(sx, sy, rad * 0.14, sx, sy, rad);
      cut.addColorStop(0, 'rgba(0,0,0,1)');
      cut.addColorStop(0.68, 'rgba(0,0,0,0.84)');
      cut.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = cut;
      lctx.beginPath(); lctx.arc(sx, sy, rad, 0, Math.PI * 2); lctx.fill();
    }
    ctx.drawImage(lightCanvas, 0, 0);

    // Northern Aurora Borealis shimmering softly across upper night horizon!
    renderNorthernAurora(ctx, state, viewW, viewH);

    // Warm amber / cyan additive bounce glow inside light pools
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const src of sources) {
      const { sx, sy } = worldToScreen(src.x, src.y);
      const rad = src.radius * cam.zoom * 0.96;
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
      ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 3. Luminous Drifting Hearth Embers & Twilight Boreal Fireflies
  ctx.save();
  for (const src of sources) {
    if (!src.isHearth && src.color !== 'amber') continue;
    const { sx, sy } = worldToScreen(src.x, src.y);
    if (sx < -60 || sx > viewW + 60 || sy < -60 || sy > viewH + 60) continue;
    const count = src.isHearth ? 9 : 5;
    for (let i = 0; i < count; i++) {
      const cycle = ((state.elapsed * 0.62 + i * (1 / count) + src.x * 0.01) % 1);
      const ex = sx + Math.sin(state.elapsed * 2.8 + i * 1.9) * 32 * cycle;
      const ey = sy - 10 - cycle * 92;
      const a = (1 - cycle);
      ctx.fillStyle = `rgba(255, 168, 56, ${a * 0.34})`;
      ctx.beginPath(); ctx.arc(ex, ey, 6.2 * (1 - cycle * 0.4), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255, 232, 134, ${a * 0.92})`;
      ctx.beginPath(); ctx.arc(ex, ey, 2.5 * (1 - cycle * 0.4), 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.phase === 'DUSK' || state.phase === 'NIGHT') {
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 147 + Math.sin(state.elapsed * 0.9 + i) * 42) % (viewW - 120)) + 60;
      const fy = viewH - 210 + ((i * 53) % 165) + Math.cos(state.elapsed * 1.6 + i * 2) * 14;
      const glow = 0.45 + 0.55 * Math.sin(state.elapsed * 3.5 + i * 1.7);
      ctx.fillStyle = `rgba(180, 245, 148, ${glow * 0.24})`;
      ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(235, 255, 178, ${glow * 0.85})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // 4. Re-highlight glowing predator eyes through night darkness!
  if (ambientAlpha > 0.26) {
    for (const c of state.creatures) {
      const { sx, sy } = worldToScreen(c.x, c.y);
      if (sx < -40 || sx > viewW + 40 || sy < -40 || sy > viewH + 40) continue;
      ctx.save();
      if (c.kind === 'mireStalker') {
        ctx.fillStyle = '#8affff'; ctx.shadowColor = '#5ce6ff'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(sx - 5.5, sy - 43, 3.6, 0, Math.PI * 2); ctx.arc(sx + 5.5, sy - 43, 3.6, 0, Math.PI * 2); ctx.fill();
      } else if (c.kind === 'ashWolf') {
        ctx.fillStyle = '#ff8038'; ctx.shadowColor = '#ff5e24'; ctx.shadowBlur = 12;
        const flip = Math.cos(c.facing) < 0 ? -1 : 1;
        ctx.beginPath(); ctx.arc(sx + 25 * flip, sy - 16, 3.4, 0, Math.PI * 2); ctx.fill();
      } else if (c.kind === 'frostLeviathan') {
        ctx.fillStyle = c.carapaceCrackedSec > 0 ? '#ffd078' : '#a8f8ff';
        ctx.shadowColor = c.carapaceCrackedSec > 0 ? '#ff9d3b' : '#5ce6ff'; ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(sx + Math.cos(c.facing) * 16 - Math.sin(c.facing) * 8, sy + Math.sin(c.facing) * 16 + Math.cos(c.facing) * 8, 4.2, 0, Math.PI * 2);
        ctx.arc(sx + Math.cos(c.facing) * 16 + Math.sin(c.facing) * 8, sy + Math.sin(c.facing) * 16 - Math.cos(c.facing) * 8, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 5. Low drifting ground mist across Sunken Fen & shoreline on Dusk/Night + subtle cinematic phase vignette
  if (state.phase === 'DUSK' || state.phase === 'NIGHT') {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const mx = ((state.elapsed * (14 + i * 4) + i * 340) % (viewW + 460)) - 230;
      const my = viewH - 72 - i * 18;
      const mg = ctx.createRadialGradient(mx, my, 18, mx, my, 230);
      mg.addColorStop(0, state.phase === 'NIGHT' ? 'rgba(116, 172, 196, 0.14)' : 'rgba(176, 196, 182, 0.13)');
      mg.addColorStop(1, 'rgba(120, 168, 184, 0)');
      ctx.fillStyle = mg; ctx.fillRect(mx - 230, my - 72, 460, 144);
    }
    ctx.restore();
  }

  // Subtle phase-adaptive storybook edge vignette (keeps center 100% vivid & HUD crisp!)
  ctx.save();
  const vig = ctx.createRadialGradient(viewW * 0.5, viewH * 0.48, viewW * 0.34, viewW * 0.5, viewH * 0.5, viewW * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, state.phase === 'DAWN' ? 'rgba(54, 30, 14, 0.18)'
    : state.phase === 'DAY' ? 'rgba(24, 22, 16, 0.14)'
      : state.phase === 'DUSK' ? 'rgba(26, 14, 28, 0.24)' : 'rgba(5, 10, 22, 0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();

  // 6. Weather layer: Fen Fog, Slanting Sleet / Snowflakes + Wet Splash Rings (strictly outside Shelter!)
  const wSpec = getWeatherSpec(state.weather.id);
  const intens = state.weather.intensity;
  if (wSpec.fogAlpha * intens > 0.02) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const drift = ((state.elapsed * (18 + i * 5) + i * 240) % (viewW + 520)) - 260;
      const fy = 105 + i * 115;
      const fog = ctx.createRadialGradient(drift, fy, 20, drift, fy, 270);
      fog.addColorStop(0, `rgba(148, 186, 190, ${wSpec.fogAlpha * intens * 0.46})`);
      fog.addColorStop(1, 'rgba(148, 186, 190, 0)');
      ctx.fillStyle = fog; ctx.fillRect(drift - 270, fy - 140, 540, 280);
    }
    ctx.restore();
  }

  if (state.weather.id === 'SLEET_SQUALL' && intens > 0.1) {
    ctx.save();
    const isSnow = (state.world.snowCover ?? 0) > 0.45;
    ctx.strokeStyle = isSnow ? `rgba(224, 244, 255, ${0.62 * intens})` : `rgba(192, 232, 252, ${0.52 * intens})`;
    ctx.lineWidth = isSnow ? 2.1 : 1.7;
    for (let i = 0; i < 125; i++) {
      const rx = ((i * 113 + state.elapsed * -280) % (viewW + 180) + viewW + 180) % (viewW + 180) - 90;
      const ry = ((i * 79 + state.elapsed * (isSnow ? 380 : 520)) % (viewH + 120));
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 24); ctx.stroke();
      if (isSnow && i % 3 === 0) {
        ctx.fillStyle = 'rgba(240, 250, 255, 0.82)';
        ctx.beginPath(); ctx.arc(rx - 6, ry + 12, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (i % 5 === 0) {
        const wx = cam.x + (rx - viewW * 0.5) / cam.zoom;
        const wy = cam.y + (ry - viewH * 0.5) / cam.zoom;
        if (!isPointSheltered(state, wx, wy)) {
          ctx.beginPath(); ctx.ellipse(rx - 14, ry + 25, 6, 2.5, 0, 0, Math.PI * 2); ctx.stroke();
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
