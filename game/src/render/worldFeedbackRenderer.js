import { getRecipeById } from '../config/recipes.js';
import { canPlaceStructureAt } from '../survival/buildingSystem.js';
import { INK } from './paletteAndTextures.js';

export function renderWorldFeedback(ctx, state, input) {
  // 1. Placement ghost preview when building camp structures / Braziers
  if (state.player.buildRecipeId) {
    const recipe = getRecipeById(state.player.buildRecipeId);
    if (recipe?.buildType) {
      const gx = input.mouse.worldX;
      const gy = input.mouse.worldY;
      const valid = canPlaceStructureAt(state, recipe.buildType, gx, gy);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.fillStyle = valid ? 'rgba(118, 224, 146, 0.25)' : 'rgba(235, 86, 76, 0.28)';
      ctx.strokeStyle = valid ? '#7ef09e' : '#ff6b61';
      ctx.lineWidth = 2.4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(0, 0, recipe.buildType === 'shelter' ? 54 : 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '700 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff5dc';
      ctx.fillText(valid ? `CLICK TO BUILD ${recipe.name.toUpperCase()}` : 'CANNOT PLACE HERE', 0, -34);
      ctx.restore();
    }
  }

  // 2. Crackling Ember Flask Fire-Pools (crisp volcanic rim glow so Boss jaws stay razor-sharp!)
  for (const fp of state.world.firePools ?? []) {
    const fade = Math.min(1, fp.life / 1.5);
    ctx.save();
    ctx.translate(fp.x, fp.y);
    ctx.fillStyle = `rgba(245, 92, 24, ${0.15 * fade})`;
    ctx.strokeStyle = `rgba(255, 168, 56, ${0.86 * fade})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 0, fp.radius, fp.radius * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + state.elapsed * 1.4;
      const ox = Math.cos(a) * (fp.radius * 0.78);
      const oy = Math.sin(a) * (fp.radius * 0.44);
      ctx.fillStyle = `rgba(255, 134, 34, ${0.84 * fade})`;
      ctx.beginPath(); ctx.moveTo(ox - 5, oy); ctx.quadraticCurveTo(ox, oy - 15, ox + 5, oy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(255, 234, 128, ${0.90 * fade})`;
      ctx.beginPath(); ctx.arc(ox, oy - 4, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 3. Tossed Scented Meat Baits & Noise Ripples
  for (const b of state.world.baits ?? []) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.strokeStyle = 'rgba(235, 118, 92, 0.48)'; ctx.lineWidth = 1.8; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 32 + Math.sin(state.elapsed * 4) * 5, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#c44b43'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5e8cc'; ctx.beginPath(); ctx.arc(-4, -1, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const rp of state.fx.ripples ?? []) {
    const t = rp.age / rp.life;
    ctx.save();
    ctx.strokeStyle = rp.color; ctx.globalAlpha = 1 - t; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(rp.x, rp.y, 14 + rp.maxR * t, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // 4. Bow Arrows & Thrown Ember Flasks
  for (const pr of state.world.projectiles ?? []) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(pr.angle);
    if (pr.kind === 'arrow') {
      ctx.strokeStyle = '#ffe599'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(12, 0); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(10, -3.5); ctx.lineTo(18, 0); ctx.lineTo(10, 3.5); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#ff7d29'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Weapon swing arcs, particles & crisp callouts
  for (const sl of state.fx.slashes) {
    const alpha = 1 - sl.age / sl.life;
    ctx.save(); ctx.translate(sl.x, sl.y); ctx.rotate(sl.angle);
    ctx.strokeStyle = sl.color; ctx.globalAlpha = alpha * 0.85; ctx.lineWidth = 7 * alpha;
    ctx.beginPath(); ctx.arc(0, 0, sl.reach * 0.72, -0.78, 0.78); ctx.stroke(); ctx.restore();
  }
  for (const pt of state.fx.particles) {
    const alpha = Math.max(0, 1 - pt.age / pt.life);
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  for (const pop of state.fx.popups) {
    const alpha = Math.min(1, (1 - pop.age / pop.life) * 1.45);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.font = `800 ${Math.round(15 * pop.scale)}px Segoe UI, sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
  }
}
