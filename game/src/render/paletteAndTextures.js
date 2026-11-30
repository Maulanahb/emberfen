import { hash2D } from '../core/seededRandom.js';

export const INK = '#16110e';
export const WARM_OUTLINE = '#261b14';

export function createGroundPatterns(ctx) {
  const specs = {
    clearing: { base: '#66744a', blotchA: '#5b6840', blotchB: '#7a895a', stroke: '#465232', speck: '#8d9b69' },
    pines: { base: '#3e533b', blotchA: '#344732', blotchB: '#4d6546', stroke: '#273826', speck: '#5d7452' },
    quarry: { base: '#6d695e', blotchA: '#5f5b51', blotchB: '#807b6f', stroke: '#49453e', speck: '#948e80' },
    fen: { base: '#314541', blotchA: '#283936', blotchB: '#3f5750', stroke: '#1f2e2b', speck: '#527067' },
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

    // Painterly organic terrain blotches wrapped seamlessly across tile edges
    for (let i = 0; i < 42; i++) {
      const cx = hash2D(i, 1, key.length * 17) * size;
      const cy = hash2D(i, 2, key.length * 17) * size;
      const rx = 24 + hash2D(i, 3, key.length * 17) * 44;
      const ry = 14 + hash2D(i, 4, key.length * 17) * 26;
      const col = i % 2 === 0 ? pal.blotchA : pal.blotchB;
      g.fillStyle = col;
      g.globalAlpha = 0.24;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          g.beginPath();
          g.ellipse(cx + ox, cy + oy, rx, ry, (i % 5) * 0.4, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    // Fine hand-inked woodcut hatch strokes, pine needles, or slate fissures
    g.globalAlpha = 0.34;
    g.lineWidth = 1.25;
    for (let i = 0; i < 72; i++) {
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

export function drawWoodcutPanel(ctx, x, y, w, h, radius = 9, fill = 'rgba(26, 20, 15, 0.92)', border = '#c49444') {
  ctx.save();
  // Soft carved drop shadow
  ctx.fillStyle = 'rgba(8, 6, 5, 0.42)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 4, w, h, radius);
  ctx.fill();

  // Main woodcut slate fill
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = border;
  ctx.stroke();

  // Inner parchment hairline + subtle top sheen
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, Math.max(2, radius - 2.5));
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(244, 212, 138, 0.25)';
  ctx.stroke();

  // 4 tiny hammered brass corner rivets
  ctx.fillStyle = '#d9ac59';
  for (const [rx, ry] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
