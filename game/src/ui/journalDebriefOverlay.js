import { computeSurvivalRank } from '../survival/expeditionProgress.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

function drawTelemetryChart(ctx, samples, x, y, w, h) {
  ctx.fillStyle = 'rgba(15, 11, 9, 0.88)';
  ctx.strokeStyle = '#634b32';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke();

  if (samples.length < 2) {
    ctx.fillStyle = '#a89677';
    ctx.font = '600 11.5px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Recording vitals curve across day/night cycles...', x + w * 0.5, y + h * 0.5 + 4);
    return;
  }

  const maxDay = Math.max(1.2, samples[samples.length - 1].dayFloat);
  const toX = (df) => x + 10 + (df / maxDay) * (w - 20);
  const toY = (val) => y + h - 20 - (val / 100) * (h - 42);

  // Shaded night columns show dusk-to-dawn warmth & hunger dips cleanly
  for (let d = 0; d < Math.ceil(maxDay); d++) {
    const nStart = toX(d + 0.68);
    const nEnd = toX(Math.min(maxDay, d + 1.0));
    if (nEnd > nStart) {
      ctx.fillStyle = 'rgba(32, 56, 88, 0.42)';
      ctx.fillRect(nStart, y + 22, nEnd - nStart, h - 38);
    }
    ctx.fillStyle = 'rgba(220, 198, 160, 0.62)';
    ctx.font = '700 9.5px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`D${d + 1}`, toX(d) + 2, y + h - 6);
  }

  const series = [
    { key: 'health', color: '#e65549' },
    { key: 'hunger', color: '#e8a845' },
    { key: 'warmth', color: '#72cef0' },
  ];
  for (const s of series) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    samples.forEach((pt, idx) => {
      const px = toX(pt.dayFloat);
      const py = toY(pt[s.key]);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  // Generously spaced top legend row inside chart header (zero overlap!)
  ctx.font = '800 10px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c4ae88'; ctx.fillText('VITALS CURVE', x + 10, y + 15);
  ctx.fillStyle = '#e65549'; ctx.fillText('■ HP', x + w - 160, y + 15);
  ctx.fillStyle = '#e8a845'; ctx.fillText('■ HUNGER', x + w - 122, y + 15);
  ctx.fillStyle = '#72cef0'; ctx.fillText('■ WARMTH', x + w - 58, y + 15);
}

export function renderChronicleAndOverlays(ctx, state, viewW, viewH) {
  if (state.mode === 'title') {
    const w = 476;
    const h = 252;
    const x = Math.round((viewW - w) * 0.5);
    const y = Math.round((viewH - h) * 0.5 - 12);
    drawWoodcutPanel(ctx, x, y, w, h, 12, 'rgba(24, 18, 14, 0.92)', '#d6a44e');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d78e';
    ctx.font = '800 34px Georgia, serif';
    ctx.fillText('EMBERFEN', viewW * 0.5, y + 54);

    ctx.fillStyle = '#d9c39e';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText('WATCH OF THE SUNKEN TAIGA', viewW * 0.5, y + 78);

    ctx.fillStyle = '#ebd9b7';
    ctx.font = '600 12.5px Segoe UI, sans-serif';
    ctx.fillText('Gather by day · Craft threat counters · Fortify the Hearth before nightfall', viewW * 0.5, y + 112);
    ctx.fillText('Light 3 Signal Beacon Wards or endure 7 Frost-Fog Nights to survive.', viewW * 0.5, y + 132);

    ctx.fillStyle = '#b8a586';
    ctx.font = '600 11.5px Consolas, monospace';
    ctx.fillText('WASD Move · Mouse Aim/Chop/Attack · Shift Sprint · Space Dodge', viewW * 0.5, y + 162);
    ctx.fillText('1-8 Hotbar · [C] Craft/Build · [F] Stoke Hearth · [J] Chronicle', viewW * 0.5, y + 180);

    const bx = Math.round(viewW * 0.5 - 108);
    const by = y + 198;
    ctx.fillStyle = '#b86f2c';
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, 216, 36, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e3';
    ctx.font = '800 14px Segoe UI, sans-serif';
    ctx.fillText('BEGIN EXPEDITION [ENTER]', viewW * 0.5, by + 23);
    state.ui.clickableRects.push({ x: bx, y: by, w: 216, h: 36, action: 'startGame' });
    return;
  }

  const isEnd = state.mode === 'victory' || state.mode === 'gameover';
  if (!state.ui.chronicleOpen && !isEnd) return;

  const w = isEnd ? 520 : 332;
  const h = isEnd ? 464 : Math.min(520, viewH - 196);
  const x = isEnd ? Math.round((viewW - w) * 0.5) : viewW - w - 16;
  const y = isEnd ? Math.round((viewH - h) * 0.5 - 12) : 92;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(24, 18, 14, 0.95)', isEnd ? '#f2b857' : '#cfa052');

  const { score, grade } = computeSurvivalRank(state);
  ctx.textAlign = 'left';
  ctx.fillStyle = state.mode === 'victory' ? '#ffe078' : state.mode === 'gameover' ? '#ff7c70' : '#f5d68e';
  ctx.font = '800 15.5px Georgia, serif';
  const heading = state.mode === 'victory' ? 'SIGNAL LIT · RESCUE ARRIVING'
    : state.mode === 'gameover' ? 'EXPEDITION LOST'
      : 'FIELD CHRONICLE';
  ctx.fillText(heading, x + 16, y + 27);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe285';
  ctx.font = '800 13.5px Consolas, monospace';
  ctx.fillText(`RANK ${grade} · ${score}`, x + w - 16, y + 27);

  if (isEnd && state.telemetry.causeOfDeath) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2b8aa';
    ctx.font = '700 12px Segoe UI, sans-serif';
    ctx.fillText(state.telemetry.causeOfDeath, x + 16, y + 46);
  }

  drawTelemetryChart(ctx, state.telemetry.samples, x + 14, y + 52, w - 28, 140);

  const st = state.telemetry.stats;
  const statY = y + 210;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0dec0';
  ctx.font = '700 11.5px Consolas, monospace';
  ctx.fillText(`GATHERED ${st.gathered} · BUILT ${st.built} · CRAFTED ${st.crafted}`, x + 16, statY);
  ctx.fillText(`FOES ${st.threatsDefeated} · SNARED ${st.snaresTriggered} · CHOICES ${st.dilemmasResolved}`, x + 16, statY + 18);

  ctx.fillStyle = '#f5d27e';
  ctx.font = '800 12px Georgia, serif';
  ctx.fillText(`EXPEDITION FEATS (${state.telemetry.feats.length}/8)`, x + 16, statY + 46);

  const feats = state.telemetry.feats.slice(-5);
  let fy = statY + 64;
  for (const f of feats) {
    ctx.fillStyle = '#9fe8a4';
    ctx.font = '700 11.5px Segoe UI, sans-serif';
    ctx.fillText(`★ ${f.name}`, x + 16, fy);
    ctx.fillStyle = '#c4b496';
    ctx.font = '600 10.5px Segoe UI, sans-serif';
    ctx.fillText(f.desc, x + 124, fy);
    fy += 18;
  }

  const logY = Math.max(fy + 10, statY + 158);
  ctx.fillStyle = '#f5d27e';
  ctx.font = '800 12px Georgia, serif';
  ctx.fillText('SURVIVAL DECISIONS & LOG', x + 16, logY);

  const recent = state.telemetry.events.slice(-4).reverse();
  let ly = logY + 18;
  for (const ev of recent) {
    ctx.fillStyle = '#deccb0';
    ctx.font = '600 11px Segoe UI, sans-serif';
    ctx.fillText(`D${ev.day} ${ev.icon} ${ev.label}`, x + 16, ly);
    ly += 17;
  }

  if (isEnd) {
    const rbx = x + Math.round((w - 196) * 0.5);
    const rby = y + h - 46;
    ctx.fillStyle = '#b86f2c';
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rbx, rby, 196, 32, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e3';
    ctx.font = '800 13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW EXPEDITION [R]', x + w * 0.5, rby + 21);
    state.ui.clickableRects.push({ x: rbx, y: rby, w: 196, h: 32, action: 'restart' });
  }
}
