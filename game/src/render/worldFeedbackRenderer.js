import { getRecipeById } from '../config/recipes.js';
import { canPlaceStructureAt } from '../survival/buildingSystem.js';
import { INK } from './paletteAndTextures.js';

export function renderWorldFeedback(ctx, state, input) {
  // 1. Placement ghost preview when building a camp structure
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
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, recipe.buildType === 'shelter' ? 54 : 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 12px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5dc';
      ctx.fillText(valid ? `CLICK TO BUILD ${recipe.name.toUpperCase()}` : 'CANNOT PLACE HERE', 0, -34);
      ctx.restore();
    }
  }

  // 2. Weapon / tool swing smear arcs
  for (const sl of state.fx.slashes) {
    const alpha = 1 - sl.age / sl.life;
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.strokeStyle = sl.color;
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = 7 * alpha;
    ctx.beginPath();
    ctx.arc(0, 0, sl.reach * 0.72, -0.78, 0.78);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Particles (wood chips, flint sparks, embers, blood, snare steel)
  for (const pt of state.fx.particles) {
    const alpha = Math.max(0, 1 - pt.age / pt.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Floating crisp combat & pickup callouts
  for (const pop of state.fx.popups) {
    const alpha = Math.min(1, (1 - pop.age / pop.life) * 1.45);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${Math.round(15 * pop.scale)}px Segoe UI, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
