export function createSoundEngine(events) {
  let ctx = null;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try { ctx = new AudioCtx(); } catch { ctx = null; }
  }

  function tone(freq, endFreq, duration, type = 'triangle', gainVal = 0.12) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function noiseBurst(duration, filterFreq, gainVal = 0.08) {
    if (!ctx || ctx.state !== 'running') return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.value = gainVal;
    src.connect(flt);
    flt.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  events.on('harvestHit', ({ kind }) => {
    if (kind.includes('flint') || kind.includes('Iron') || kind.includes('salt') || kind === 'sulfurDeposit') {
      tone(980, 420, 0.09, 'triangle', 0.11);
    } else {
      tone(160, 68, 0.10, 'sine', 0.16);
      noiseBurst(0.07, 720, 0.09);
    }
  });
  events.on('pickup', () => tone(520, 780, 0.09, 'sine', 0.08));
  events.on('swing', () => noiseBurst(0.11, 1200, 0.06));
  events.on('bowShoot', () => { tone(580, 260, 0.11, 'triangle', 0.10); noiseBurst(0.08, 2100, 0.05); });
  events.on('flaskBurst', () => { tone(180, 52, 0.24, 'sawtooth', 0.15); noiseBurst(0.28, 620, 0.14); });
  events.on('relayOvercharge', () => { tone(320, 640, 0.34, 'triangle', 0.14); noiseBurst(0.22, 950, 0.09); });
  events.on('bossSpawn', () => { tone(92, 46, 0.55, 'sawtooth', 0.18); noiseBurst(0.45, 320, 0.12); });
  events.on('leviathanFrost', () => { tone(440, 120, 0.32, 'sawtooth', 0.14); noiseBurst(0.28, 1800, 0.12); });
  events.on('hitEnemy', ({ isCrit }) => { tone(isCrit ? 220 : 140, 52, 0.14, 'sawtooth', 0.14); noiseBurst(0.09, 540, 0.11); });
  events.on('snareTrigger', () => { tone(660, 140, 0.18, 'square', 0.13); noiseBurst(0.12, 1800, 0.12); });
  events.on('build', () => { tone(220, 330, 0.12, 'triangle', 0.12); tone(330, 440, 0.16, 'triangle', 0.10); });
  events.on('craft', () => tone(440, 660, 0.16, 'triangle', 0.11));
  events.on('stoke', () => noiseBurst(0.28, 380, 0.12));
  events.on('wolfLunge', () => tone(210, 95, 0.18, 'sawtooth', 0.10));
  events.on('boarCharge', () => tone(115, 58, 0.24, 'sawtooth', 0.14));
  events.on('stalkerHiss', () => noiseBurst(0.26, 2200, 0.09));
  events.on('beaconLit', () => { tone(262, 524, 0.45, 'triangle', 0.15); tone(392, 784, 0.55, 'sine', 0.12); });
  events.on('playerHurt', () => tone(135, 45, 0.20, 'sawtooth', 0.16));

  return { unlock };
}
