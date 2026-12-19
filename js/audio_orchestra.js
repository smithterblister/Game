/**
 * Expandable Cartoon Orchestra Audio Engine ("Smith Bros")
 * -------------------------------------------------------------------------
 * Keeps the original 8-bit synth (window.SoundFX8Bit) 100% intact and lets
 * players switch cleanly between:
 *   - 'orchestra' : Real Philharmonia Orchestra samples + Don't Starve pitch wiggle
 *   - '8bit'      : Classic SNES/NES synthesized SFX + chiptune background music
 *   - 'off'       : Muted
 *
 * HOW TO ADD A NEW SOUND LATER (2 tiny steps):
 *   1. Drop the MP3 in assets/audio/sfx/ and add 1 line to SAMPLES (or call SoundFX.registerSample).
 *   2. Add a 1–3 line entry to RECIPES (or call SoundFX.registerSound).
 *   3. Call SoundFX.play('yourNewSound') anywhere in the game!
 *
 * Works BOTH online (GitHub Pages: zero-latency Web Audio API buffers) AND
 * offline by double-clicking index.html (automatic HTML5 Audio fallback).
 */
(function () {
  'use strict';

  const retroFX = window.SoundFX || null;
  window.SoundFX8Bit = retroFX;

  // =========================================================================
  // 1. SAMPLE LIBRARY — Drop an MP3 in assets/audio/sfx/ and add 1 line here
  // =========================================================================
  const SAMPLES = {
    violinPizz:     'assets/audio/sfx/violin_pizz.mp3',
    violinPizzHi:   'assets/audio/sfx/violin_pizz_hi.mp3',
    violinGliss:    'assets/audio/sfx/violin_gliss.mp3',
    swaneeWhistle:  'assets/audio/sfx/swanee_whistle.mp3',
    springCoil:     'assets/audio/sfx/spring_coil.mp3',
    contrabassoon:  'assets/audio/sfx/contrabassoon.mp3',
    tubaLow:        'assets/audio/sfx/tuba_low.mp3',
    tromboneGliss:  'assets/audio/sfx/trombone_gliss.mp3',
    flute:          'assets/audio/sfx/flute.mp3',
    whip:           'assets/audio/sfx/whip.mp3',
    bassDrum:       'assets/audio/sfx/bass_drum.mp3',
    woodblock:      'assets/audio/sfx/woodblock.mp3',
    snare:          'assets/audio/sfx/snare.mp3',
    cymbal:         'assets/audio/sfx/cymbal.mp3',
    agogoBell:      'assets/audio/sfx/agogo_bell.mp3',
    banjo:          'assets/audio/sfx/banjo.mp3',
    bellTree:       'assets/audio/sfx/bell_tree.mp3',
    tomTom:         'assets/audio/sfx/tom_tom.mp3',
    clarinet:       'assets/audio/sfx/clarinet.mp3',
    bassoon:        'assets/audio/sfx/bassoon.mp3',
    trumpet:        'assets/audio/sfx/trumpet.mp3',
    flexatone:      'assets/audio/sfx/flexatone.mp3',
    squeaker:       'assets/audio/sfx/squeaker.mp3',
    motorHorn:      'assets/audio/sfx/motor_horn.mp3'
  };

  // =========================================================================
  // 2. SOLO PIANO MUSIC SLOTS — Fill in filenames later (e.g. 'assets/audio/music/meadow.mp3')
  //    While null, Orchestra mode plays crisp action sounds without clashing 8-bit BGM.
  // =========================================================================
  const MUSIC_TRACKS = {
    title:  null,
    meadow: null,
    canopy: null,
    burrow: null,
    star:   null,
    normal: null // alias fallback -> meadow
  };

  // =========================================================================
  // 3. STATE & DUAL-MODE PLAYBACK ENGINE (Web Audio + file:// HTML5 fallback)
  // =========================================================================
  const isFileProtocol = typeof location !== 'undefined' && location.protocol === 'file:';
  let mode = 'orchestra'; // 'orchestra' | '8bit' | 'off'
  let lastActiveMode = 'orchestra';
  let masterVol = 0.72;
  let audioCtx = null;
  let preloaded = false;
  let bufferCache = {};     // key -> AudioBuffer | null
  let bufferLoading = {};   // key -> Promise
  let htmlPools = {};       // key -> Audio[] (round-robin fallback pool)
  let htmlPoolIdx = {};
  let activeMusic = null;   // { key, el, baseVol }
  let desiredMusic = 'off';
  let duckTimer = null;

  function ensureCtx() {
    if (typeof window === 'undefined') return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function loadBuffer(key) {
    if (isFileProtocol || typeof fetch === 'undefined') return Promise.resolve(null);
    if (bufferCache[key]) return Promise.resolve(bufferCache[key]);
    if (bufferLoading[key]) return bufferLoading[key];
    const url = SAMPLES[key];
    if (!url) return Promise.resolve(null);
    const c = ensureCtx();
    if (!c) return Promise.resolve(null);

    bufferLoading[key] = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr ? c.decodeAudioData(arr) : null))
      .then((buf) => {
        if (buf) bufferCache[key] = buf;
        return buf;
      })
      .catch(() => null);
    return bufferLoading[key];
  }

  function preloadAllSamples() {
    if (preloaded || typeof window === 'undefined') return;
    preloaded = true;
    if (isFileProtocol) {
      if (typeof Audio === 'undefined') return;
      for (const key of Object.keys(SAMPLES)) {
        const a = new Audio(SAMPLES[key]);
        a.preload = 'auto';
        htmlPools[key] = [a];
        htmlPoolIdx[key] = 0;
      }
      return;
    }
    for (const key of Object.keys(SAMPLES)) {
      loadBuffer(key);
    }
  }

  function setPitchShiftOff(audioEl) {
    try {
      if ('preservesPitch' in audioEl) audioEl.preservesPitch = false;
      if ('mozPreservesPitch' in audioEl) audioEl.mozPreservesPitch = false;
      if ('webkitPreservesPitch' in audioEl) audioEl.webkitPreservesPitch = false;
    } catch (_) {}
  }

  function playHtmlFallback(key, vol, rate, delaySec, maxDur) {
    if (typeof Audio === 'undefined') return;
    const url = SAMPLES[key];
    if (!url) return;

    const trigger = () => {
      if (mode !== 'orchestra') return;
      if (!htmlPools[key]) {
        htmlPools[key] = [];
        htmlPoolIdx[key] = 0;
      }
      const pool = htmlPools[key];
      let el = pool.find((a) => a.paused || a.ended);
      if (!el) {
        if (pool.length < 4) {
          el = new Audio(url);
          el.preload = 'auto';
          pool.push(el);
        } else {
          const idx = htmlPoolIdx[key] % pool.length;
          htmlPoolIdx[key] = idx + 1;
          el = pool[idx];
        }
      }
      try {
        el.pause();
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, vol * masterVol));
        setPitchShiftOff(el);
        el.playbackRate = Math.max(0.35, Math.min(3.5, rate));
        el.play().catch(() => {});
        if (maxDur && maxDur > 0) {
          setTimeout(() => {
            try {
              if (!el.paused) {
                el.volume = Math.max(0, el.volume * 0.35);
                setTimeout(() => { try { el.pause(); } catch (_) {} }, 35);
              }
            } catch (_) {}
          }, Math.max(30, Math.round(maxDur * 1000)));
        }
      } catch (_) {}
    };

    if (delaySec > 0.004) setTimeout(trigger, Math.round(delaySec * 1000));
    else trigger();
  }

  /**
   * Plays a single sample layer with optional pitch shift (semitones),
   * random Don't Starve pitch wiggle (jitter), delay, and crisp duration trim.
   */
  function playLayer(layer) {
    if (mode !== 'orchestra' || !layer || !layer.sample) return;
    const key = layer.sample;
    if (!SAMPLES[key]) return;

    const vol = layer.vol == null ? 0.6 : layer.vol;
    const baseSemi = layer.semitones || 0;
    const jitter = layer.jitter || 0; // e.g. 0.06 = +-6% playful pitch wiggle
    const randFactor = jitter > 0 ? (1 + (Math.random() * 2 - 1) * jitter) : 1;
    const rate = Math.pow(2, baseSemi / 12) * randFactor;
    const delaySec = layer.delay || 0;
    const maxDur = layer.maxDur || 0;

    if (isFileProtocol) {
      playHtmlFallback(key, vol, rate, delaySec, maxDur);
      return;
    }

    const buf = bufferCache[key];
    if (!buf) {
      loadBuffer(key);
      playHtmlFallback(key, vol, rate, delaySec, maxDur);
      return;
    }

    const c = ensureCtx();
    if (!c) return;
    const startAt = c.currentTime + Math.max(0, delaySec);
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(Math.max(0.3, Math.min(4.0, rate)), startAt);

    const gain = c.createGain();
    const targetVol = Math.max(0.0001, Math.min(1, vol * masterVol));
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(targetVol, startAt + 0.006);

    const naturalDur = buf.duration / Math.max(0.3, rate);
    const playDur = maxDur > 0 ? Math.min(naturalDur, maxDur) : naturalDur;
    const fadeStart = Math.max(startAt + 0.015, startAt + playDur - 0.045);
    if (maxDur > 0 && maxDur < naturalDur) {
      gain.gain.setValueAtTime(targetVol, fadeStart);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + playDur);
    }

    src.connect(gain);
    gain.connect(c.destination);
    src.start(startAt);
    if (maxDur > 0 && maxDur < naturalDur) {
      src.stop(startAt + playDur + 0.02);
    }
  }

  function runLayers(layers) {
    if (!Array.isArray(layers)) {
      playLayer(layers);
      return;
    }
    for (let i = 0; i < layers.length; i++) {
      playLayer(layers[i]);
    }
  }

  function duckMusic(durationMs = 650, factor = 0.35) {
    if (!activeMusic || !activeMusic.el) return;
    if (duckTimer) clearTimeout(duckTimer);
    try {
      activeMusic.el.volume = Math.max(0, Math.min(1, activeMusic.baseVol * factor));
    } catch (_) {}
    duckTimer = setTimeout(() => {
      if (activeMusic && activeMusic.el) {
        try { activeMusic.el.volume = activeMusic.baseVol; } catch (_) {}
      }
      duckTimer = null;
    }, durationMs);
  }

  // =========================================================================
  // 4. SOUND RECIPES — Add or tweak any action, enemy, or boss sound here!
  //    Each entry is either an array of layers OR a function returning layers.
  // =========================================================================
  const MATH_SCALE_SEMITONES = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]; // C major scale for digits 0..9

  const RECIPES = {
    // Player movement & abilities
    jump: [
      { sample: 'violinPizz', vol: 0.58, semitones: 0, jitter: 0.07, maxDur: 0.24 }
    ],
    doubleJump: [
      { sample: 'violinPizzHi', vol: 0.56, semitones: 1, jitter: 0.06, maxDur: 0.24 },
      { sample: 'violinPizzHi', vol: 0.48, semitones: 6, delay: 0.045, jitter: 0.04, maxDur: 0.22 }
    ],
    dash: [
      { sample: 'whip', vol: 0.46, jitter: 0.07 },
      { sample: 'flute', vol: 0.44, semitones: 4, delay: 0.015, jitter: 0.06, maxDur: 0.18 }
    ],
    punch: (isBig = false) => [
      { sample: 'bassDrum', vol: isBig ? 0.85 : 0.65, semitones: isBig ? -3 : 2, jitter: 0.05 },
      { sample: 'woodblock', vol: isBig ? 0.52 : 0.44, semitones: isBig ? -2 : 2, jitter: 0.08 }
    ],
    wallCrack: [
      { sample: 'woodblock', vol: 0.72, semitones: -4, jitter: 0.07 },
      { sample: 'bassDrum', vol: 0.62, semitones: -2, delay: 0.025, jitter: 0.05 }
    ],
    ledgeGrab: [
      { sample: 'violinPizz', vol: 0.46, semitones: 5, jitter: 0.05, maxDur: 0.2 },
      { sample: 'woodblock', vol: 0.34, semitones: 5, delay: 0.045, jitter: 0.05 }
    ],

    // Toot gag & Pizza Rocket
    fart: (variant = 'jump') => {
      const isDash = variant === 'dash';
      return [
        { sample: 'contrabassoon', vol: isDash ? 0.78 : 0.68, semitones: isDash ? -1 : 1, jitter: 0.13, maxDur: isDash ? 0.42 : 0.30 },
        { sample: 'tubaLow', vol: isDash ? 0.42 : 0.34, semitones: isDash ? -2 : 0, delay: 0.02, jitter: 0.1, maxDur: 0.2 }
      ];
    },
    megaFart: () => {
      duckMusic(800, 0.3);
      return [
        { sample: 'contrabassoon', vol: 0.90, semitones: -2, jitter: 0.05, maxDur: 0.75 },
        { sample: 'tromboneGliss', vol: 0.72, semitones: -2, delay: 0.05, maxDur: 0.68 }
      ];
    },
    pizzaBoost: () => {
      duckMusic(600, 0.45);
      return [
        { sample: 'bellTree', vol: 0.64, maxDur: 0.62 },
        { sample: 'trumpet', vol: 0.50, semitones: 7, delay: 0.055, maxDur: 0.24 }
      ];
    },

    // Coins, blocks, and pickups
    coin: [
      { sample: 'agogoBell', vol: 0.46, semitones: 0, jitter: 0.025, maxDur: 0.22 },
      { sample: 'agogoBell', vol: 0.52, semitones: 5, delay: 0.055, jitter: 0.025, maxDur: 0.28 }
    ],
    bump: [
      { sample: 'tomTom', vol: 0.66, semitones: -4, jitter: 0.06 }
    ],
    blockBreak: [
      { sample: 'snare', vol: 0.66, jitter: 0.06 },
      { sample: 'cymbal', vol: 0.42, delay: 0.015, maxDur: 0.32 }
    ],
    powerupAppear: [
      { sample: 'bellTree', vol: 0.56, maxDur: 0.52 }
    ],
    powerupCollect: () => {
      duckMusic(650, 0.35);
      return [
        { sample: 'trumpet', vol: 0.46, semitones: 0, delay: 0.00, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.48, semitones: 4, delay: 0.06, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.52, semitones: 7, delay: 0.12, maxDur: 0.22 },
        { sample: 'trumpet', vol: 0.56, semitones: 12, delay: 0.18, maxDur: 0.28 },
        { sample: 'bellTree', vol: 0.48, delay: 0.10, maxDur: 0.48 }
      ];
    },

    // Specials & enemies
    waterpoloThrow: [
      { sample: 'violinGliss', vol: 0.58, semitones: 2, jitter: 0.06, maxDur: 0.28 }
    ],
    waterpoloBounce: [
      { sample: 'tomTom', vol: 0.58, semitones: 3, jitter: 0.09, maxDur: 0.24 }
    ],
    antSummon: [
      { sample: 'clarinet', vol: 0.50, semitones: 0, jitter: 0.04, maxDur: 0.14 },
      { sample: 'clarinet', vol: 0.54, semitones: 5, delay: 0.06, jitter: 0.04, maxDur: 0.18 }
    ],
    comicBonk: [
      { sample: 'woodblock', vol: 0.68, semitones: 3, jitter: 0.08 },
      { sample: 'squeaker', vol: 0.46, delay: 0.01, jitter: 0.08, maxDur: 0.24 }
    ],
    stomp: [
      { sample: 'tomTom', vol: 0.64, semitones: 0, jitter: 0.07, maxDur: 0.22 },
      { sample: 'woodblock', vol: 0.46, semitones: 5, delay: 0.025, jitter: 0.06 }
    ],

    // Hazards, world & transitions
    spring: [
      { sample: 'swaneeWhistle', vol: 0.70, jitter: 0.04, maxDur: 0.45 },
      { sample: 'springCoil', vol: 0.34, delay: 0.02, jitter: 0.05, maxDur: 0.34 }
    ],
    hurt: () => {
      duckMusic(750, 0.25);
      return [
        { sample: 'tromboneGliss', vol: 0.74, semitones: -3, maxDur: 0.55 }
      ];
    },
    checkpoint: () => {
      duckMusic(600, 0.4);
      return [
        { sample: 'trumpet', vol: 0.48, semitones: 0, delay: 0.00, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.52, semitones: 4, delay: 0.08, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.56, semitones: 7, delay: 0.16, maxDur: 0.26 },
        { sample: 'bellTree', vol: 0.46, delay: 0.10, maxDur: 0.45 }
      ];
    },
    turnReady: [
      { sample: 'clarinet', vol: 0.46, semitones: 0, delay: 0.00, maxDur: 0.14 },
      { sample: 'clarinet', vol: 0.50, semitones: 4, delay: 0.08, maxDur: 0.14 },
      { sample: 'trumpet', vol: 0.48, semitones: 7, delay: 0.16, maxDur: 0.24 }
    ],
    flagpole: () => {
      duckMusic(1400, 0.2);
      return [
        { sample: 'trumpet', vol: 0.50, semitones: 0, delay: 0.00, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.52, semitones: 4, delay: 0.10, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.54, semitones: 7, delay: 0.20, maxDur: 0.16 },
        { sample: 'trumpet', vol: 0.58, semitones: 12, delay: 0.30, maxDur: 0.20 },
        { sample: 'trumpet', vol: 0.54, semitones: 7, delay: 0.44, maxDur: 0.14 },
        { sample: 'trumpet', vol: 0.62, semitones: 12, delay: 0.56, maxDur: 0.45 },
        { sample: 'cymbal', vol: 0.42, delay: 0.56, maxDur: 0.55 }
      ];
    },
    pipeWarp: [
      { sample: 'bassoon', vol: 0.64, semitones: 0, delay: 0.00, maxDur: 0.16 },
      { sample: 'bassoon', vol: 0.66, semitones: -4, delay: 0.09, maxDur: 0.16 },
      { sample: 'bassoon', vol: 0.70, semitones: -8, delay: 0.18, maxDur: 0.24 }
    ],
    splash: [
      { sample: 'flexatone', vol: 0.48, semitones: -5, jitter: 0.06, maxDur: 0.28 },
      { sample: 'tomTom', vol: 0.56, semitones: -6, jitter: 0.05, maxDur: 0.24 }
    ],

    // Math puzzles & fireworks
    mathClick: (digit = 0) => [
      {
        sample: 'banjo',
        vol: 0.62,
        semitones: MATH_SCALE_SEMITONES[Math.abs(Math.floor(digit)) % 10] - 4,
        maxDur: 0.30
      }
    ],
    mathReset: [
      { sample: 'woodblock', vol: 0.56, semitones: 2, delay: 0.00 },
      { sample: 'banjo', vol: 0.50, semitones: -5, delay: 0.05, maxDur: 0.25 }
    ],
    puzzleSolved: () => {
      duckMusic(900, 0.35);
      return [
        { sample: 'bellTree', vol: 0.64, maxDur: 0.72 },
        { sample: 'trumpet', vol: 0.48, semitones: 0, delay: 0.06, maxDur: 0.18 },
        { sample: 'trumpet', vol: 0.52, semitones: 4, delay: 0.14, maxDur: 0.18 },
        { sample: 'trumpet', vol: 0.56, semitones: 7, delay: 0.22, maxDur: 0.24 },
        { sample: 'trumpet', vol: 0.60, semitones: 12, delay: 0.30, maxDur: 0.36 }
      ];
    },
    fireworkPop: [
      { sample: 'bassDrum', vol: 0.58, semitones: 2, jitter: 0.1 },
      { sample: 'cymbal', vol: 0.38, delay: 0.02, jitter: 0.08, maxDur: 0.32 }
    ],

    // Ready-made bonus gag sounds (available anytime via SoundFX.play(...))
    hornHonk: [
      { sample: 'motorHorn', vol: 0.60, jitter: 0.05, maxDur: 0.36 }
    ],
    squeak: [
      { sample: 'squeaker', vol: 0.58, jitter: 0.09, maxDur: 0.28 }
    ],
    wobble: [
      { sample: 'flexatone', vol: 0.55, jitter: 0.06, maxDur: 0.40 }
    ]
  };

  // =========================================================================
  // 5. MUSIC CONTROLLER (plugs straight into solo piano tracks when added)
  // =========================================================================
  function stopOrchestraMusic() {
    if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
    if (activeMusic && activeMusic.el) {
      try { activeMusic.el.pause(); activeMusic.el.currentTime = 0; } catch (_) {}
    }
    activeMusic = null;
  }

  function startMusic(trackKey = 'normal') {
    desiredMusic = trackKey;
    if (mode === 'off') {
      stopOrchestraMusic();
      if (retroFX) retroFX.stopMusic();
      return;
    }
    if (mode === '8bit') {
      stopOrchestraMusic();
      if (retroFX) retroFX.startMusic(trackKey === 'star' ? 'star' : 'normal');
      return;
    }
    // Orchestra mode: silence 8-bit BGM and play solo piano track if configured
    if (retroFX) retroFX.stopMusic();
    const resolvedKey = MUSIC_TRACKS[trackKey] ? trackKey : (MUSIC_TRACKS.meadow ? 'meadow' : null);
    const url = resolvedKey ? MUSIC_TRACKS[resolvedKey] : null;
    if (!url || typeof Audio === 'undefined') {
      stopOrchestraMusic();
      return;
    }
    if (activeMusic && activeMusic.key === resolvedKey) {
      if (activeMusic.el.paused) activeMusic.el.play().catch(() => {});
      return;
    }
    stopOrchestraMusic();
    const el = new Audio(url);
    el.loop = true;
    const baseVol = trackKey === 'star' ? 0.36 : 0.32;
    el.volume = baseVol;
    el.play().catch(() => {});
    activeMusic = { key: resolvedKey, el, baseVol };
  }

  function stopMusic() {
    desiredMusic = 'off';
    stopOrchestraMusic();
    if (retroFX) retroFX.stopMusic();
  }

  // =========================================================================
  // 6. UNIFIED PUBLIC API (replaces window.SoundFX cleanly)
  // =========================================================================
  function dispatchSound(name, args) {
    if (mode === 'off') return;
    if (mode === '8bit') {
      if (retroFX && typeof retroFX[name] === 'function') {
        retroFX[name].apply(retroFX, args || []);
      }
      return;
    }
    preloadAllSamples();
    const recipe = RECIPES[name];
    if (!recipe) {
      if (retroFX && typeof retroFX[name] === 'function') {
        retroFX[name].apply(retroFX, args || []);
      }
      return;
    }
    const layers = typeof recipe === 'function' ? recipe.apply(null, args || []) : recipe;
    if (layers) runLayers(layers);
  }

  function applyRetroMuteSync() {
    if (!retroFX) return;
    const shouldMute = mode !== '8bit';
    if (retroFX.isMuted() !== shouldMute) {
      retroFX.toggleMute();
    }
  }

  function setMode(nextMode) {
    if (nextMode !== 'orchestra' && nextMode !== '8bit' && nextMode !== 'off') return mode;
    mode = nextMode;
    if (mode === 'orchestra' || mode === '8bit') lastActiveMode = mode;
    applyRetroMuteSync();
    if (mode === 'off') {
      stopOrchestraMusic();
      if (retroFX) retroFX.stopMusic();
    } else {
      if (mode === 'orchestra') preloadAllSamples();
      if (desiredMusic && desiredMusic !== 'off') startMusic(desiredMusic);
    }
    return mode;
  }

  // Initialize retro mute sync so 8-bit never double-plays under Orchestra
  applyRetroMuteSync();

  const api = {
    unlock() {
      ensureCtx();
      preloadAllSamples();
      if (retroFX && retroFX.unlock) retroFX.unlock();
    },
    getMode: () => mode,
    setMode,
    cycleMode() {
      const order = ['orchestra', '8bit', 'off'];
      const next = order[(order.indexOf(mode) + 1) % order.length];
      return setMode(next);
    },
    isMuted: () => mode === 'off',
    toggleMute() {
      if (mode === 'off') setMode(lastActiveMode || 'orchestra');
      else setMode('off');
      return mode === 'off';
    },
    startMusic,
    stopMusic,
    duckMusic,

    // Expandability API for future enemies, bosses, levels, and gags!
    registerSample(key, url) {
      SAMPLES[key] = url;
      delete bufferCache[key];
      delete bufferLoading[key];
      if (preloaded && !isFileProtocol) loadBuffer(key);
    },
    registerSound(name, recipeOrFn) {
      RECIPES[name] = recipeOrFn;
      if (typeof api[name] === 'undefined') {
        api[name] = function () { dispatchSound(name, arguments); };
      }
    },
    registerMusic(trackKey, url) {
      MUSIC_TRACKS[trackKey] = url;
    },
    play(name) {
      const args = Array.prototype.slice.call(arguments, 1);
      dispatchSound(name, args);
    },
    listSamples: () => Object.keys(SAMPLES),
    listSounds: () => Object.keys(RECIPES)
  };

  // Expose every recipe as a direct method matching the classic SoundFX API
  for (const name of Object.keys(RECIPES)) {
    api[name] = function () {
      dispatchSound(name, arguments);
    };
  }

  window.SoundFX = api;
})();
