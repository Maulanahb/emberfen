import { ITEMS } from '../config/constants.js';

export function getActiveLightSources(state) {
  const sources = [];
  const p = state.player;
  const activeSlot = state.inventory.hotbar[p.activeSlot];
  const equipped = activeSlot ? ITEMS[activeSlot.item] : null;

  if (equipped?.lightRadius) {
    sources.push({
      x: p.x + Math.cos(p.facing) * 14,
      y: p.y + Math.sin(p.facing) * 14,
      radius: equipped.lightRadius,
      warmth: equipped.id === 'lantern' ? 14 : 9,
      color: equipped.id === 'lantern' ? 'cyan' : 'amber',
      wardsStalker: Boolean(equipped.wardsStalker || equipped.repelsWolf),
    });
  }

  for (const s of state.world.structures) {
    if (s.hp <= 0) continue;
    if (s.type === 'hearth' && s.fuel > 0) {
      const ratio = Math.min(1, s.fuel / 100);
      sources.push({
        x: s.x,
        y: s.y,
        radius: 175 + ratio * 155,
        warmth: 18 + ratio * 22,
        color: 'amber',
        wardsStalker: true,
        isHearth: true,
      });
    } else if (s.type === 'brazier' && s.relayLit && !(s.frozenSec > 0)) {
      sources.push({
        x: s.x,
        y: s.y,
        radius: state.world.overchargeSec > 0 ? 245 : 192,
        warmth: 15,
        color: 'amber',
        wardsStalker: true,
        isBrazier: true,
      });
    } else if (s.type === 'beacon' && s.stage > 0) {
      sources.push({
        x: s.x,
        y: s.y,
        radius: 150 + s.stage * 85,
        warmth: 12 + s.stage * 6,
        color: 'gold',
        wardsStalker: true,
      });
    }
  }

  // Active Ember Flask fire-pools illuminate darkness and ward threats!
  for (const fp of state.world.firePools ?? []) {
    sources.push({
      x: fp.x,
      y: fp.y,
      radius: fp.lightRadius,
      warmth: 14,
      color: 'amber',
      wardsStalker: true,
    });
  }
  return sources;
}

export function getLightLevelAt(state, x, y) {
  let maxLight = Math.max(0, 1 - state.darkness);
  for (const src of getActiveLightSources(state)) {
    const dist = Math.hypot(x - src.x, y - src.y);
    if (dist < src.radius) {
      const contrib = Math.min(1, (1 - dist / src.radius) * 1.45);
      if (contrib > maxLight) maxLight = contrib;
    }
  }
  return maxLight;
}

export function isPointWarded(state, x, y) {
  if (state.player.wardPulseSec > 0 && Math.hypot(x - state.player.x, y - state.player.y) < 280) return true;
  for (const src of getActiveLightSources(state)) {
    if (!src.wardsStalker) continue;
    if (Math.hypot(x - src.x, y - src.y) < src.radius * 0.92) return true;
  }
  return false;
}

export function isPointSheltered(state, x, y) {
  for (const s of state.world.structures) {
    if (s.type === 'shelter' && s.hp > 0 && Math.hypot(x - s.x, y - s.y) < 135) return true;
  }
  return false;
}

export function getNearestHearth(state, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const s of state.world.structures) {
    if (s.type === 'hearth' && s.hp > 0) {
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < bestDist) {
        best = s;
        bestDist = d;
      }
    }
  }
  return best ? { hearth: best, dist: bestDist } : null;
}
