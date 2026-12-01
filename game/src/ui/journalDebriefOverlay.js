import { getDifficultySpec } from '../config/cycleForecast.js';
import { computeSurvivalRank } from '../survival/expeditionProgress.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';

function drawTelemetryChart(ctx, samples, x, y, w, h) {
  ctx.fillStyle = 'rgba(15, 11, 9, 0.88)';
  ctx.strokeStyle = '#634b32'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke();

  if (samples.length < 2) {
    ctx.fillStyle = '#a89677'; ctx.font = '600 11.5px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Recording vitals curve across tidal day/night cycles...', x + w * 0.5, y + h * 0.5 + 4);
    return;
  }

  const maxDay = Math.max(1.2, samples[samples.length - 1].dayFloat);
  const toX = (df) => x + 10 + (df / maxDay) * (w - 20);
  const toY = (val) => y + h - 20 - (val / 100) * (h - 42);

  for (let d = 0; d < Math.ceil(maxDay); d++) {
    const nStart = toX(d + 0.68);
    const nEnd = toX(Math.min(maxDay, d + 1.0));
    if (nEnd > nStart) {
      ctx.fillStyle = 'rgba(32, 56, 88, 0.42)';
      ctx.fillRect(nStart, y + 22, nEnd - nStart, h - 38);
    }
    ctx.fillStyle = 'rgba(220, 198, 160, 0.62)'; ctx.font = '700 9.5px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText(`D${d + 1}`, toX(d) + 2, y + h - 6);
  }

  const series = [
    { key: 'health', color: '#e65549' },
    { key: 'hunger', color: '#e8a845' },
    { key: 'warmth', color: '#72cef0' },
  ];
  for (const s of series) {
    ctx.strokeStyle = s.color; ctx.lineWidth = 2.3;
    ctx.beginPath();
    samples.forEach((pt, idx) => {
      const px = toX(pt.dayFloat);
      const py = toY(pt[s.key]);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  ctx.font = '800 10px Segoe UI, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#c4ae88'; ctx.fillText('VITALS CURVE', x + 10, y + 15);
  ctx.fillStyle = '#e65549'; ctx.fillText('■ HP', x + w - 160, y + 15);
  ctx.fillStyle = '#e8a845'; ctx.fillText('■ HUNGER', x + w - 122, y + 15);
  ctx.fillStyle = '#72cef0'; ctx.fillText('■ WARMTH', x + w - 58, y + 15);
}

export function renderChronicleAndOverlays(ctx, state, viewW, viewH) {
  if (state.mode === 'title') {
    const w = 510;
    const h = 288;
    const x = Math.round((viewW - w) * 0.5);
    const y = Math.round((viewH - h) * 0.5 - 12);
    drawWoodcutPanel(ctx, x, y, w, h, 12, 'rgba(24, 18, 14, 0.93)', '#d6a44e');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d78e'; ctx.font = '800 34px Georgia, serif';
    ctx.fillText('EMBERFEN', viewW * 0.5, y + 52);

    ctx.fillStyle = '#d9c39e'; ctx.font = '700 13.5px Georgia, serif';
    ctx.fillText('TIDAL BASIN & LIGHT-LINE SURVIVAL', viewW * 0.5, y + 74);

    ctx.fillStyle = '#ebd9b7'; ctx.font = '600 12px Segoe UI, sans-serif';
    ctx.fillText('Forage Low-Tide shoals · Chain Hearth-to-Brazier relays · Bait Wolf vs Boar clashes', viewW * 0.5, y + 106);
    ctx.fillText('Break the High-Tide Leviathan & light 3 Signal Beacon Wards to win.', viewW * 0.5, y + 125);

    ctx.fillStyle = '#b8a586'; ctx.font = '600 11px Consolas, monospace';
    ctx.fillText('WASD Move · Mouse Aim/Chop/Bow · [Q] Ember Flask · [G] Toss Bait · [T] Relays', viewW * 0.5, y + 154);
    ctx.fillText('1-8 Hotbar · [C] Craft 15 Recipes · [F] Stoke Hearth · [J] Chronicle', viewW * 0.5, y + 172);

    // 3 Difficulty Mode Selectors (Warden / Harsh / Endless)
    const modes = ['warden', 'harsh', 'endless'];
    modes.forEach((m, idx) => {
      const mx = x + 68 + idx * 128;
      const my = y + 190;
      const selected = state.difficulty === m;
      ctx.fillStyle = selected ? '#a8702e' : '#291f17';
      ctx.strokeStyle = selected ? '#ffe08a' : '#6b4f33';
      ctx.lineWidth = selected ? 2 : 1.4;
      ctx.beginPath(); ctx.roundRect(mx, my, 118, 28, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = selected ? '#fff7df' : '#bfa882';
      ctx.font = '800 11.5px Segoe UI, sans-serif';
      ctx.fillText(m.toUpperCase(), mx + 59, my + 18);
      state.ui.clickableRects.push({ x: mx, y: my, w: 118, h: 28, action: 'setDifficulty', difficulty: m });
    });

    const bx = Math.round(viewW * 0.5 - 114);
    const by = y + 234;
    ctx.fillStyle = '#b86f2c'; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, 228, 36, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e3'; ctx.font = '800 14px Segoe UI, sans-serif';
    ctx.fillText('BEGIN EXPEDITION [ENTER]', viewW * 0.5, by + 23);
    state.ui.clickableRects.push({ x: bx, y: by, w: 228, h: 36, action: 'startGame' });
    return;
  }

  const isEnd = state.mode === 'victory' || state.mode === 'gameover';
  if (!state.ui.chronicleOpen && !isEnd) return;

  const w = isEnd ? 520 : 344;
  const h = isEnd ? 464 : Math.min(538, viewH - 178);
  const x = isEnd ? Math.round((viewW - w) * 0.5) : viewW - w - 16;
  const y = isEnd ? Math.round((viewH - h) * 0.5 - 12) : 86;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(24, 18, 14, 0.95)', isEnd ? '#f2b857' : '#cfa052');

  const { score, grade } = computeSurvivalRank(state);
  const diffLabel = getDifficultySpec(state.difficulty).label;
  ctx.textAlign = 'left';
  ctx.fillStyle = state.mode === 'victory' ? '#ffe078' : state.mode === 'gameover' ? '#ff7c70' : '#f5d68e';
  ctx.font = '800 14.5px Georgia, serif';
  const heading = state.mode === 'victory' ? 'SIGNAL LIT · RESCUE ARRIVING'
    : state.mode === 'gameover' ? 'EXPEDITION LOST'
      : 'CHRONICLE';
  ctx.fillText(heading, x + 16, y + 26);

  ctx.textAlign = 'right'; ctx.fillStyle = '#ffe285'; ctx.font = '800 12px Consolas, monospace';
  ctx.fillText(`${diffLabel} · RANK ${grade} · ${score}`, x + w - 16, y + 26);

  if (isEnd && state.telemetry.causeOfDeath) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#f2b8aa'; ctx.font = '700 12px Segoe UI, sans-serif';
    ctx.fillText(state.telemetry.causeOfDeath, x + 16, y + 46);
  }

  drawTelemetryChart(ctx, state.telemetry.samples, x + 14, y + 50, w - 28, 142);

  const st = state.telemetry.stats;
  const statY = y + 210;
  ctx.textAlign = 'left'; ctx.fillStyle = '#f0dec0'; ctx.font = '700 11px Consolas, monospace';
  ctx.fillText(`GATHER ${st.gathered} · BUILT ${st.built} · CRAFT ${st.crafted} · FOES ${st.threatsDefeated}`, x + 16, statY);
  ctx.fillText(`SNARED ${st.snaresTriggered} · CLASH ${st.turfClashes ?? 0} · BOSS ${st.bossesSlain ?? 0} · CHOICES ${st.dilemmasResolved}`, x + 16, statY + 18);

  ctx.fillStyle = '#f5d27e'; ctx.font = '800 12px Georgia, serif';
  ctx.fillText(`EXPEDITION FEATS (${state.telemetry.feats.length}/10)`, x + 16, statY + 46);

  const feats = state.telemetry.feats.slice(-6);
  let fy = statY + 64;
  for (const f of feats) {
    ctx.fillStyle = '#9fe8a4'; ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.fillText(`★ ${f.name}`, x + 16, fy);
    ctx.fillStyle = '#c4b496'; ctx.font = '600 10.5px Segoe UI, sans-serif';
    ctx.fillText(f.desc, x + 124, fy);
    fy += 18;
  }

  const logY = Math.max(fy + 10, statY + 178);
  ctx.fillStyle = '#f5d27e'; ctx.font = '800 12px Georgia, serif';
  ctx.fillText('SURVIVAL DECISIONS & LOG', x + 16, logY);

  const recent = state.telemetry.events.slice(-4).reverse();
  let ly = logY + 18;
  for (const ev of recent) {
    ctx.fillStyle = '#deccb0'; ctx.font = '600 10.5px Segoe UI, sans-serif';
    ctx.fillText(`D${ev.day} ${ev.icon} ${ev.label}`, x + 16, ly);
    ly += 17;
  }

  if (isEnd) {
    const rbx = x + Math.round((w - 196) * 0.5);
    const rby = y + h - 46;
    ctx.fillStyle = '#b86f2c'; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rbx, rby, 196, 32, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e3'; ctx.font = '800 13px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NEW EXPEDITION [R]', x + w * 0.5, rby + 21);
    state.ui.clickableRects.push({ x: rbx, y: rby, w: 196, h: 32, action: 'restart' });
  }
}
