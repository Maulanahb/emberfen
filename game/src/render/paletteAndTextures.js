import { hash2D } from '../core/seededRandom.js';

export const INK = '#241912';
export const SOFT_INK = 'rgba(36, 25, 18, 0.68)';
export const WARM_OUTLINE = '#2e2017';

export function createGroundPatterns(ctx) {
  const specs = {
    clearing: { base: '#6f7848', blotchA: '#5f683d', blotchB: '#898d56', stroke: '#4a522f', speck: '#c8ac64', moss: '#7c8a4f' },
    pines: { base: '#3d5139', blotchA: '#31422e', blotchB: '#516645', stroke: '#253624', speck: '#c9883e', moss: '#4e6946' },
    quarry: { base: '#756d5f', blotchA: '#635c50', blotchB: '#8b8170', stroke: '#4d473d', speck: '#b8aa92', moss: '#656c54' },
    fen: { base: '#2e4541', blotchA: '#243835', blotchB: '#3d5952', stroke: '#1b2c2a', speck: '#699186', moss: '#405e53' },
    snowTundra: { base: '#c5d8e6', blotchA: '#a5bfd4', blotchB: '#e1eef7', stroke: '#87a6bf', speck: '#ffffff', moss: '#b2cadb' },
  };
  const patterns = {};
  for (const [key, pal] of Object.entries(specs)) {
    const size = 256;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const g = off.getContext('2d');
    g.fillStyle = pal.base;
    g.fillRect(0, 0, size, size);

    // Layer 1: Soft watercolor/gouache soil & moss patches (tiled seamlessly)
    for (let i = 0; i < 64; i++) {
      const cx = hash2D(i, 1, key.length * 17) * size;
      const cy = hash2D(i, 2, key.length * 17) * size;
      const rx = 18 + hash2D(i, 3, key.length * 17) * 40;
      const ry = 10 + hash2D(i, 4, key.length * 17) * 24;
      g.fillStyle = i % 3 === 0 ? pal.moss : i % 2 === 0 ? pal.blotchA : pal.blotchB;
      g.globalAlpha = key === 'snowTundra' ? 0.34 : 0.28;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          g.beginPath();
          g.ellipse(cx + ox, cy + oy, rx, ry, (i % 7) * 0.35, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    // Layer 2: Painterly ink-hatching grass/wind/slate brushstrokes
    g.globalAlpha = key === 'snowTundra' ? 0.42 : 0.44;
    g.lineWidth = 1.35;
    for (let i = 0; i < 115; i++) {
      const x = hash2D(i, 7, key.length * 29) * size;
      const y = hash2D(i, 8, key.length * 29) * size;
      const len = 6 + hash2D(i, 9, key.length * 29) * 14;
      g.strokeStyle = i % 4 === 0 ? pal.speck : pal.stroke;
      g.beginPath();
      if (key === 'quarry') {
        g.moveTo(x, y); g.lineTo(x + len, y + (i % 2 === 0 ? 3 : -2));
      } else if (key === 'snowTundra') {
        g.moveTo(x, y); g.quadraticCurveTo(x + len * 0.5, y - 3, x + len * 1.4, y + 1);
      } else {
        g.moveTo(x, y); g.quadraticCurveTo(x + len * 0.4, y - 5, x + len * 0.85, y - 1);
      }
      g.stroke();
    }

    // Layer 3: Fine botanical stippling (fallen pine needles, frost glint, mineral grit)
    for (let i = 0; i < 90; i++) {
      const x = hash2D(i, 13, key.length * 37) * size;
      const y = hash2D(i, 14, key.length * 37) * size;
      g.fillStyle = i % 2 === 0 ? pal.speck : pal.stroke;
      g.globalAlpha = key === 'snowTundra' ? 0.52 : 0.34;
      g.beginPath();
      g.arc(x, y, 1.1 + hash2D(i, 15, key.length * 37) * 1.4, 0, Math.PI * 2);
      g.fill();
    }
    // Layer 4: Subtle storybook watercolor paper-grain wash
    for (let i = 0; i < 55; i++) {
      const gx = hash2D(i, 21, key.length * 43) * size;
      const gy = hash2D(i, 22, key.length * 43) * size;
      g.fillStyle = i % 2 === 0 ? '#f7ecd6' : '#1f1610';
      g.globalAlpha = 0.065;
      g.fillRect(gx, gy, 4 + hash2D(i, 23, 43) * 9, 1.8);
    }
    g.globalAlpha = 1;
    patterns[key] = ctx.createPattern(off, 'repeat');
  }
  return patterns;
}

export function drawWoodcutPanel(ctx, x, y, w, h, radius = 9, fill = 'rgba(24, 18, 13, 0.92)', border = '#cfa04c') {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 5, 4, 0.48)';
  ctx.beginPath(); ctx.roundRect(x + 2, y + 4, w, h, radius); ctx.fill();

  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.1; ctx.strokeStyle = border; ctx.stroke();

  ctx.beginPath(); ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, Math.max(2, radius - 2.5));
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(248, 218, 146, 0.25)'; ctx.stroke();

  ctx.fillStyle = '#e3b560';
  for (const [rx, ry] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
