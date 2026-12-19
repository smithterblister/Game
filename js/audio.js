/**
 * 16-bit SNES-style Web Audio Synthesizer (zero external files, works offline!)
 */
window.SoundFX = (function () {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmMode = 'off'; // 'off' | 'normal' | 'star'
  let musicVol = 0.55;

  // Cheerful upbeat 16-bit overworld melody (MIDI note numbers, 0 = rest)
  const MELODY_NORMAL = [
    72, 0, 76, 79, 0, 76, 72, 0,
    74, 77, 81, 0, 79, 0, 76, 0,
    72, 0, 76, 79, 84, 0, 81, 79,
    77, 74, 76, 79, 72, 0, 0, 0,
    76, 79, 84, 0, 81, 79, 76, 0,
    77, 81, 86, 0, 84, 81, 79, 0,
    84, 0, 83, 81, 79, 76, 74, 76,
    79, 0, 74, 0, 72, 0, 0, 0
  ];
  const BASS_NORMAL = [
    48, 0, 55, 0, 48, 0, 55, 0,
    50, 0, 57, 0, 55, 0, 52, 0,
    48, 0, 55, 0, 53, 0, 55, 0,
    50, 0, 55, 0, 48, 52, 55, 0,
    48, 0, 52, 0, 53, 0, 55, 0,
    50, 0, 53, 0, 55, 0, 59, 0,
    48, 0, 57, 0, 55, 0, 50, 0,
    55, 0, 55, 0, 48, 0, 55, 0
  ];
  const MELODY_STAR = [
    72, 76, 79, 84, 79, 76, 72, 76,
    74, 77, 81, 86, 81, 77, 74, 77
  ];

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, vol = 0.09, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  function startMusic(mode = 'normal') {
    if (bgmMode === mode && bgmTimer) return;
    stopMusic();
    bgmMode = mode;
    bgmStep = 0;
    const intervalMs = mode === 'star' ? 105 : 155;
    bgmTimer = setInterval(() => {
      if (muted || musicVol <= 0.005 || !ctx || ctx.state !== 'running') return;
      const vm = musicVol / 0.55;
      if (bgmMode === 'star') {
        const n = MELODY_STAR[bgmStep % MELODY_STAR.length];
        tone(midiToFreq(n), 0.09, 'square', 0.045 * vm);
        tone(midiToFreq(n - 12), 0.09, 'triangle', 0.05 * vm);
      } else {
        const m = MELODY_NORMAL[bgmStep % MELODY_NORMAL.length];
        const b = BASS_NORMAL[bgmStep % BASS_NORMAL.length];
        if (m > 0) tone(midiToFreq(m), 0.12, 'square', 0.032 * vm);
        if (b > 0) tone(midiToFreq(b), 0.14, 'triangle', 0.055 * vm);
      }
      bgmStep++;
    }, intervalMs);
  }

  function stopMusic() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmMode = 'off';
  }

  return {
    unlock: ensureCtx,
    isMuted: () => muted,
    getMusicVolume: () => musicVol,
    setMusicVolume(v) {
      const n = Number(v);
      musicVol = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0.55;
      return musicVol;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    startMusic,
    stopMusic,
    jump() {
      tone(290, 0.14, 'square', 0.075, 0, 620);
    },
    doubleJump() {
      tone(440, 0.09, 'square', 0.07, 0, 780);
      tone(660, 0.11, 'triangle', 0.07, 0.05, 980);
    },
    dash() {
      noiseBurst(0.11, 0.09);
      tone(520, 0.12, 'sawtooth', 0.06, 0, 210);
    },
    punch(isBig = false) {
      noiseBurst(isBig ? 0.09 : 0.06, isBig ? 0.11 : 0.07);
      tone(isBig ? 220 : 300, isBig ? 0.11 : 0.08, 'triangle', isBig ? 0.11 : 0.08, 0, isBig ? 90 : 140);
    },
    wallCrack() {
      noiseBurst(0.11, 0.12);
      tone(175, 0.10, 'square', 0.085, 0, 75);
      tone(120, 0.12, 'triangle', 0.09, 0.03, 55);
    },
    ledgeGrab() {
      tone(260, 0.06, 'triangle', 0.075, 0, 390);
      tone(420, 0.08, 'square', 0.055, 0.055, 580);
    },
    fart(variant = 'jump') {
      if (muted) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      const isDash = variant === 'dash';
      const dur = isDash ? 0.24 : 0.17;
      const jitter = 0.84 + Math.random() * 0.34;
      const startFreq = (isDash ? 150 : 135) * jitter;
      const endFreq = (isDash ? 48 : 58) * jitter;

      const osc = c.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(32, endFreq), now + dur);

      // Bubbly flutter LFO modulating pitch for cartoon raspberry effect
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(isDash ? 32 : 26, now);
      lfoGain.gain.setValueAtTime(isDash ? 24 : 20, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isDash ? 610 : 540, now);
      filter.Q.setValueAtTime(3.5, now);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);

      noiseBurst(0.08, 0.045, 0.02);
    },
    coin() {
      tone(988, 0.07, 'square', 0.075, 0);
      tone(1319, 0.19, 'square', 0.075, 0.065);
    },
    bump() {
      tone(140, 0.09, 'triangle', 0.11, 0, 80);
    },
    blockBreak() {
      noiseBurst(0.14, 0.12);
      tone(210, 0.09, 'square', 0.07, 0, 90);
    },
    powerupAppear() {
      [440, 523, 659, 784].forEach((f, i) => tone(f, 0.08, 'triangle', 0.07, i * 0.055));
    },
    powerupCollect() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.1, 'square', 0.07, i * 0.055));
    },
    waterpoloThrow() {
      tone(520, 0.08, 'sine', 0.09, 0, 820);
      noiseBurst(0.05, 0.05, 0.02);
    },
    waterpoloBounce() {
      tone(340, 0.07, 'sine', 0.08, 0, 580);
    },
    antSummon() {
      tone(660, 0.06, 'square', 0.065, 0);
      tone(880, 0.08, 'square', 0.065, 0.055);
    },
    comicBonk() {
      tone(320, 0.07, 'sawtooth', 0.085, 0, 740);
      noiseBurst(0.08, 0.09, 0.02);
    },
    stomp() {
      tone(380, 0.07, 'square', 0.08, 0, 150);
      tone(520, 0.08, 'triangle', 0.07, 0.05, 760);
    },
    spring() {
      tone(240, 0.22, 'square', 0.08, 0, 880);
    },
    hurt() {
      tone(340, 0.12, 'sawtooth', 0.08, 0, 140);
      tone(220, 0.18, 'sawtooth', 0.08, 0.11, 95);
    },
    checkpoint() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.07, i * 0.07));
    },
    turnReady() {
      [392, 523, 659].forEach((f, i) => tone(f, 0.1, 'square', 0.065, i * 0.08));
    },
    flagpole() {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((f, i) => tone(f, i === notes.length - 1 ? 0.35 : 0.1, 'square', 0.08, i * 0.1));
    },
    pipeWarp() {
      tone(380, 0.08, 'square', 0.075, 0, 220);
      tone(310, 0.08, 'square', 0.075, 0.09, 175);
      tone(240, 0.11, 'square', 0.075, 0.18, 120);
    },
    megaFart() {
      if (muted) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      const dur = 0.55;

      const osc = c.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + dur);

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(34, now);
      lfoGain.gain.setValueAtTime(28, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(720, now);
      filter.Q.setValueAtTime(4.0, now);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.03);
      lfo.stop(now + dur + 0.03);

      noiseBurst(0.28, 0.08, 0.03);
    },
    pizzaBoost() {
      [440, 587, 740, 988, 1318].forEach((f, i) => tone(f, 0.11, 'triangle', 0.075, i * 0.055));
    },
    splash() {
      noiseBurst(0.18, 0.11);
      tone(280, 0.14, 'sine', 0.08, 0, 95);
    },
    mathClick(digit = 0) {
      const f = 420 + (digit % 10) * 48;
      tone(f, 0.065, 'square', 0.07, 0, f * 1.15);
    },
    mathReset() {
      tone(520, 0.06, 'square', 0.07, 0, 240);
      tone(320, 0.08, 'triangle', 0.07, 0.055, 180);
    },
    puzzleSolved() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, 'square', 0.085, i * 0.075));
      tone(1568, 0.28, 'triangle', 0.08, 0.38);
    },
    fireworkPop() {
      noiseBurst(0.14, 0.09);
      tone(740, 0.11, 'sine', 0.07, 0, 260);
    }
  };
})();
