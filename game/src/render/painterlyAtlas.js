import { hash2D } from '../core/seededRandom.js';
import { INK } from './paletteAndTextures.js';

function makeSprite(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  return { canvas: c, w, h, ox: w * 0.5, oy: h - 22 };
}

/** Offscreen hand-painted gouache & ink botanical sprites cached once at boot for crisp 60 FPS detail. */
export function createPainterlyAtlas() {
  const spruce = makeSprite(144, 168, (g, w, h) => {
    const cx = w * 0.5;
    const base = h - 22;
    // Exposed gnarled roots & textured pine trunk
    g.strokeStyle = INK; g.lineWidth = 2.2; g.fillStyle = '#4e311d';
    g.beginPath();
    g.moveTo(cx - 18, base + 4); g.quadraticCurveTo(cx - 9, base - 2, cx - 8, base - 30);
    g.lineTo(cx + 8, base - 30); g.quadraticCurveTo(cx + 9, base - 2, cx + 19, base + 4);
    g.lineTo(cx + 5, base + 1); g.lineTo(cx - 5, base + 2); g.closePath();
    g.fill(); g.stroke();
    // Bark fissures & moss base
    g.strokeStyle = '#2c1a0e'; g.lineWidth = 1.4;
    for (const bx of [-4, 1, 5]) { g.beginPath(); g.moveTo(cx + bx, base - 2); g.lineTo(cx + bx - 1, base - 24); g.stroke(); }

    // 52 layered painterly drooping alpine boughs (deep shadow -> boreal spruce -> sunlit olive-gold tips)
    const tiers = [
      { y: base - 20, span: 54, h: 30, dark: '#162d20', mid: '#234630', lit: '#3b6a44' },
      { y: base - 44, span: 45, h: 28, dark: '#1a3625', mid: '#2a5438', lit: '#497d4f' },
      { y: base - 68, span: 35, h: 26, dark: '#1f3f2a', mid: '#346340', lit: '#599159' },
      { y: base - 92, span: 24, h: 25, dark: '#244a30', mid: '#3e7348', lit: '#6ca362' },
      { y: base - 114, span: 13, h: 22, dark: '#2c5838', mid: '#4d8754', lit: '#85b870' },
    ];
    for (let t = 0; t < tiers.length; t++) {
      const tr = tiers[t];
      // Drooping ink-bordered bough silhouette
      g.fillStyle = tr.dark; g.strokeStyle = INK; g.lineWidth = 2.0;
      g.beginPath();
      g.moveTo(cx, tr.y - tr.h);
      for (let i = 1; i <= 5; i++) {
        const u = i / 5;
        g.lineTo(cx + tr.span * u, tr.y - tr.h * (1 - u * 0.92) + (i % 2 === 0 ? 5 : -2));
      }
      g.quadraticCurveTo(cx + tr.span * 0.55, tr.y + 8, cx, tr.y + 1);
      g.quadraticCurveTo(cx - tr.span * 0.55, tr.y + 8, cx - tr.span, tr.y - 2);
      for (let i = 4; i >= 1; i--) {
        const u = i / 5;
        g.lineTo(cx - tr.span * u, tr.y - tr.h * (1 - u * 0.92) + (i % 2 === 0 ? 5 : -2));
      }
      g.closePath(); g.fill(); g.stroke();

      // Layered needle-cluster brushstrokes
      for (let i = 0; i < 12; i++) {
        const rx = (hash2D(t * 19 + i, 1, 11) - 0.5) * tr.span * 1.55;
        const ry = tr.y - hash2D(t * 19 + i, 2, 11) * tr.h * 0.78;
        g.fillStyle = rx > -4 ? tr.lit : tr.mid;
        g.beginPath(); g.ellipse(cx + rx, ry, 7.5, 4.2, rx * 0.018, 0, Math.PI * 2); g.fill();
      }
      // Fine pine-needle hatch strokes
      g.strokeStyle = '#92c478'; g.globalAlpha = 0.45; g.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) {
        const rx = 2 + hash2D(t * 13 + i, 3, 19) * tr.span * 0.75;
        const ry = tr.y - hash2D(t * 13 + i, 4, 19) * tr.h * 0.7;
        g.beginPath(); g.moveTo(cx + rx, ry); g.lineTo(cx + rx + 5, ry + 4); g.stroke();
      }
      g.globalAlpha = 1;
    }
  });

  const birch = makeSprite(140, 164, (g, w, h) => {
    const cx = w * 0.5;
    const base = h - 22;
    // Tapered chalk-white birch trunk with weathered fissures & forked branches
    g.strokeStyle = INK; g.lineWidth = 2.1; g.fillStyle = '#ddd6c5';
    g.beginPath();
    g.moveTo(cx - 12, base + 3); g.quadraticCurveTo(cx - 6, base - 16, cx - 5, base - 56);
    g.lineTo(cx + 5, base - 56); g.quadraticCurveTo(cx + 6, base - 16, cx + 13, base + 3);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b9b09c';
    g.beginPath(); g.moveTo(cx - 10, base + 2); g.lineTo(cx - 5, base - 54); g.lineTo(cx - 1, base - 54); g.lineTo(cx - 2, base + 2); g.closePath(); g.fill();
    g.strokeStyle = '#363029'; g.lineWidth = 1.8;
    for (const [by, len] of [[-6, 7], [-15, 6], [-24, 8], [-34, 5], [-43, 6]]) {
      g.beginPath(); g.moveTo(cx - 4, base + by); g.lineTo(cx - 4 + len, base + by - 1); g.stroke();
    }

    // Painterly layered autumn gouache foliage (62 organic leaf dabs — zero plain circles!)
    const palette = ['#8f3e1d', '#b55624', '#cf7429', '#e39933', '#f2be49', '#ffe17a'];
    for (let i = 0; i < 62; i++) {
      const ang = hash2D(i, 1, 71) * Math.PI * 2;
      const rad = Math.sqrt(hash2D(i, 2, 71)) * 42;
      const lx = cx + Math.cos(ang) * rad * 1.12;
      const ly = base - 74 + Math.sin(ang) * rad * 0.86;
      const lightScore = ((lx - cx) * 0.65 - (ly - (base - 74)) * 0.95 + 42) / 84;
      const ci = Math.min(palette.length - 1, Math.max(0, Math.floor(lightScore * palette.length)));
      g.fillStyle = palette[ci];
      g.strokeStyle = ci <= 1 ? INK : 'rgba(30, 18, 10, 0.45)';
      g.lineWidth = ci <= 1 ? 1.7 : 0.9;
      g.beginPath();
      g.ellipse(lx, ly, 8 + hash2D(i, 3, 71) * 7, 5 + hash2D(i, 4, 71) * 4.5, ang * 0.5, 0, Math.PI * 2);
      g.fill(); g.stroke();
    }
  });

  const snowSpruce = makeSprite(144, 168, (g, w, h) => {
    g.drawImage(spruce.canvas, 0, 0);
    // Frosted snow-laden upper pine boughs for Night 5 Glacier Whiteout!
    const cx = w * 0.5;
    const base = h - 22;
    for (const [yOff, span] of [[-28, 44], [-52, 36], [-76, 27], [-100, 18], [-122, 10]]) {
      g.fillStyle = 'rgba(222, 240, 252, 0.88)';
      g.strokeStyle = 'rgba(72, 104, 130, 0.55)'; g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(cx, base + yOff - 14);
      g.quadraticCurveTo(cx + span * 0.5, base + yOff - 4, cx + span, base + yOff + 2);
      g.quadraticCurveTo(cx + span * 0.35, base + yOff + 5, cx, base + yOff - 2);
      g.quadraticCurveTo(cx - span * 0.35, base + yOff + 5, cx - span, base + yOff + 2);
      g.quadraticCurveTo(cx - span * 0.5, base + yOff - 4, cx, base + yOff - 14);
      g.fill(); g.stroke();
    }
  });

  return { spruce, birch, snowSpruce };
}
