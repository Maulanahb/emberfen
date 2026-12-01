import { getDifficultySpec } from '../config/cycleForecast.js';
import { computeSurvivalRank } from '../survival/expeditionProgress.js';
import { drawWoodcutPanel } from '../render/paletteAndTextures.js';
import { drawItemIcon } from './hudRenderer.js';

const ARSENAL_SHOWCASE = [
  { icon: 'tidalWeir', name: 'Tidal Weir', cost: '3W 2Rd 1Ir', tag: '→ Flood Dawn Trout' },
  { icon: 'torch', name: 'Pitch Brazier', cost: '3W 2Ir 1Rs', tag: '→ Relay & Snow Melt' },
  { icon: 'recurveBow', name: 'Recurve Bow', cost: '3W 2Rd 2Fl', tag: '→ Kite Boar & Boss' },
  { icon: 'emberFlask', name: 'Ember Flask', cost: '1Su 1Rs 1Fl', tag: '→ Crack Boss Armor' },
  { icon: 'lantern', name: 'Ward Lantern', cost: '2Ir 2Rs 1Sa', tag: '→ Wards Fog Stalker' },
  { icon: 'bogIron', name: 'Iron Snare', cost: '2W 2Ir 1Mt', tag: '→ Stuns Briar Boar' },
  { icon: 'furMantle', name: 'Wolf Mantle', cost: '2Mt 3Rd 1Rs', tag: '→ -45% Frost Chill' },
  { icon: 'salt', name: 'Beacon Ward', cost: '5W 3Ir 2Sa', tag: '→ Dawn Rescue Ship' },
];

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
      ctx.fillStyle = 'rgba(32, 56, 88, 0.44)';
      ctx.fillRect(nStart, y + 22, nEnd - nStart, h - 38);
    }
    ctx.fillStyle = 'rgba(220, 198, 160, 0.66)'; ctx.font = '700 9.5px Consolas, monospace'; ctx.textAlign = 'left';
    ctx.fillText(`D${d + 1}`, toX(d) + 2, y + h - 6);
  }

  for (const s of [{ key: 'health', color: '#e65549' }, { key: 'hunger', color: '#e8a845' }, { key: 'warmth', color: '#72cef0' }]) {
    ctx.strokeStyle = s.color; ctx.lineWidth = 2.3;
    ctx.beginPath();
    samples.forEach((pt, idx) => {
      const px = toX(pt.dayFloat);
      const py = toY(pt[s.key]);
      if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  ctx.font = '800 10px Segoe UI, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#c4ae88'; ctx.fillText('7-DAY VITALS CURVE', x + 10, y + 15);
  ctx.fillStyle = '#e65549'; ctx.fillText('■ HP', x + w - 166, y + 15);
  ctx.fillStyle = '#e8a845'; ctx.fillText('■ HUNGER', x + w - 126, y + 15);
  ctx.fillStyle = '#72cef0'; ctx.fillText('■ WARMTH', x + w - 60, y + 15);
}

export function renderChronicleAndOverlays(ctx, state, viewW, viewH) {
  if (state.mode === 'title') {
    const w = 590;
    const h = 294;
    const x = Math.round((viewW - w) * 0.5);
    const y = Math.round((viewH - h) * 0.5 - 12);
    drawWoodcutPanel(ctx, x, y, w, h, 12, 'rgba(22, 16, 12, 0.93)', '#d6a44e');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f7da92'; ctx.font = '800 35px Georgia, serif';
    ctx.fillText('EMBERFEN', viewW * 0.5, y + 52);

    ctx.fillStyle = '#d9c39e'; ctx.font = '700 13px Georgia, serif';
    ctx.fillText('TIDAL BASIN, THERMAL SNOW-MELT & LIGHT-LINE SURVIVAL', viewW * 0.5, y + 74);

    ctx.fillStyle = '#ebd9b7'; ctx.font = '600 12px Segoe UI, sans-serif';
    ctx.fillText('Build Tidal Fish-Weirs · Chain Snow-Melting Braziers · Share food with Soot the Hound', viewW * 0.5, y + 106);
    ctx.fillText('Bait Wolf vs Boar clashes, break the River Leviathan & summon Rescue Longship Dawnbreaker.', viewW * 0.5, y + 125);

    ctx.fillStyle = '#b8a586'; ctx.font = '600 10.6px Consolas, monospace';
    ctx.fillText('WASD Move · LMB Chop/Bow · [E] Gather/Weir/Feed · [Q] Flask · [G] Bait · [T] Relays', viewW * 0.5, y + 154);
    ctx.fillText('1-8 Hotbar · [C] Craft 16 Recipes · [F] Stoke Hearth · [O] Overcharge · [J] Chronicle', viewW * 0.5, y + 172);

    const modes = ['warden', 'harsh', 'endless'];
    modes.forEach((m, idx) => {
      const mx = x + 107 + idx * 128;
      const my = y + 192;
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
    const by = y + 236;
    ctx.fillStyle = '#b86f2c'; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, 228, 36, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e3'; ctx.font = '800 14px Segoe UI, sans-serif';
    ctx.fillText('BEGIN EXPEDITION [ENTER]', viewW * 0.5, by + 23);
    state.ui.clickableRects.push({ x: bx, y: by, w: 228, h: 36, action: 'startGame' });
    return;
  }

  const isEnd = state.mode === 'victory' || state.mode === 'gameover';
  if (!state.ui.chronicleOpen && !isEnd) return;

  // On Victory, dock Expedition Codex cleanly on RIGHT so Beacon 3/3 + Rescue Longship shine unobstructed on left!
  const isVictoryDock = state.mode === 'victory';
  const w = isVictoryDock ? 496 : isEnd ? 520 : 344;
  const h = isVictoryDock ? 542 : isEnd ? 464 : Math.min(538, viewH - 178);
  const x = isVictoryDock ? viewW - w - 16 : isEnd ? Math.round((viewW - w) * 0.5) : viewW - w - 16;
  const y = isVictoryDock ? 84 : isEnd ? Math.round((viewH - h) * 0.5 - 12) : 86;

  drawWoodcutPanel(ctx, x, y, w, h, 10, 'rgba(22, 16, 12, 0.94)', isEnd ? '#f5c25b' : '#cfa052');

  const { score, grade } = computeSurvivalRank(state);
  const diffLabel = getDifficultySpec(state.difficulty).label;
  ctx.textAlign = 'left';
  ctx.fillStyle = state.mode === 'victory' ? '#ffe582' : state.mode === 'gameover' ? '#ff7c70' : '#f5d68e';
  ctx.font = '800 16px Georgia, serif';
  const heading = state.mode === 'victory' ? 'RESCUED AT DAWN'
    : state.mode === 'gameover' ? 'EXPEDITION LOST' : 'CHRONICLE';
  ctx.fillText(heading, x + 16, y + 28);

  ctx.textAlign = 'right'; ctx.fillStyle = '#ffe285'; ctx.font = '800 12.5px Consolas, monospace';
  ctx.fillText(`${diffLabel} · RANK ${grade} · ${score}`, x + w - 16, y + 28);

  let topOff = 44;
  if (state.mode === 'victory') {
    ctx.textAlign = 'left'; ctx.fillStyle = '#b4edd8'; ctx.font = '700 11.5px Segoe UI, sans-serif';
    ctx.fillText('Longship Dawnbreaker sighted Signal Beacon 3/3 — Maren & Soot saved!', x + 16, y + 46);
    topOff = 56;
  } else if (isEnd && state.telemetry.causeOfDeath) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#f2b8aa'; ctx.font = '700 12px Segoe UI, sans-serif';
    ctx.fillText(state.telemetry.causeOfDeath, x + 16, y + 46);
    topOff = 56;
  }

  drawTelemetryChart(ctx, state.telemetry.samples, x + 14, y + topOff, w - 28, isVictoryDock ? 124 : 138);

  const st = state.telemetry.stats;
  const statY = y + topOff + (isVictoryDock ? 142 : 156);
  ctx.textAlign = 'left'; ctx.fillStyle = '#f0dec0'; ctx.font = '700 11px Consolas, monospace';
  ctx.fillText(`GATHER ${st.gathered} · BUILT ${st.built} · CRAFT ${st.crafted} · FOES ${st.threatsDefeated}`, x + 16, statY);
  ctx.fillText(`WEIR ${st.weirCatches ?? 0} · SNARED ${st.snaresTriggered} · CLASH ${st.turfClashes ?? 0} · BOSS ${st.bossesSlain ?? 0}`, x + 16, statY + 17);

  if (isVictoryDock) {
    // Visual 2x4 Illustrated Gather->Craft->Counter Grid (real recipe costs + bold icons crisp even at 256x144!)
    const gridTitleY = statY + 38;
    ctx.fillStyle = '#f5d27e'; ctx.font = '800 11.4px Georgia, serif';
    ctx.fillText('GATHER → CRAFT → COUNTER ARSENAL (16 RECIPES)', x + 16, gridTitleY);

    const cardW = Math.floor((w - 38) / 2);
    const cardH = 34;
    for (let i = 0; i < ARSENAL_SHOWCASE.length; i++) {
      const it = ARSENAL_SHOWCASE[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const gx = x + 15 + col * (cardW + 8);
      const gy = gridTitleY + 8 + row * (cardH + 4);
      ctx.fillStyle = 'rgba(48, 37, 25, 0.88)';
      ctx.strokeStyle = '#9c7840'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(gx, gy, cardW, cardH, 5); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(gx + 18, gy + cardH * 0.5);
      ctx.scale(0.80, 0.80);
      drawItemIcon(ctx, it.icon, 0, 0);
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff3d6'; ctx.font = '800 10.6px Segoe UI, sans-serif';
      ctx.fillText(it.name, gx + 35, gy + 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f2c978'; ctx.font = '700 8.8px Consolas, monospace';
      ctx.fillText(it.cost, gx + cardW - 7, gy + 13.8);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#97dcd0'; ctx.font = '700 9.4px Segoe UI, sans-serif';
      ctx.fillText(it.tag, gx + 35, gy + 27);
    }

    const featY = gridTitleY + 176;
    ctx.fillStyle = '#f5d27e'; ctx.font = '800 11.8px Georgia, serif';
    ctx.fillText(`EXPEDITION FEATS (${state.telemetry.feats.length}/12)`, x + 16, featY);
    const feats = state.telemetry.feats.slice(-4);
    let fy = featY + 17;
    for (const f of feats) {
      ctx.fillStyle = '#9fe8a4'; ctx.font = '700 10.8px Segoe UI, sans-serif';
      ctx.fillText(`★ ${f.name}`, x + 16, fy);
      ctx.fillStyle = '#c4b496'; ctx.font = '600 10.4px Segoe UI, sans-serif';
      ctx.fillText(f.desc, x + 132, fy);
      fy += 17;
    }
  } else {
    ctx.fillStyle = '#f5d27e'; ctx.font = '800 12px Georgia, serif';
    ctx.fillText(`EXPEDITION FEATS (${state.telemetry.feats.length}/12)`, x + 16, statY + 44);

    const feats = state.telemetry.feats.slice(-6);
    let fy = statY + 62;
    for (const f of feats) {
      ctx.fillStyle = '#9fe8a4'; ctx.font = '700 11px Segoe UI, sans-serif';
      ctx.fillText(`★ ${f.name}`, x + 16, fy);
      ctx.fillStyle = '#c4b496'; ctx.font = '600 10.5px Segoe UI, sans-serif';
      ctx.fillText(f.desc, x + 132, fy);
      fy += 18;
    }

    const logY = Math.max(fy + 10, statY + 174);
    ctx.fillStyle = '#f5d27e'; ctx.font = '800 12px Georgia, serif';
    ctx.fillText('SURVIVAL DECISIONS & LOG', x + 16, logY);

    const recent = state.telemetry.events.slice(-4).reverse();
    let ly = logY + 18;
    for (const ev of recent) {
      ctx.fillStyle = '#deccb0'; ctx.font = '600 10.5px Segoe UI, sans-serif';
      ctx.fillText(`D${ev.day} ${ev.icon} ${ev.label}`, x + 16, ly);
      ly += 17;
    }
  }

  if (isEnd) {
    const rbx = x + Math.round((w - 210) * 0.5);
    const rby = y + h - 44;
    ctx.fillStyle = '#b86f2c'; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rbx, rby, 210, 32, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8e3'; ctx.font = '800 13px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NEW EXPEDITION [R]', x + w * 0.5, rby + 21);
    state.ui.clickableRects.push({ x: rbx, y: rby, w: 210, h: 32, action: 'restart' });
  }
}
