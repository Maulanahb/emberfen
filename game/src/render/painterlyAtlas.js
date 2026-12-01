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

/** Offscreen hand-painted gouache & ink botanical sprites — sculpted silhouettes readable at both 1280px and 256px. */
export function createPainterlyAtlas() {
  const spruce = makeSprite(144, 168, (g, w, h) => {
    const cx = w * 0.5;
    const base = h - 22;

    // Ground contact AO & gnarled roots + pine trunk
    g.fillStyle = 'rgba(12, 16, 10, 0.34)';
    g.beginPath(); g.ellipse(cx + 2, base + 4, 24, 9, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.1; g.fillStyle = '#52341e';
    g.beginPath();
    g.moveTo(cx - 15, base + 4); g.quadraticCurveTo(cx - 8, base - 2, cx - 7, base - 30);
    g.lineTo(cx + 7, base - 30); g.quadraticCurveTo(cx + 8, base - 2, cx + 16, base + 4);
    g.lineTo(cx + 4, base + 1); g.lineTo(cx - 4, base + 2); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#734b2c';
    g.fillRect(cx + 1, base - 28, 4, 28);

    // 5 crisp layered alpine bough tiers (rich shadow-to-sunlit gouache gradient)
    const tiers = [
      { y: base - 18, span: 51, h: 30, dark: '#173021', mid: '#254a32', lit: '#3f7349', rim: '#6ca362' },
      { y: base - 43, span: 43, h: 28, dark: '#1b3826', mid: '#2d593b', lit: '#4b8552', rim: '#7cb56b' },
      { y: base - 67, span: 34, h: 26, dark: '#20422d', mid: '#356843', lit: '#59965b', rim: '#8dc476' },
      { y: base - 90, span: 24, h: 24, dark: '#264d34', mid: '#40784b', lit: '#6ba864', rim: '#9fd182' },
      { y: base - 112, span: 13, h: 22, dark: '#2d5a3b', mid: '#4d8a55', lit: '#80ba70', rim: '#b2de8e' },
    ];
    for (let t = 0; t < tiers.length; t++) {
      const tr = tiers[t];
      const gr = g.createLinearGradient(cx - tr.span, tr.y, cx + tr.span, tr.y - tr.h);
      gr.addColorStop(0, tr.dark);
      gr.addColorStop(0.52, tr.mid);
      gr.addColorStop(0.86, tr.lit);
      gr.addColorStop(1, tr.rim);

      g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 2.0;
      g.beginPath();
      g.moveTo(cx, tr.y - tr.h);
      g.quadraticCurveTo(cx + tr.span * 0.55, tr.y - tr.h * 0.32, cx + tr.span, tr.y - 2);
      g.quadraticCurveTo(cx + tr.span * 0.52, tr.y + 8, cx, tr.y + 1);
      g.quadraticCurveTo(cx - tr.span * 0.52, tr.y + 8, cx - tr.span, tr.y - 2);
      g.quadraticCurveTo(cx - tr.span * 0.55, tr.y - tr.h * 0.32, cx, tr.y - tr.h);
      g.closePath(); g.fill(); g.stroke();

      // Subtle sunlit needle brushstrokes on right bough face
      g.fillStyle = tr.rim; g.globalAlpha = 0.55;
      for (let i = 0; i < 4; i++) {
        const u = 0.22 + i * 0.19;
        g.beginPath();
        g.ellipse(cx + tr.span * u * 0.72, tr.y - tr.h * (0.68 - u * 0.55), 6.2, 3.0, 0.45, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }
  });

  const birch = makeSprite(140, 164, (g, w, h) => {
    const cx = w * 0.5;
    const base = h - 22;

    // Ground contact AO & slender chalk-white birch trunk with forked branches
    g.fillStyle = 'rgba(14, 14, 10, 0.30)';
    g.beginPath(); g.ellipse(cx + 1, base + 4, 20, 7.5, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.0; g.fillStyle = '#e3dccb';
    g.beginPath();
    g.moveTo(cx - 10, base + 3); g.quadraticCurveTo(cx - 5, base - 16, cx - 4.5, base - 58);
    g.lineTo(cx + 4.5, base - 58); g.quadraticCurveTo(cx + 5, base - 16, cx + 11, base + 3);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#bfb6a2';
    g.beginPath(); g.moveTo(cx - 8.5, base + 2); g.lineTo(cx - 4, base - 56); g.lineTo(cx - 0.5, base - 56); g.lineTo(cx - 1, base + 2); g.closePath(); g.fill();
    g.strokeStyle = '#363029'; g.lineWidth = 1.6;
    for (const [by, len] of [[-7, 6], [-17, 5], [-27, 7], [-38, 5], [-47, 6]]) {
      g.beginPath(); g.moveTo(cx - 3.5, base + by); g.lineTo(cx - 3.5 + len, base + by - 1); g.stroke();
    }

    // Sculpted 3-tier Storybook Autumn Birch Crown (clean organic silhouette, ZERO messy brown blobs!)
    const lobes = [
      { ox: -22, oy: -66, r: 22 },
      { ox: 22, oy: -68, r: 23 },
      { ox: -15, oy: -90, r: 24 },
      { ox: 16, oy: -92, r: 25 },
      { ox: 0, oy: -106, r: 23 },
      { ox: 0, oy: -72, r: 25 },
    ];

    // Pass 1: Bold clean dark ink outline silhouette around entire crown
    g.fillStyle = INK;
    for (const lb of lobes) {
      g.beginPath(); g.arc(cx + lb.ox, base + lb.oy, lb.r + 2.3, 0, Math.PI * 2); g.fill();
    }
    // Pass 2: Rich burnt-amber gouache base fill with directional sunlight gradient
    const crownGrad = g.createLinearGradient(cx - 38, base - 50, cx + 36, base - 126);
    crownGrad.addColorStop(0, '#96421a');
    crownGrad.addColorStop(0.38, '#cc6f24');
    crownGrad.addColorStop(0.74, '#eba534');
    crownGrad.addColorStop(1, '#ffe074');
    g.fillStyle = crownGrad;
    for (const lb of lobes) {
      g.beginPath(); g.arc(cx + lb.ox, base + lb.oy, lb.r, 0, Math.PI * 2); g.fill();
    }

    // Pass 3: Soft shaded underside crescent + sunlit upper-right golden foliage clusters
    g.fillStyle = 'rgba(116, 44, 16, 0.42)';
    g.beginPath(); g.ellipse(cx - 10, base - 58, 28, 12, -0.1, 0, Math.PI * 2); g.fill();

    g.fillStyle = '#f7c84d';
    for (const [lx, ly, rx, ry] of [[12, -108, 13, 9], [23, -89, 12, 9], [4, -95, 13, 8], [18, -72, 11, 7], [-6, -104, 10, 7]]) {
      g.beginPath(); g.ellipse(cx + lx, base + ly, rx, ry, -0.35, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#fff0a3'; g.globalAlpha = 0.78;
    for (const [lx, ly, rx, ry] of [[8, -116, 8, 5], [24, -96, 8, 5], [15, -102, 7, 4.5], [26, -77, 6.5, 4]]) {
      g.beginPath(); g.ellipse(cx + lx, base + ly, rx, ry, -0.4, 0, Math.PI * 2); g.fill();
    }
    // Crisp interior sunlit leaf flecks (subtle texture without breaking silhouette!)
    g.fillStyle = '#8f3a15'; g.globalAlpha = 0.34;
    for (let i = 0; i < 9; i++) {
      const lx = cx - 26 + hash2D(i, 1, 53) * 44;
      const ly = base - 58 - hash2D(i, 2, 53) * 32;
      g.beginPath(); g.ellipse(lx, ly, 4.2, 2.2, 0.3, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  });

  const snowSpruce = makeSprite(144, 168, (g, w, h) => {
    g.drawImage(spruce.canvas, 0, 0);
    const cx = w * 0.5;
    const base = h - 22;
    for (const [yOff, span] of [[-26, 40], [-51, 33], [-75, 25], [-98, 17], [-120, 9]]) {
      g.fillStyle = 'rgba(214, 236, 250, 0.86)';
      g.strokeStyle = 'rgba(54, 86, 114, 0.52)'; g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(cx, base + yOff - 13);
      g.quadraticCurveTo(cx + span * 0.5, base + yOff - 4, cx + span, base + yOff + 1);
      g.quadraticCurveTo(cx + span * 0.35, base + yOff + 4, cx, base + yOff - 2);
      g.quadraticCurveTo(cx - span * 0.35, base + yOff + 4, cx - span, base + yOff + 1);
      g.quadraticCurveTo(cx - span * 0.5, base + yOff - 4, cx, base + yOff - 13);
      g.fill(); g.stroke();
    }
  });

  return { spruce, birch, snowSpruce };
}
