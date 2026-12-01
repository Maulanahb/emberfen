import { getActiveLightSources } from '../world/lightingField.js';

function getShadowVector(state, x, y) {
  // Night: radial shadow cast outward away from nearest active Hearth / Brazier / Beacon!
  if (state.darkness > 0.42) {
    let best = null;
    let bestDist = 370;
    for (const src of getActiveLightSources(state)) {
      const d = Math.hypot(x - src.x, y - src.y);
      if (d > 14 && d < bestDist) {
        bestDist = d;
        best = src;
      }
    }
    if (best) {
      const ang = Math.atan2(y - best.y, x - best.x);
      const len = 0.58 + Math.min(0.88, bestDist / 235);
      return { dx: Math.cos(ang) * len, dy: Math.sin(ang) * len * 0.65, alpha: 0.36 };
    }
  }
  // Dawn/Day/Dusk: crisp sun-driven cast shadows lengthening dramatically at Dawn & Dusk!
  const sunT = Math.min(1, Math.max(0, state.dayProgress / 0.68));
  const ang = -2.45 + sunT * 2.05;
  const stretch = state.phase === 'DUSK' || state.phase === 'DAWN' ? 1.32 : 0.76;
  return { dx: Math.cos(ang) * stretch, dy: Math.sin(ang) * stretch * 0.52 + 0.25, alpha: state.phase === 'DUSK' ? 0.31 : 0.26 };
}

/** 2-layer storybook gouache shadow: soft cool-indigo penumbra + grounded inner core. */
function drawCastShadow(ctx, x, y, rx, height, vec) {
  const ox = vec.dx * height * 0.48;
  const oy = vec.dy * height * 0.38;
  const radX = rx * (1 + Math.abs(vec.dx) * 0.56);
  const radY = Math.max(6, rx * 0.42);
  const rot = Math.atan2(vec.dy, vec.dx) * 0.35;

  ctx.save();
  ctx.translate(x, y + 6);
  ctx.fillStyle = `rgba(16, 20, 34, ${vec.alpha * 0.44})`;
  ctx.beginPath(); ctx.ellipse(ox * 1.12, oy * 1.12, radX * 1.30, radY * 1.28, rot, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(14, 12, 18, ${vec.alpha * 0.78})`;
  ctx.beginPath(); ctx.ellipse(ox * 0.86, oy * 0.86, radX * 0.92, radY * 0.88, rot, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function renderDynamicShadows(ctx, state, view) {
  const { left, top, right, bottom } = view;

  for (const node of state.world.nodes) {
    if (node.submerged || node.x < left - 60 || node.x > right + 60 || node.y < top - 60 || node.y > bottom + 60) continue;
    const h = node.depleted ? 14 : (node.kind === 'pineTree' || node.kind === 'birchTree' ? 64 : 28);
    drawCastShadow(ctx, node.x, node.y, node.radius * (node.depleted ? 0.65 : 1.05), h, getShadowVector(state, node.x, node.y));
  }

  for (const sh of state.world.shrines ?? []) {
    if (sh.x < left - 60 || sh.x > right + 60 || sh.y < top - 60 || sh.y > bottom + 60) continue;
    drawCastShadow(ctx, sh.x, sh.y, 18, 44, getShadowVector(state, sh.x, sh.y));
  }

  for (const st of state.world.structures) {
    if (st.hp <= 0 || st.type === 'snare' || st.type === 'hearth' || st.type === 'tidalWeir') continue;
    const h = st.type === 'beacon' ? 80 : st.type === 'shelter' ? 56 : st.type === 'brazier' ? 46 : 30;
    drawCastShadow(ctx, st.x, st.y, st.radius * 1.15, h, getShadowVector(state, st.x, st.y));
  }

  for (const c of state.creatures) {
    drawCastShadow(ctx, c.x, c.y, c.radius * 1.15, c.kind === 'mireStalker' || c.kind === 'frostLeviathan' ? 54 : 30, getShadowVector(state, c.x, c.y));
  }

  if (state.companion) {
    drawCastShadow(ctx, state.companion.x, state.companion.y, 15, 24, getShadowVector(state, state.companion.x, state.companion.y));
  }

  const p = state.player;
  drawCastShadow(ctx, p.x, p.y, 18, 38, getShadowVector(state, p.x, p.y));
}
