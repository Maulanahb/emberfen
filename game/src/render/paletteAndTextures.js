import { hash2D } from '../core/seededRandom.js';

export const INK = '#17110d';
export const WARM_OUTLINE = '#291c13';

export function createGroundPatterns(ctx) {
  // Distinctive Nordic Autumn Taiga & Glacier Valley palette (breaks away from dark-olive swamp cluster!)
  const specs = {
    clearing: { base: '#797f4d', blotchA: '#6b7142', blotchB: '#94945c', stroke: '#545b35', speck: '#bfa867' },
    pines: { base: '#44593e', blotchA: '#384b34', blotchB: '#596e4b', stroke: '#2c3d29', speck: '#c48f45' },
    quarry: { base: '#7d7567', blotchA: '#6c6558', blotchB: '#948a78', stroke: '#554f45', speck: '#b0a48e' },
    fen: { base: '#344c47', blotchA: '#2a3e3b', blotchB: '#446159', stroke: '#20322f', speck: '#64877c' },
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

    for (let i = 0; i < 46; i++) {
      const cx = hash2D(i, 1, key.length * 17) * size;
      const cy = hash2D(i, 2, key.length * 17) * size;
      const rx = 24 + hash2D(i, 3, key.length * 17) * 44;
      const ry = 14 + hash2D(i, 4, key.length * 17) * 26;
      g.fillStyle = i % 2 === 0 ? pal.blotchA : pal.blotchB;
      g.globalAlpha = 0.25;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          g.beginPath();
          g.ellipse(cx + ox, cy + oy, rx, ry, (i % 5) * 0.4, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    g.globalAlpha = 0.36;
    g.lineWidth = 1.3;
    for (let i = 0; i < 76; i++) {
      const x = hash2D(i, 7, key.length * 29) * size;
      const y = hash2D(i, 8, key.length * 29) * size;
      const len = 7 + hash2D(i, 9, key.length * 29) * 12;
      g.strokeStyle = i % 3 === 0 ? pal.speck : pal.stroke;
      g.beginPath();
      if (key === 'quarry') {
        g.moveTo(x, y);
        g.lineTo(x + len, y + (i % 2 === 0 ? 3 : -2));
      } else {
        g.moveTo(x, y);
        g.quadraticCurveTo(x + len * 0.5, y - 4, x + len, y - 1);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    patterns[key] = ctx.createPattern(off, 'repeat');
  }
  return patterns;
}

export function drawWoodcutPanel(ctx, x, y, w, h, radius = 9, fill = 'rgba(26, 20, 15, 0.92)', border = '#c99744') {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 5, 0.44)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 4, w, h, radius);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, Math.max(2, radius - 2.5));
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(246, 214, 140, 0.26)';
  ctx.stroke();

  ctx.fillStyle = '#dfb05b';
  for (const [rx, ry] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
