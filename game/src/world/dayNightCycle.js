import { DAY_CYCLE, MAX_DAYS } from '../config/constants.js';
import { getDifficultySpec } from '../config/cycleForecast.js';
import { clamp } from '../core/seededRandom.js';

export function computePhaseInfo(dayProgress) {
  if (dayProgress < DAY_CYCLE.dawnEnd) {
    const t = dayProgress / DAY_CYCLE.dawnEnd;
    return { phase: 'DAWN', darkness: 0.48 * (1 - t), secondsLeft: (DAY_CYCLE.dawnEnd - dayProgress) * DAY_CYCLE.totalSeconds };
  }
  if (dayProgress < DAY_CYCLE.dayEnd) {
    return { phase: 'DAY', darkness: 0.0, secondsLeft: (DAY_CYCLE.dayEnd - dayProgress) * DAY_CYCLE.totalSeconds };
  }
  if (dayProgress < DAY_CYCLE.duskEnd) {
    const t = (dayProgress - DAY_CYCLE.dayEnd) / (DAY_CYCLE.duskEnd - DAY_CYCLE.dayEnd);
    return { phase: 'DUSK', darkness: 0.56 * t, secondsLeft: (DAY_CYCLE.duskEnd - dayProgress) * DAY_CYCLE.totalSeconds };
  }
  const t = (dayProgress - DAY_CYCLE.duskEnd) / (1 - DAY_CYCLE.duskEnd);
  const nightCurve = t < 0.15 ? 0.56 + (t / 0.15) * 0.30 : t > 0.85 ? 0.86 - ((t - 0.85) / 0.15) * 0.38 : 0.86;
  return { phase: 'NIGHT', darkness: clamp(nightCurve, 0, 0.88), secondsLeft: (1 - dayProgress) * DAY_CYCLE.totalSeconds };
}

export function updateDayNightCycle(state, dt, events) {
  const prevPhase = state.phase;
  state.dayProgress += dt / DAY_CYCLE.totalSeconds;

  if (state.dayProgress >= 1) {
    state.dayProgress -= 1;
    state.day += 1;
    state.telemetry.stats.nightsSurvived += 1;
    events.emit('dawnReached', { day: state.day });
    const diff = getDifficultySpec(state.difficulty);
    if (!diff.endless && state.day > MAX_DAYS) {
      state.day = MAX_DAYS;
      state.mode = 'victory';
      events.emit('victory', { reason: 'Survived all 7 Tidal Frost-Fog Nights' });
      return;
    }
  }

  const info = computePhaseInfo(state.dayProgress);
  state.phase = info.phase;
  state.darkness = info.darkness;
  if (state.phase !== prevPhase) {
    events.emit('phaseChange', { prev: prevPhase, next: state.phase, day: state.day });
  }
}

export function formatPhaseCountdown(dayProgress) {
  const info = computePhaseInfo(dayProgress);
  const sec = Math.max(0, Math.ceil(info.secondsLeft));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  const label = info.phase === 'DAY' ? 'TO DUSK' : info.phase === 'DUSK' ? 'TO NIGHT' : info.phase === 'NIGHT' ? 'TO DAWN' : 'TO DAY';
  return `${mins}:${String(rem).padStart(2, '0')} ${label}`;
}
