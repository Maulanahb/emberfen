import { getActiveLightSources } from '../world/lightingField.js';

function getShadowVector(state, x, y) {
  // Night: radial shadow cast outward away from nearest active Hearth / Brazier / Beacon!
  if (state.darkness > 0.42) {
    let best = null;
    let bestDist = 360;
    for (const src of getActiveLightSources(state)) {
      const d = Math.hypot(x - src.x, y - src.y);
      if (d > 14 && d < bestDist) {
        bestDist = d;
        best = src;
      }
    }
    if (best) {
      const ang = Math.atan2(y - best.y, x - best.x);
      const len = 0.55 + Math.min(0.85, bestDist / 240);
      return { dx: Math.cos(ang) * len, dy: Math.sin(ang) * len * 0.65, alpha: 0.36 };
    }
  }
  // Dawn/Day/Dusk: crisp sun-driven cast shadows lengthening dramatically at Dawn & Dusk!
  const sunT = Math.min(1, Math.max(0, state.dayProgress / 0.68));
  const ang = -2.45 + sunT * 2.05;
  const stretch = state.phase === 'DUSK' || state.phase === 'DAWN' ? 1.25 : 0.72;
  return { dx: Math.cos(ang) * stretch, dy: Math.sin(ang) * stretch * 0.52 + 0.25, alpha: state.phase === 'DUSK' ? 0.30 : 0.26 };
}

function drawCastShadow(ctx, x, y, rx, height, vec) {
  ctx.save();
  ctx.translate(x, y + 6);
  ctx.fillStyle = `rgba(12, 10, 14, ${vec.alpha})`;
  ctx.beginPath();
  ctx.ellipse(vec.dx * height * 0.48, vec.dy * height * 0.38, rx * (1 + Math.abs(vec.dx) * 0.55), Math.max(6, rx * 0.42), Math.atan2(vec.dy, vec.dx) * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderDynamicShadows(ctx, state, view) {
  const { left, top, right, bottom } = view;

  for (const node of state.world.nodes) {
    if (node.submerged || node.x < left - 60 || node.x > right + 60 || node.y < top - 60 || node.y > bottom + 60) continue;
    const h = node.depleted ? 14 : (node.kind === 'pineTree' || node.kind === 'birchTree' ? 62 : 28);
    drawCastShadow(ctx, node.x, node.y, node.radius * (node.depleted ? 0.65 : 1.05), h, getShadowVector(state, node.x, node.y));
  }

  for (const st of state.world.structures) {
    if (st.hp <= 0 || st.type === 'snare' || st.type === 'hearth') continue;
    const h = st.type === 'beacon' ? 78 : st.type === 'shelter' ? 54 : st.type === 'brazier' ? 46 : 30;
    drawCastShadow(ctx, st.x, st.y, st.radius * 1.15, h, getShadowVector(state, st.x, st.y));
  }

  for (const c of state.creatures) {
    drawCastShadow(ctx, c.x, c.y, c.radius * 1.15, c.kind === 'mireStalker' || c.kind === 'frostLeviathan' ? 54 : 30, getShadowVector(state, c.x, c.y));
  }

  const p = state.player;
  drawCastShadow(ctx, p.x, p.y, 18, 38, getShadowVector(state, p.x, p.y));
}
