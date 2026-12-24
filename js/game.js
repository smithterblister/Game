/**
 * Super Bros. Adventure — Main 16-bit Platformer Engine & Classic 2-Player Turn Loop
 */
(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const VIEW_H = 272; // Locked to exact 17 * 16 tile height
  const TILE = 16;
  let viewW = 480;
  let cachedRightSafePad = 10;
  let tootMode = true;

  // --- Game State ---
  let mode = 'title'; // 'title' | 'ready' | 'playing' | 'paused' | 'flagpole' | 'dying' | 'summary'
  let menuOption = 0; // 0 = 2P Alternating, 1 = 1P Miksa, 2 = 1P Marci, 3 = Options
  let titleSubmenu = 'main'; // 'main' | 'options'
  let optCursor = 0; // 0 = Map, 1 = Graphics, 2 = Math, 3 = Toot, 4 = Sound, 5 = Dev Mode, 6 = Back
  let pauseCursor = 0; // 0 = Continue, 1 = Back to Main Menu
  const gameOptions = {
    map: 'v2',          // 'v2' (Level 1) | 'level2' | 'level3' | 'original'
    graphics: 'hd',     // 'hd' (HD Illustrated) | '16bit' (16-Bit Plus) | 'original'
    mathMode: 'player', // 'player' (easier for Marci) | 'same'
    devMode: false      // When true, opens all gates & puzzle locks for testing
  };
  window.GameOptions = gameOptions;

  let numPlayers = 2;
  let activeSlot = 0;
  let globalTime = 0;
  let stateTimer = 0;
  let screenShake = 0;

  let playersData = [];
  let level = null;
  let player = null;
  let enemies = [];
  let pickups = [];
  let extraLives = [];
  let pizzaLaunchers = [];
  let mathPuzzles = [];
  let rotatingHazards = [];
  let movingPlatforms = [];
  let lavaBubbles = [];
  let warpDoors = [];
  let arrowHazards = [];
  let bossFight = null;
  let autumnMobs = null;
  let projectiles = []; // waterpolo balls & comic ants
  let fartClouds = [];
  let particles = [];
  let popups = []; // floating score / comic POW! bursts
  let bumpedTiles = new Map(); // "c,r" -> bump offset
  let springStates = new Map(); // "c,r" -> remaining bounce animation timer
  let camX = 0;
  let camY = 0;
  let flagDropY = 0;

  // UI Floating Toolbar & Title Screen Elements
  const stageEl = document.querySelector('.game-stage');
  const toolbarEl = document.getElementById('floating-toolbar');
  const btnToot = document.getElementById('btn-toot');
  const btnMute = document.getElementById('btn-mute');
  const musicVolSlider = document.getElementById('music-vol-slider');
  const btnHelp = document.getElementById('btn-help');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const controlsPopover = document.getElementById('controls-popover');
  const titleScreenEl = document.getElementById('title-screen');
  const titleCompEl = document.getElementById('title-composition');
  const titleMenuMainEl = document.getElementById('title-menu-main');
  const titleMenuOptsEl = document.getElementById('title-menu-options');
  const menuBtns = Array.from(document.querySelectorAll('#title-menu-main .menu-btn'));
  const optBtns = Array.from(document.querySelectorAll('#title-menu-options .menu-btn'));
  const optMapLabelEl = document.getElementById('opt-map-label');
  const optGraphicsLabelEl = document.getElementById('opt-graphics-label');
  const optMathLabelEl = document.getElementById('opt-math-label');
  const optTootLabelEl = document.getElementById('opt-toot-label');
  const optSoundLabelEl = document.getElementById('opt-sound-label');
  const optDevLabelEl = document.getElementById('opt-dev-label');
  const marciBlinkEl = document.getElementById('marci-blink');
  const miksaBlinkEl = document.getElementById('miksa-blink');
  const titleAntEl = document.getElementById('title-ant');
  const pauseOverlayEl = document.getElementById('pause-overlay');
  const pauseBtns = Array.from(document.querySelectorAll('#pause-overlay .pause-btn'));

  const titleAnim = {
    marciWait: 2.2,
    marciBlink: 0,
    marciDouble: false,
    miksaWait: 3.4,
    miksaBlink: 0,
    miksaDouble: false,
    antVisible: true,
    antTimer: 3.4
  };

  let lastTitleUiKey = '';
  function syncTitleScreenUI() {
    const muted = window.SoundFX.isMuted();
    const soundMode = window.SoundFX.getMode ? window.SoundFX.getMode() : (muted ? 'off' : '8bit');
    const uiKey = `${mode === 'title'}|${titleSubmenu}|${menuOption}|${optCursor}|${gameOptions.map}|${gameOptions.graphics}|${gameOptions.mathMode}|${gameOptions.devMode}|${tootMode}|${soundMode}`;
    if (uiKey === lastTitleUiKey) return;
    lastTitleUiKey = uiKey;

    if (titleScreenEl) {
      titleScreenEl.classList.toggle('hidden', mode !== 'title');
    }
    if (titleMenuMainEl) {
      titleMenuMainEl.classList.toggle('hidden', titleSubmenu !== 'main');
    }
    if (titleMenuOptsEl) {
      titleMenuOptsEl.classList.toggle('hidden', titleSubmenu !== 'options');
    }
    if (titleCompEl) {
      titleCompEl.classList.toggle('focus-miksa', titleSubmenu === 'main' && menuOption === 1);
      titleCompEl.classList.toggle('focus-marci', titleSubmenu === 'main' && menuOption === 2);
    }
    menuBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === menuOption);
    });
    optBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === optCursor);
    });
    if (optMapLabelEl) {
      if (gameOptions.map === 'original') {
        optMapLabelEl.textContent = 'Map: Original map';
      } else if (gameOptions.map === 'level2') {
        optMapLabelEl.textContent = 'Map: Level 2 (3 Floors)';
      } else if (gameOptions.map === 'level3') {
        optMapLabelEl.textContent = 'Map: Level 3 (Pirate Sea)';
      } else if (gameOptions.map === 'level4') {
        optMapLabelEl.textContent = 'Map: Level 4 (Boss Castle)';
      } else if (gameOptions.map === 'autumn1') {
        optMapLabelEl.textContent = 'Map: World 2-1 (Autumn Forest)';
      } else {
        optMapLabelEl.textContent = 'Map: Level 1 (3 Floors)';
      }
    }
    if (optGraphicsLabelEl) {
      if (gameOptions.graphics === 'hd') {
        optGraphicsLabelEl.textContent = 'Graphics: HD Illustrated';
      } else if (gameOptions.graphics === 'original') {
        optGraphicsLabelEl.textContent = 'Graphics: Original';
      } else {
        optGraphicsLabelEl.textContent = 'Graphics: 16-Bit Plus';
      }
    }
    if (optMathLabelEl) {
      optMathLabelEl.textContent = gameOptions.mathMode === 'same'
        ? 'Math: Same'
        : 'Math: By Player';
    }
    if (optTootLabelEl) {
      optTootLabelEl.textContent = tootMode ? 'Toot Gag: ON' : 'Toot Gag: OFF';
    }
    if (optSoundLabelEl) {
      if (soundMode === 'orchestra') optSoundLabelEl.textContent = 'Sound: Orchestra';
      else if (soundMode === '8bit') optSoundLabelEl.textContent = 'Sound: 8-Bit';
      else optSoundLabelEl.textContent = 'Sound: OFF';
    }
    if (optDevLabelEl) {
      optDevLabelEl.textContent = gameOptions.devMode ? 'Dev Mode: ON' : 'Dev Mode: OFF';
    }
  }

  function activateMainOption(idx) {
    if (idx === 3) {
      titleSubmenu = 'options';
      optCursor = 0;
      syncTitleScreenUI();
    } else {
      startNewGame(idx);
      syncTitleScreenUI();
    }
  }

  function activateOptionItem(idx) {
    if (idx === 0) {
      if (gameOptions.map === 'v2') gameOptions.map = 'level2';
      else if (gameOptions.map === 'level2') gameOptions.map = 'level3';
      else if (gameOptions.map === 'level3') gameOptions.map = 'level4';
      else if (gameOptions.map === 'level4') gameOptions.map = 'autumn1';
      else if (gameOptions.map === 'autumn1') gameOptions.map = 'original';
      else gameOptions.map = 'v2';
    } else if (idx === 1) {
      if (gameOptions.graphics === 'hd') gameOptions.graphics = '16bit';
      else if (gameOptions.graphics === '16bit') gameOptions.graphics = 'original';
      else gameOptions.graphics = 'hd';
      resizeViewport();
    } else if (idx === 2) {
      gameOptions.mathMode = gameOptions.mathMode === 'player' ? 'same' : 'player';
    } else if (idx === 3) {
      if (btnToot) btnToot.click();
      else tootMode = !tootMode;
    } else if (idx === 4) {
      if (window.SoundFX.cycleMode) {
        const nextMode = window.SoundFX.cycleMode();
        if (btnMute) btnMute.textContent = nextMode === 'off' ? '🔇' : '🔊';
      } else if (btnMute) {
        btnMute.click();
      } else {
        window.SoundFX.toggleMute();
      }
      updateHudSafePad();
    } else if (idx === 5) {
      gameOptions.devMode = !gameOptions.devMode;
    } else if (idx === 6) {
      titleSubmenu = 'main';
    }
    syncTitleScreenUI();
  }

  function stepBlink(dt, waitKey, blinkKey, doubleKey, el) {
    if (titleAnim[blinkKey] > 0) {
      titleAnim[blinkKey] = Math.max(0, titleAnim[blinkKey] - dt);
      if (el) el.classList.toggle('is-blinking', titleAnim[blinkKey] > 0);
      if (titleAnim[blinkKey] === 0) {
        if (titleAnim[doubleKey]) {
          titleAnim[doubleKey] = false;
          titleAnim[waitKey] = 0.11;
        } else {
          titleAnim[waitKey] = 2.4 + Math.random() * 2.8;
        }
      }
    } else {
      titleAnim[waitKey] -= dt;
      if (titleAnim[waitKey] <= 0) {
        titleAnim[blinkKey] = 0.13;
        titleAnim[doubleKey] = !titleAnim[doubleKey] && Math.random() < 0.25;
        if (el) el.classList.add('is-blinking');
      }
    }
  }

  function updateTitleAnimations(dt) {
    stepBlink(dt, 'marciWait', 'marciBlink', 'marciDouble', marciBlinkEl);
    stepBlink(dt, 'miksaWait', 'miksaBlink', 'miksaDouble', miksaBlinkEl);

    if (titleSubmenu === 'main' && menuOption === 2) {
      titleAnim.antVisible = true;
      titleAnim.antTimer = 3.2;
    } else {
      titleAnim.antTimer -= dt;
      if (titleAnim.antTimer <= 0) {
        titleAnim.antVisible = !titleAnim.antVisible;
        titleAnim.antTimer = titleAnim.antVisible
          ? (3.0 + Math.random() * 0.8)
          : (5.0 + Math.random() * 2.0);
      }
    }
    if (titleAntEl) {
      titleAntEl.classList.toggle('ant-visible', titleAnim.antVisible);
      titleAntEl.classList.toggle('ant-hidden', !titleAnim.antVisible);
    }
  }

  menuBtns.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => {
      if (mode === 'title' && titleSubmenu === 'main' && menuOption !== idx) {
        menuOption = idx;
        syncTitleScreenUI();
      }
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mode !== 'title' || titleSubmenu !== 'main') return;
      menuOption = idx;
      window.SoundFX.unlock();
      window.SoundFX.coin();
      activateMainOption(idx);
    });
  });

  optBtns.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => {
      if (mode === 'title' && titleSubmenu === 'options' && optCursor !== idx) {
        optCursor = idx;
        syncTitleScreenUI();
      }
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mode !== 'title' || titleSubmenu !== 'options') return;
      optCursor = idx;
      window.SoundFX.unlock();
      window.SoundFX.coin();
      activateOptionItem(idx);
    });
  });

  if (titleScreenEl && controlsPopover) {
    titleScreenEl.addEventListener('click', () => {
      if (!controlsPopover.classList.contains('hidden')) {
        controlsPopover.classList.add('hidden');
      }
    });
  }

  let lastPauseUiKey = '';
  function syncPauseUI() {
    const uiKey = `${mode === 'paused'}|${pauseCursor}`;
    if (uiKey === lastPauseUiKey) return;
    lastPauseUiKey = uiKey;

    if (pauseOverlayEl) {
      pauseOverlayEl.classList.toggle('hidden', mode !== 'paused');
    }
    pauseBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === pauseCursor);
    });
  }

  function getCurrentBiomeMusic() {
    if (mode === 'title') return 'title';
    if (player && player.starTimer > 0) return 'star';
    if (!level || level.rows <= 17) return 'meadow';
    const floorIdx = Math.max(0, Math.min(2, Math.floor((player.y + player.h * 0.5) / VIEW_H)));
    if (floorIdx === 0) return 'canopy';
    if (floorIdx === 2) return 'burrow';
    return 'meadow';
  }

  function resumeFromPause() {
    mode = 'playing';
    window.SoundFX.startMusic(getCurrentBiomeMusic());
    syncPauseUI();
  }

  function returnToMainMenu() {
    titleSubmenu = 'main';
    pauseCursor = 0;
    mode = 'title';
    window.SoundFX.startMusic('title');
    syncPauseUI();
    syncTitleScreenUI();
  }

  function activatePauseOption(idx) {
    if (idx === 0) resumeFromPause();
    else returnToMainMenu();
  }

  pauseBtns.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => {
      if (mode === 'paused' && pauseCursor !== idx) {
        pauseCursor = idx;
        syncPauseUI();
      }
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mode !== 'paused') return;
      pauseCursor = idx;
      window.SoundFX.unlock();
      window.SoundFX.coin();
      activatePauseOption(idx);
    });
  });

  function updateHudSafePad() {
    if (toolbarEl && canvas.clientWidth > 0) {
      const cRect = canvas.getBoundingClientRect();
      const tRect = toolbarEl.getBoundingClientRect();
      const overlapCss = cRect.right - tRect.left + 12;
      cachedRightSafePad = overlapCss > 0
        ? Math.ceil(overlapCss * (viewW / cRect.width))
        : 10;
    } else {
      cachedRightSafePad = 10;
    }
  }

  function getRenderScale() {
    return gameOptions.graphics === 'hd' ? 3 : 1;
  }

  function resizeViewport() {
    const stageW = stageEl ? stageEl.clientWidth : window.innerWidth;
    const stageH = stageEl ? stageEl.clientHeight : window.innerHeight;
    const aspect = Math.max(0.95, Math.min(3.2, stageW / Math.max(1, stageH)));
    const nextW = Math.max(304, Math.min(864, Math.round((VIEW_H * aspect) / 2) * 2));
    const scale = getRenderScale();
    const targetCW = nextW * scale;
    const targetCH = VIEW_H * scale;
    if (nextW !== viewW || canvas.width !== targetCW || canvas.height !== targetCH) {
      viewW = nextW;
      canvas.width = targetCW;
      canvas.height = targetCH;
      canvas.classList.toggle('hd-canvas', scale > 1);
      ctx.imageSmoothingEnabled = scale > 1;
      if (ctx.imageSmoothingEnabled && 'imageSmoothingQuality' in ctx) {
        ctx.imageSmoothingQuality = 'high';
      }
      if (level) {
        const maxCamX = Math.max(0, level.cols * TILE - viewW);
        camX = Math.max(0, Math.min(maxCamX, camX));
      }
    }
    updateHudSafePad();
  }

  resizeViewport();
  window.addEventListener('resize', resizeViewport);
  window.addEventListener('load', updateHudSafePad);
  document.addEventListener('fullscreenchange', resizeViewport);
  if (typeof ResizeObserver !== 'undefined' && toolbarEl) {
    new ResizeObserver(updateHudSafePad).observe(toolbarEl);
  }

  if (btnToot) {
    btnToot.addEventListener('click', () => {
      tootMode = !tootMode;
      btnToot.textContent = tootMode ? '💨 Toot ON' : '💨 Toot OFF';
      btnToot.classList.toggle('active', tootMode);
      btnToot.blur();
      updateHudSafePad();
      syncTitleScreenUI();
    });
  }
  if (btnMute) {
    btnMute.addEventListener('click', () => {
      const m = window.SoundFX.toggleMute();
      btnMute.textContent = m ? '🔇' : '🔊';
      btnMute.blur();
      updateHudSafePad();
      syncTitleScreenUI();
    });
  }
  if (btnHelp && controlsPopover) {
    btnHelp.addEventListener('click', () => {
      controlsPopover.classList.toggle('hidden');
      btnHelp.blur();
    });
    canvas.addEventListener('click', () => {
      if (!controlsPopover.classList.contains('hidden')) {
        controlsPopover.classList.add('hidden');
      }
    });
  }
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      const el = stageEl || canvas;
      if (!document.fullscreenElement) {
        el.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      btnFullscreen.blur();
    });
  }
  if (musicVolSlider && window.SoundFX.getMusicVolume) {
    musicVolSlider.value = String(Math.round(window.SoundFX.getMusicVolume() * 100));
    musicVolSlider.addEventListener('input', () => {
      window.SoundFX.setMusicVolume(Number(musicVolSlider.value) / 100);
      if (mode === 'title') window.SoundFX.startMusic('title');
    });
    musicVolSlider.addEventListener('change', () => {
      musicVolSlider.blur();
    });
    musicVolSlider.addEventListener('pointerup', () => {
      musicVolSlider.blur();
    });
  }
  window.addEventListener('pointerdown', () => {
    window.SoundFX.unlock();
    if (mode === 'title') window.SoundFX.startMusic('title');
  }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => {
    if (mode === 'world_map' && window.WorldMap && window.WorldMap.handleTap) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        window.WorldMap.handleTap(nx, ny, window.SoundFX);
      }
      return;
    }
    if ((mode === 'ready' || mode === 'summary' || mode === 'cutscene') && window.MobileControls && window.MobileControls.pulseConfirm) {
      window.MobileControls.pulseConfirm();
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (mode === 'title') {
      window.SoundFX.unlock();
      window.SoundFX.startMusic('title');
    }
    if (e.code === 'KeyT' && btnToot) btnToot.click();
    if (e.code === 'KeyM' && btnMute) btnMute.click();
    if (e.code === 'KeyH' && btnHelp) btnHelp.click();
    if (e.code === 'KeyF' && btnFullscreen) btnFullscreen.click();
  });

  function makePlayerRecord(slot) {
    return {
      slot,
      charCfg: window.CHARACTERS[slot],
      lives: 5,
      score: 0,
      coins: 0,
      power: 0, // 0 = small, 1 = super, 2 = signature power-up
      currentLevel: gameOptions.map === 'autumn1' ? 21 : (gameOptions.map === 'level4' ? 4 : (gameOptions.map === 'level3' ? 3 : (gameOptions.map === 'level2' ? 2 : 1))),
      pendingNextLevel: 0,
      solvedPuzzles: Object.create(null),
      collectedExtraLives: Object.create(null),
      checkpointReached: false,
      activeCheckpoint: null,
      reachedCheckpoints: Object.create(null),
      cleared: false
    };
  }

  const OPENING_STORY_SLIDES = [
    {
      imageSrc: 'assets/hd/story_1.jpg',
      layout: 'story',
      allowSkip: true,
      caption: 'Egy szép, napos napon Gesztenye Király csatlósai elrabolták Bélát!'
    },
    {
      imageSrc: 'assets/hd/story_2.jpg',
      layout: 'story',
      allowSkip: true,
      caption: 'Áthurcolták szegényt a hídon, egyenesen a várba...'
    },
    {
      imageSrc: 'assets/hd/story_3.jpg',
      layout: 'story',
      allowSkip: true,
      caption: '...és bezárták őt a sötét várbörtön mélyére!'
    },
    {
      imageSrc: 'assets/hd/story_4.jpg',
      layout: 'story',
      allowSkip: true,
      caption: 'Miksa és Marci azonnal útnak indultak, hogy megmentsék a barátjukat!'
    }
  ];

  const AUTUMN_STORY_SLIDES = [
    {
      imageSrc: 'assets/hd/autumn_story_1.jpg',
      layout: 'story',
      allowSkip: true,
      caption: 'Az Őszi Erdő mélyén a Gombavarázsló útjára indította gombaseregét!'
    },
    {
      imageSrc: 'assets/hd/autumn_story_2.jpg',
      layout: 'story',
      allowSkip: true,
      caption: 'A gombák kivonultak a faodú-várból, és megindultak az erdőn át...'
    },
    {
      imageSrc: 'assets/hd/autumn_story_3.jpg',
      layout: 'story',
      allowSkip: true,
      caption: '...egyenesen Miksa és Marci békés otthona felé!'
    },
    {
      imageSrc: 'assets/hd/autumn_story_4.jpg',
      layout: 'story',
      allowSkip: true,
      caption: 'De a két testvér készen állt, hogy megvédje a házat és visszaverje őket az Őszi Erdőbe!'
    }
  ];

  const readyImgs = {};
  function getReadyImg(broKey) {
    if (readyImgs[broKey]) return readyImgs[broKey];
    if (typeof Image === 'undefined') return null;
    const img = new Image();
    img.src = `assets/hd/ready_${broKey}.jpg`;
    readyImgs[broKey] = img;
    return img;
  }

  function startNewGame(option) {
    if (option === 0) {
      numPlayers = 2;
      playersData = [makePlayerRecord(0), makePlayerRecord(1)];
      activeSlot = 0;
    } else if (option === 1) {
      numPlayers = 1;
      playersData = [makePlayerRecord(0)];
      activeSlot = 0;
    } else {
      numPlayers = 1;
      playersData = [makePlayerRecord(1)];
      activeSlot = 0;
    }
    // HD Illustrated mode starting from Level 1: Title -> World Map -> Hungarian Opening Story -> Level 1!
    if (gameOptions.graphics === 'hd' && gameOptions.map === 'v2' && window.WorldMap) {
      mode = 'world_map';
      const label = numPlayers === 2 ? 'MIKSA & MARCI' : playersData[0].charCfg.name;
      window.WorldMap.open(
        label,
        (reg) => {
          const isWorld2 = Boolean(reg && reg.id === 'world2' && window.LEVEL_AUTUMN_1);
          if (isWorld2) {
            for (const r of playersData) r.currentLevel = 21;
          }
          const slides = isWorld2 ? AUTUMN_STORY_SLIDES : OPENING_STORY_SLIDES;
          if (window.CutscenePlayer) {
            mode = 'cutscene';
            window.CutscenePlayer.start(slides, () => {
              beginTurn();
            });
          } else {
            beginTurn();
          }
        },
        () => {
          mode = 'title';
          titleSubmenu = 'main';
          window.SoundFX.startMusic('title');
          syncTitleScreenUI();
        }
      );
      return;
    }
    beginTurn();
  }

  function currentRecord() {
    return playersData[activeSlot];
  }

  function applyDevModeGates() {
    if (!gameOptions.devMode || !level) return;
    if (Array.isArray(level.mathPuzzles)) {
      for (const cfg of level.mathPuzzles) {
        if (!cfg || !Array.isArray(cfg.revealTiles)) continue;
        for (const rt of cfg.revealTiles) {
          setTileAt(rt.col, rt.row, rt.tile || '=');
        }
      }
    }
    if (Array.isArray(level.grid)) {
      for (let r = 0; r < level.grid.length; r++) {
        const row = level.grid[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          if (row[c] === 'K') {
            setTileAt(c, r, '.');
          }
        }
      }
    }
  }

  function buildCanopyMeta(lvl, currentLvlNum) {
    if (!lvl || !Array.isArray(lvl.grid)) return;
    const map = Object.create(null);
    let runIdx = 0;
    for (let r = 0; r < lvl.grid.length; r++) {
      const row = lvl.grid[r];
      if (!row) continue;
      let c = 0;
      while (c < row.length) {
        if (row[c] === 'T') {
          const runStart = c;
          const style = (runIdx + (currentLvlNum === 2 ? 1 : 0)) % 3;
          runIdx++;
          while (c < row.length && row[c] === 'T') {
            map[`${c},${r}`] = { style, runOffset: c - runStart };
            c++;
          }
        } else {
          c++;
        }
      }
    }
    lvl._canopyMeta = map;
  }

  function beginTurn() {
    const rec = currentRecord();
    if (gameOptions.map === 'original' || !window.LEVEL_1_V2) {
      level = window.LEVEL_1.build();
    } else if ((gameOptions.map === 'autumn1' || rec.currentLevel === 21) && window.LEVEL_AUTUMN_1) {
      level = window.LEVEL_AUTUMN_1.build();
    } else if (rec.currentLevel === 4 && window.LEVEL_4) {
      level = window.LEVEL_4.build();
    } else if (rec.currentLevel === 3 && window.LEVEL_3) {
      level = window.LEVEL_3.build();
    } else if (rec.currentLevel === 2 && window.LEVEL_2) {
      level = window.LEVEL_2.build();
    } else {
      level = window.LEVEL_1_V2.build();
    }
    buildCanopyMeta(level, rec.currentLevel);
    bumpedTiles.clear();
    springStates.clear();
    pickups = [];
    extraLives = (level.extraLives || [])
      .filter((el) => !(el.id && rec.collectedExtraLives && rec.collectedExtraLives[el.id]))
      .map((el) => ({
        ...el,
        x: el.col * TILE + 1,
        y: el.row * TILE,
        w: 14,
        h: 14,
        collected: false
      }));
    pizzaLaunchers = (level.pizzaLaunchers || []).map((pl) => ({
      ...pl,
      x: pl.col * TILE + 1,
      y: pl.row * TILE,
      w: 14,
      h: 15,
      respawnTimer: 0
    }));
    mathPuzzles = level.mathPuzzles
      ? level.mathPuzzles.map((cfg) => {
          const puzzleMod = (cfg.type === 'german' && window.GermanPuzzle)
            ? window.GermanPuzzle
            : window.MathPuzzle;
          if (!puzzleMod) return null;
          const savedState = (cfg.id && rec.solvedPuzzles) ? rec.solvedPuzzles[cfg.id] : null;
          return puzzleMod.create(cfg, {
            setTileAt,
            addPopup,
            spawnParticles,
            grantScore: (pts) => { rec.score += pts; },
            grantLife: (amt) => { rec.lives += amt; },
            charCfg: rec.charCfg,
            gameOptions,
            sound: window.SoundFX,
            savedState,
            isAlreadySolved: Boolean(savedState && savedState.solved),
            onSolved: (inst) => {
              if (!cfg.id) return;
              rec.solvedPuzzles[cfg.id] = inst.getSaveState
                ? inst.getSaveState()
                : {
                    solved: true,
                    eq: inst.eq,
                    digits: inst.digits ? inst.digits.slice() : []
                  };
              if (level.woodenGates && level.woodenGates.some((g) => g.id === cfg.id)) {
                addPopup(player.x + 6, player.y - 26, `${cfg.id} GATE OPEN!`, '#4ade80', true, '#14532d');
              }
              for (const pl of pizzaLaunchers) {
                if (pl.unlockByPuzzle === cfg.id) {
                  addPopup(pl.x + 7, pl.y - 12, 'PIZZA UNLOCKED!', '#ffe033', true, '#d62839');
                  spawnParticles(pl.x + 7, pl.y + 7, '#ffe033', 14, 110);
                }
              }
            }
          });
        }).filter(Boolean)
      : [];
    rotatingHazards = (window.RotatingHazard && level.rotatingHazards)
      ? window.RotatingHazard.createList(level.rotatingHazards, { setTileAt })
      : [];
    movingPlatforms = (window.MovingPlatform && level.movingPlatforms)
      ? window.MovingPlatform.createList(level.movingPlatforms)
      : [];
    lavaBubbles = (window.LavaBubble && level.lavaBubbles)
      ? window.LavaBubble.createList(level.lavaBubbles)
      : [];
    warpDoors = (window.WarpDoor && level.warpDoors)
      ? window.WarpDoor.createList(level.warpDoors)
      : [];
    arrowHazards = (window.ArrowHazard && level.arrowLanes)
      ? window.ArrowHazard.createList(level.arrowLanes)
      : [];
    bossFight = (window.BossFight && level.bossFight)
      ? window.BossFight.create(level.bossFight, {
          setTileAt,
          addPopup,
          spawnParticles,
          sound: window.SoundFX,
          grantScore: (pts) => { rec.score += pts; },
          pickActionBubble,
          onRescue: () => {
            rec.cleared = true;
            window.SoundFX.stopMusic();
            window.SoundFX.flagpole();
            if (gameOptions.graphics === 'hd' && window.CutscenePlayer) {
              mode = 'cutscene';
              window.CutscenePlayer.start([
                {
                  imageSrc: 'assets/hd/cutscene_ending.jpg',
                  fullScreen: true,
                  barLeft: `BÉLA IS SAVED!  •  SCORE ${rec.score}  •  COINS ${rec.coins}`,
                  footer: 'PRESS A / SPACE TO FINISH'
                }
              ], () => {
                mode = 'playing';
                switchToNextTurn();
              });
            } else {
              switchToNextTurn();
            }
          }
        })
      : null;
    autumnMobs = (window.AutumnMobs && level.autumnMobs && level.autumnMobs.length > 0)
      ? window.AutumnMobs.createManager(level.autumnMobs, {
          tileAt,
          isSolidTile,
          isOneWayTile,
          levelRows: level.rows,
          spawnParticles,
          addPopup,
          grantScore: (pts) => { currentRecord().score += pts; },
          sound: window.SoundFX,
          triggerShake: (t) => { screenShake = Math.max(screenShake, t); },
          pickActionBubble
        })
      : null;
    applyDevModeGates();
    projectiles = [];
    fartClouds = [];
    particles = [];
    popups = [];
    flagDropY = 0;

    // Spawn enemies from level definition
    enemies = level.enemies.map((e) => ({
      kind: e.kind,
      x: e.col * TILE,
      y: e.row * TILE,
      w: 16,
      h: 16,
      vx: e.kind === 'hopper' ? -36 : -44,
      vy: 0,
      alive: true,
      squished: false,
      squishTimer: 0,
      inShell: false,
      shellSliding: false,
      hopTimer: 0.8 + Math.random() * 0.6
    }));

    // Spawn player at latest reached checkpoint if any, else level start
    const cpTarget = rec.activeCheckpoint || (rec.checkpointReached ? level.checkpoint : null);
    const spawnCol = cpTarget ? cpTarget.col : level.spawn.col;
    const spawnRow = cpTarget ? cpTarget.row - 1 : level.spawn.row;
    const ph = getStandingHeight(rec.power);

    player = {
      x: spawnCol * TILE,
      y: (spawnRow + 1) * TILE - ph,
      w: 13,
      h: ph,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      doubleJumpAvailable: true,
      doubleJumpSpin: 0,
      dashTimer: 0,
      dashCooldown: 0,
      airDashAvailable: true,
      punchTimer: 0,
      punchDuration: 0.20,
      punchCooldown: 0,
      punchHitDone: false,
      crouching: false,
      pipeState: null,
      pizzaRocket: null,
      climbState: null,
      climbCooldown: 0,
      ridingPlatform: null,
      springLaunch: false,
      fireCooldown: 0,
      power: rec.power,
      invulnTimer: 0,
      starTimer: 0,
      deadTimer: 0
    };

    const maxCamX = Math.max(0, level.cols * TILE - viewW);
    camX = Math.max(0, Math.min(maxCamX, player.x - viewW * 0.3));
    camY = targetFloorCamY();
    mode = 'ready';
    stateTimer = 2.0;
    window.SoundFX.stopMusic();
    window.SoundFX.turnReady();
  }

  function switchToNextTurn() {
    const curRec = playersData[activeSlot];
    if (curRec && curRec.pendingNextLevel > 0) {
      curRec.currentLevel = curRec.pendingNextLevel;
      curRec.pendingNextLevel = 0;
      curRec.checkpointReached = false;
      curRec.activeCheckpoint = null;
      curRec.reachedCheckpoints = Object.create(null);
      curRec.solvedPuzzles = Object.create(null);
      curRec.collectedExtraLives = Object.create(null);
    }

    if (numPlayers === 2) {
      const other = activeSlot === 0 ? 1 : 0;
      const otherRec = playersData[other];

      if (!otherRec.cleared && otherRec.lives > 0) {
        activeSlot = other;
        beginTurn();
        return;
      }
      if (!curRec.cleared && curRec.lives > 0) {
        beginTurn();
        return;
      }
    } else {
      if (!curRec.cleared && curRec.lives > 0) {
        beginTurn();
        return;
      }
    }
    // All players cleared or out of lives -> Victory/Summary screen!
    mode = 'summary';
    stateTimer = 0;
    window.SoundFX.stopMusic();
    window.SoundFX.flagpole();
  }

  // --- Helpers ---
  function getLevelCheckpoints() {
    if (level && Array.isArray(level.checkpoints) && level.checkpoints.length > 0) {
      return level.checkpoints;
    }
    return (level && level.checkpoint) ? [level.checkpoint] : [];
  }

  function isSolidTile(ch) {
    return ch === 'G' || ch === 'D' || ch === 'B' || ch === 'C' || ch === 'c' ||
      ch === 't' || ch === 'A' || ch === 'a' ||
      ch === 'o' || ch === 'N' || ch === 'n' || ch === 'X' || ch === 'x' ||
      ch === '?' || ch === 'P' || ch === 'S' || ch === 'U' || ch === 'M' ||
      ch === 'H' || ch === 'K' || ch === '[' || ch === ']' || ch === 'L' || ch === 'R' ||
      ch === 'b' || ch === 'r' || ch === 'z' || ch === 'd' || ch === 'e' || ch === 'f' ||
      ch === 'j' || ch === 'm' || ch === 'u';
  }

  function isOneWayTile(ch) {
    return ch === '=' || ch === 'O' || ch === 'T';
  }

  function targetFloorCamY() {
    if (!level || (level.floors || 1) <= 1 || !player) return 0;
    const floorIdx = Math.max(0, Math.min(level.floors - 1, Math.floor((player.y + player.h / 2) / VIEW_H)));
    return floorIdx * VIEW_H;
  }

  function currentFloorLabel() {
    if (!level || (level.floors || 1) <= 1) return 'SUNNY MEADOW';
    const labels = Array.isArray(level.floorLabels) && level.floorLabels.length >= 3
      ? level.floorLabels
      : ['TREE CANOPY', 'SUNNY MEADOW', 'ANT BURROW'];
    if (camY < VIEW_H * 0.5) return labels[0];
    if (camY < VIEW_H * 1.5) return labels[1];
    return labels[2];
  }

  function canStandUp(targetH) {
    const newTop = player.y + player.h - targetH;
    const leftC = Math.floor((player.x + 1) / TILE);
    const rightC = Math.floor((player.x + player.w - 1) / TILE);
    const topR = Math.floor((newTop + 1) / TILE);
    const botR = Math.floor((player.y + 1) / TILE);
    for (let r = topR; r <= botR; r++) {
      for (let c = leftC; c <= rightC; c++) {
        if (isSolidTile(tileAt(c, r))) return false;
      }
    }
    return true;
  }

  function findWarpPipeAtPlayer() {
    if (!level || !level.warpPipes || !player.onGround) return null;
    const pcx = player.x + player.w / 2;
    const footRow = Math.floor((player.y + player.h + 2) / TILE);
    for (const wp of level.warpPipes) {
      const pipeCenterX = (wp.srcCol + 1) * TILE;
      if (footRow === wp.srcTopRow && Math.abs(pcx - pipeCenterX) <= 12) {
        return wp;
      }
    }
    return null;
  }

  function tileAt(c, r) {
    if (!level || c < 0 || c >= level.cols || r < 0 || r >= level.rows) return '.';
    return level.grid[r][c];
  }

  function setTileAt(c, r, ch) {
    if (level && c >= 0 && c < level.cols && r >= 0 && r < level.rows) {
      level.grid[r][c] = ch;
    }
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnParticles(x, y, color, count = 6, speed = 85) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.7);
      particles.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 45,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        size: 2 + Math.floor(Math.random() * 3),
        color
      });
    }
  }

  function pickActionBubble() {
    const keys = ['pow', 'bang', 'bam'];
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function pickTootBubble() {
    const keys = ['toot', 'proo', 'fart'];
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function addPopup(x, y, text, color = '#ffffff', comic = false, bgColor = '#e63946', spriteKey = null) {
    const maxLife = comic ? 0.65 : 0.75;
    popups.push({
      x, y, text, color, comic, bgColor, spriteKey,
      life: maxLife,
      maxLife,
      vy: comic ? -34 : -28
    });
  }

  function spawnFartGag(kind) {
    if (!tootMode) return;
    if (kind === 'jump') {
      const words = ['TOOT!', 'POOT!', 'PRRT!', 'PFFFT!'];
      const word = words[Math.floor(Math.random() * words.length)];
      const jumpClouds = ['puff', 'burst', 'wisp'];
      window.SoundFX.fart('jump');
      fartClouds.push({
        x: player.x + player.w / 2 - player.facing * 2,
        y: player.y + player.h - 2,
        vx: -player.facing * 18,
        vy: 22,
        life: 0.55,
        maxLife: 0.55,
        hdKind: jumpClouds[Math.floor(Math.random() * jumpClouds.length)],
        size: 19 + Math.random() * 4,
        rot: (Math.random() - 0.5) * 0.35
      });
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#7ae82e', 5, 55);
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#c8ff6b', 3, 45);
      addPopup(player.x + player.w / 2 - player.facing * 6, player.y + player.h + 4, word, '#fff7a8', true, '#43a822', pickTootBubble());
    } else if (kind === 'dash') {
      const words = ['BRAAAP!', 'PRRRT!', 'TOOT!', 'PFFFT!'];
      const word = words[Math.floor(Math.random() * words.length)];
      const dashClouds = ['trail', 'puff', 'burst'];
      window.SoundFX.fart('dash');
      fartClouds.push({
        x: player.x + (player.facing > 0 ? -4 : player.w + 4),
        y: player.y + player.h - 9,
        vx: -player.facing * 42,
        vy: -8,
        life: 0.58,
        maxLife: 0.58,
        hdKind: dashClouds[Math.floor(Math.random() * dashClouds.length)],
        size: 21 + Math.random() * 4,
        rot: (Math.random() - 0.5) * 0.25
      });
      spawnParticles(player.x + (player.facing > 0 ? 0 : player.w), player.y + player.h - 8, '#7ae82e', 6, 70);
      spawnParticles(player.x + (player.facing > 0 ? 0 : player.w), player.y + player.h - 8, '#c8ff6b', 4, 55);
      addPopup(player.x + (player.facing > 0 ? -12 : player.w + 12), player.y + 4, word, '#fff7a8', true, '#43a822', pickTootBubble());
    }
  }

  function addCoins(n = 1) {
    const rec = currentRecord();
    rec.coins += n;
    rec.score += n * 100;
    if (rec.coins >= 50) {
      rec.coins -= 50;
      rec.lives++;
      window.SoundFX.powerupCollect();
      addPopup(player.x + 6, player.y - 10, '1-UP!', '#7bf075', true);
    }
  }

  function getStandingHeight(power) {
    return (gameOptions.graphics === 'hd' || power >= 1) ? 26 : 19;
  }

  function setPlayerPower(newPower) {
    const rec = currentRecord();
    const oldBottom = player.y + player.h;
    const targetH = getStandingHeight(newPower);
    player.power = newPower;
    rec.power = newPower;
    if (player.crouching && !canStandUp(targetH)) {
      return;
    }
    player.crouching = false;
    player.h = targetH;
    player.y = oldBottom - player.h;
  }

  // --- Block Interaction ---
  function hitBlockFromBelow(c, r) {
    const ch = tileAt(c, r);
    const key = `${c},${r}`;
    bumpedTiles.set(key, -5);

    if (ch === 'M') {
      for (const mp of mathPuzzles) {
        if (mp.tryBumpBlock(c, r)) return;
      }
    }

    if (ch === '?') {
      setTileAt(c, r, 'U');
      addCoins(1);
      window.SoundFX.coin();
      spawnParticles(c * TILE + 8, r * TILE, '#ffe033', 6, 70);
      addPopup(c * TILE + 8, r * TILE - 8, '+100', '#ffe033');
    } else if (ch === 'P') {
      setTileAt(c, r, 'U');
      window.SoundFX.powerupAppear();
      const rec = currentRecord();
      const kind = player.power === 0 ? 'mushroom' : rec.charCfg.powerupKey;
      pickups.push({
        kind,
        x: c * TILE + 1,
        y: r * TILE - 14,
        w: 14,
        h: 14,
        vx: kind === 'mushroom' ? 48 : 0,
        vy: -70,
        alive: true
      });
    } else if (ch === 'S') {
      setTileAt(c, r, 'U');
      window.SoundFX.powerupAppear();
      pickups.push({
        kind: 'star',
        x: c * TILE + 1,
        y: r * TILE - 14,
        w: 14,
        h: 14,
        vx: 62,
        vy: -150,
        alive: true
      });
    } else if (ch === 'B' || ch === 'C' || ch === 'c') {
      if (player.power >= 1) {
        setTileAt(c, r, '.');
        window.SoundFX.blockBreak();
        screenShake = 0.09;
        spawnParticles(c * TILE + 8, r * TILE + 8, ch === 'C' ? '#9aa3bd' : '#d96b27', 10, 120);
        currentRecord().score += 50;
      } else {
        window.SoundFX.bump();
      }
    } else {
      window.SoundFX.bump();
    }
  }

  function smashCrackedBlock(c, r) {
    setTileAt(c, r, '.');
    window.SoundFX.blockBreak();
    screenShake = 0.12;
    spawnParticles(c * TILE + 8, r * TILE + 8, '#a3adc7', 12, 130);
    spawnParticles(c * TILE + 8, r * TILE + 8, '#ffe066', 5, 95);
    addPopup(c * TILE + 8, r * TILE - 6, 'SMASH!', '#ffe033', true, '#e63946', pickActionBubble());
    currentRecord().score += 100;
  }

  function resolveBroAPunchHit() {
    const dir = player.facing;
    const footRow = Math.floor((player.y + player.h - 2) / TILE);
    const upperRow = footRow - 1;
    const probeRows = [footRow, upperRow];

    const colNear = dir > 0
      ? Math.floor((player.x + player.w + 2) / TILE)
      : Math.floor((player.x - 2) / TILE);
    const colFar = dir > 0
      ? Math.floor((player.x + player.w + 10) / TILE)
      : Math.floor((player.x - 10) / TILE);

    function findCrackedRows(col) {
      return probeRows.filter((r) => {
        const ch = tileAt(col, r);
        return ch === 'C' || ch === 'c';
      });
    }

    let targetCol = colNear;
    let targetRows = findCrackedRows(colNear);
    if (targetRows.length === 0) {
      const blockedNear = probeRows.some((r) => isSolidTile(tileAt(colNear, r)));
      if (!blockedNear) {
        targetCol = colFar;
        targetRows = findCrackedRows(colFar);
      }
    }

    if (targetRows.length === 0) {
      if (player.power >= 1) {
        const tipX = dir > 0 ? player.x + player.w + 10 : player.x - 10;
        spawnParticles(tipX, player.y + player.h * 0.45, '#ffe066', 3, 45);
      }
      return;
    }

    const topTargetRow = Math.min(...targetRows);
    if (player.power >= 1) {
      for (const r of targetRows) {
        setTileAt(targetCol, r, '.');
        spawnParticles(targetCol * TILE + 8, r * TILE + 8, '#a3adc7', 12, 130);
        spawnParticles(targetCol * TILE + 8, r * TILE + 8, '#ffe066', 5, 95);
        currentRecord().score += 100;
      }
      window.SoundFX.blockBreak();
      screenShake = 0.14;
      addPopup(targetCol * TILE + 8, topTargetRow * TILE - 4, 'SMASH!', '#ffe033', true, '#e63946', pickActionBubble());
    } else {
      const destroyedRows = [];
      const crackedRows = [];
      for (const r of targetRows) {
        const ch = tileAt(targetCol, r);
        if (ch === 'C') {
          setTileAt(targetCol, r, 'c');
          bumpedTiles.set(`${targetCol},${r}`, -3);
          spawnParticles(targetCol * TILE + 8, r * TILE + 8, '#a3adc7', 5, 65);
          crackedRows.push(r);
        } else if (ch === 'c') {
          setTileAt(targetCol, r, '.');
          spawnParticles(targetCol * TILE + 8, r * TILE + 8, '#a3adc7', 12, 130);
          spawnParticles(targetCol * TILE + 8, r * TILE + 8, '#ffe066', 5, 95);
          currentRecord().score += 100;
          destroyedRows.push(r);
        }
      }
      if (destroyedRows.length > 0) {
        window.SoundFX.blockBreak();
        screenShake = 0.12;
        addPopup(targetCol * TILE + 8, Math.min(...destroyedRows) * TILE - 4, 'SMASH!', '#ffe033', true, '#e63946', pickActionBubble());
      } else if (crackedRows.length > 0) {
        window.SoundFX.wallCrack();
        screenShake = 0.08;
        addPopup(targetCol * TILE + 8, Math.min(...crackedRows) * TILE - 4, 'CRACK!', '#ffe066', true, '#5a6278', 'crack');
      }
    }
  }

  // --- Player Abilities ---
  function triggerSignatureAttack(charCfg) {
    if (player.fireCooldown > 0) return;
    if (charCfg.powerupKey === 'waterpolo') {
      const existing = projectiles.filter((p) => p.kind === 'waterpolo').length;
      if (existing >= 2) return;
      player.fireCooldown = 0.26;
      window.SoundFX.waterpoloThrow();
      projectiles.push({
        kind: 'waterpolo',
        x: player.facing > 0 ? player.x + player.w : player.x - 8,
        y: player.y + 6,
        w: 8,
        h: 8,
        vx: player.facing * 215,
        vy: -55,
        bounces: 0,
        life: 2.2,
        alive: true
      });
      spawnParticles(player.x + (player.facing > 0 ? player.w : 0), player.y + 8, '#72d8ff', 4, 55);
    } else if (charCfg.powerupKey === 'antHero') {
      const existing = projectiles.filter((p) => p.kind === 'antHero').length;
      if (existing >= 2) return;
      player.fireCooldown = 0.42;
      window.SoundFX.antSummon();
      projectiles.push({
        kind: 'antHero',
        x: player.facing > 0 ? player.x + player.w : player.x - 14,
        y: player.y + player.h - 12,
        w: 14,
        h: 11,
        vx: player.facing * 120,
        vy: -40,
        life: 3.4,
        alive: true
      });
      addPopup(player.x + 6, player.y - 8, 'GO ANT!', '#ffe033', false);
    }
  }

  function hurtPlayer(allowDuringDash = false) {
    if (
      player.invulnTimer > 0 ||
      player.starTimer > 0 ||
      (!allowDuringDash && player.dashTimer > 0) ||
      player.climbState ||
      player.pipeState ||
      player.pizzaRocket
    ) return;
    player.climbState = null;
    player.punchTimer = 0;
    player.punchHitDone = false;
    player.crouching = false;
    if (player.power >= 1) {
      setPlayerPower(gameOptions.graphics === 'hd' ? 0 : player.power - 1);
      player.invulnTimer = 1.6;
      window.SoundFX.hurt();
      screenShake = 0.14;
      spawnParticles(player.x + 6, player.y + 10, '#ffffff', 10, 90);
    } else {
      killPlayer();
    }
  }

  function killPlayer() {
    const rec = currentRecord();
    rec.lives--;
    rec.power = 0;
    mode = 'dying';
    stateTimer = 1.25;
    player.climbState = null;
    player.pipeState = null;
    player.pizzaRocket = null;
    player.ridingPlatform = null;
    player.springLaunch = false;
    player.crouching = false;
    player.punchTimer = 0;
    player.punchHitDone = false;
    player.vy = -270;
    player.vx = 0;
    window.SoundFX.stopMusic();
    window.SoundFX.hurt();
  }

  function canStandOnClimbLedge(endX, ledgeTopY) {
    const topY = ledgeTopY - player.h;
    const leftC = Math.floor((endX + 1) / TILE);
    const rightC = Math.floor((endX + player.w - 1) / TILE);
    const headR = Math.floor((topY + 2) / TILE);
    const waistR = Math.floor((ledgeTopY - 3) / TILE);
    for (let r = headR; r <= waistR; r++) {
      for (let c = leftC; c <= rightC; c++) {
        if (isSolidTile(tileAt(c, r))) return false;
      }
    }
    return true;
  }

  function tryStartLedgeClimb(inp, charCfg) {
    if (charCfg.id !== 'broB' || player.onGround || player.climbState || player.climbCooldown > 0 || inp.down) {
      return false;
    }
    if (player.vy <= -230 && player.dashTimer <= 0) {
      return false;
    }

    const dir = inp.left && !inp.right ? -1 : (inp.right && !inp.left ? 1 : player.facing);
    const probeCol = dir > 0
      ? Math.floor((player.x + player.w + 4) / TILE)
      : Math.floor((player.x - 4) / TILE);
    const minRow = Math.floor((player.y - 7) / TILE);
    const maxRow = Math.floor((player.y + 12) / TILE);
    const ownCol = Math.floor((player.x + player.w / 2) / TILE);

    // Check 1: Side ledge grab (solid tiles or one-way '=' platforms)
    for (let r = minRow; r <= maxRow; r++) {
      const ch = tileAt(probeCol, r);
      if (!isSolidTile(ch) && !isOneWayTile(ch)) continue;
      const ledgeTopY = r * TILE;
      if (ledgeTopY < player.y - 7 || ledgeTopY > player.y + 12) continue;
      if (player.y + player.h <= ledgeTopY + 4) continue;

      const nearFace = dir > 0
        ? (player.x + player.w >= probeCol * TILE - 5 && player.x + player.w <= probeCol * TILE + 5)
        : (player.x <= (probeCol + 1) * TILE + 5 && player.x >= (probeCol + 1) * TILE - 5);
      if (!nearFace) continue;

      if (isSolidTile(tileAt(probeCol, r - 1))) continue;
      if (player.h > 20 && isSolidTile(tileAt(probeCol, r - 2))) continue;
      if (isSolidTile(tileAt(ownCol, r - 1))) continue;

      const endX = dir > 0 ? probeCol * TILE + 2 : (probeCol + 1) * TILE - player.w - 2;
      const endY = ledgeTopY - player.h;
      if (!canStandOnClimbLedge(endX, ledgeTopY)) continue;

      const midX = dir > 0 ? probeCol * TILE - player.w + 2 : (probeCol + 1) * TILE - 2;
      const midY = endY + 4;

      player.dashTimer = 0;
      player.ridingPlatform = null;
      player.vx = 0;
      player.vy = 0;
      player.facing = dir;
      player.climbState = {
        startX: player.x,
        startY: player.y,
        midX,
        midY,
        endX,
        endY,
        progress: 0,
        duration: 0.24
      };
      window.SoundFX.ledgeGrab();
      spawnParticles(dir > 0 ? probeCol * TILE : (probeCol + 1) * TILE, ledgeTopY, '#eef4ff', 4, 45);
      return true;
    }

    // Check 2: Under/edge floating one-way '=' platform grab near jump peak or falling
    if (player.vy >= -55) {
      const checkCols = [
        Math.floor((player.x + player.w / 2) / TILE),
        Math.floor(player.x / TILE),
        Math.floor((player.x + player.w) / TILE)
      ];
      const rStart = Math.floor((player.y - 7) / TILE);
      const rEnd = Math.floor((player.y + 10) / TILE);
      for (const c of checkCols) {
        for (let r = rStart; r <= rEnd; r++) {
          if (!isOneWayTile(tileAt(c, r))) continue;
          const ledgeTopY = r * TILE;
          if (ledgeTopY < player.y - 7 || ledgeTopY > player.y + 10) continue;
          if (player.y + player.h <= ledgeTopY + 4) continue;
          if (isSolidTile(tileAt(c, r - 1))) continue;
          if (player.h > 20 && isSolidTile(tileAt(c, r - 2))) continue;

          const endX = Math.max(c * TILE, Math.min((c + 1) * TILE - player.w, player.x));
          const endY = ledgeTopY - player.h;
          if (!canStandOnClimbLedge(endX, ledgeTopY)) continue;

          player.dashTimer = 0;
          player.ridingPlatform = null;
          player.vx = 0;
          player.vy = 0;
          player.facing = dir;
          player.climbState = {
            startX: player.x,
            startY: player.y,
            midX: player.x,
            midY: endY + 4,
            endX,
            endY,
            progress: 0,
            duration: 0.24
          };
          window.SoundFX.ledgeGrab();
          spawnParticles(endX + player.w / 2, ledgeTopY, '#eef4ff', 4, 45);
          return true;
        }
      }
    }

    return false;
  }

  function isPizzaUnlocked(pl) {
    if (!pl || !pl.unlockByPuzzle || gameOptions.devMode) return true;
    const rec = currentRecord();
    return Boolean(rec && rec.solvedPuzzles && rec.solvedPuzzles[pl.unlockByPuzzle] && rec.solvedPuzzles[pl.unlockByPuzzle].solved);
  }

  function updateMovingPlatforms(dt) {
    for (const mp of movingPlatforms) {
      mp.update(dt);
    }
  }

  function updateLavaBubbles(dt, checkCollision = true) {
    for (const lb of lavaBubbles) {
      lb.update(dt);
      if (checkCollision && lb.hitsBox(player)) {
        hurtPlayer(true);
      }
    }
  }

  function updateRotatingHazards(dt, checkCollision = true) {
    for (const rh of rotatingHazards) {
      rh.update(dt);
      if (checkCollision && rh.hitsBox(player)) {
        hurtPlayer(true);
      }
    }
  }

  // --- Physics & Update ---
  function updatePlaying(dt, inp) {
    const rec = currentRecord();
    const charCfg = rec.charCfg;
    const stats = charCfg.stats;

    if (inp.pausePressed) {
      mode = 'paused';
      pauseCursor = 0;
      titleNavCooldown = 0.18;
      window.SoundFX.stopMusic();
      syncPauseUI();
      return;
    }

    // Timers
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.doubleJumpSpin > 0) player.doubleJumpSpin = Math.max(0, player.doubleJumpSpin - dt);
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    if (player.punchCooldown > 0) player.punchCooldown = Math.max(0, player.punchCooldown - dt);
    if (player.climbCooldown > 0) player.climbCooldown = Math.max(0, player.climbCooldown - dt);
    if (player.fireCooldown > 0) player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    if (player.starTimer > 0) {
      player.starTimer = Math.max(0, player.starTimer - dt);
    }
    window.SoundFX.startMusic(getCurrentBiomeMusic());

    // Active Warp Door Transition (Castle / Tower / Dungeon doors)
    if (player.doorState) {
      const ds = player.doorState;
      ds.timer += dt;
      if (ds.phase === 'enter') {
        if (ds.timer >= 0.34) {
          ds.phase = 'exit';
          ds.timer = 0;
          player.x = ds.door.dstCol * TILE + 8 - player.w / 2;
          player.y = (ds.door.dstRow + 1) * TILE - player.h;
          player.vx = 0;
          player.vy = 0;
          player.onGround = true;
          player.doubleJumpAvailable = true;
          player.airDashAvailable = true;
          const maxCamX = Math.max(0, level.cols * TILE - viewW);
          camX = Math.max(0, Math.min(maxCamX, player.x - viewW * 0.36));
          camY = targetFloorCamY();
          window.SoundFX.pipeWarp();
        }
      } else if (ds.timer >= 0.30) {
        player.doorState = null;
      }
      updatePickups(dt);
      updateProjectiles(dt);
      updateEnemies(dt);
      updateMovingPlatforms(dt);
      updateLavaBubbles(dt, false);
      updateRotatingHazards(dt, false);
      updateBumpedTiles(dt);
      updateParticlesAndPopups(dt);
      return;
    }

    // Active Warp Pipe Slide
    if (player.pipeState) {
      const ps = player.pipeState;
      ps.timer += dt;
      if (ps.phase === 'enter') {
        const u = Math.min(1, ps.timer / 0.40);
        player.y = ps.startY + 26 * u;
        if (u >= 1) {
          ps.phase = 'exit';
          ps.timer = 0;
          player.x = (ps.wp.dstCol + 1) * TILE - player.w / 2;
          ps.endY = ps.wp.dstTopRow * TILE - player.h;
          ps.exitStartY = ps.wp.dstTopRow * TILE + 8;
          player.y = ps.exitStartY;
          const maxCamX = Math.max(0, level.cols * TILE - viewW);
          camX = Math.max(0, Math.min(maxCamX, player.x - viewW * 0.36));
          camY = targetFloorCamY();
          window.SoundFX.pipeWarp();
        }
      } else {
        const u = Math.min(1, ps.timer / 0.40);
        player.y = ps.exitStartY + (ps.endY - ps.exitStartY) * u;
        if (u >= 1) {
          player.y = ps.endY;
          player.vx = 0;
          player.vy = 0;
          player.onGround = true;
          player.doubleJumpAvailable = true;
          player.airDashAvailable = true;
          player.pipeState = null;
        }
      }
      updatePickups(dt);
      updateProjectiles(dt);
      updateEnemies(dt);
      updateMovingPlatforms(dt);
      updateLavaBubbles(dt, false);
      updateRotatingHazards(dt, false);
      updateBumpedTiles(dt);
      updateParticlesAndPopups(dt);
      return;
    }

    // Active Pizza Rocket (Vertical Mega-Fart OR Rainbow Arc across sea!)
    if (player.pizzaRocket) {
      const rk = player.pizzaRocket;
      rk.timer += dt;
      rk.cloudTick -= dt;
      if (rk.mode === 'arc') {
        const u = Math.min(1, rk.timer / rk.duration);
        player.x = rk.startX + (rk.targetX - rk.startX) * u;
        player.y = (rk.startY + (rk.targetY - rk.startY) * u) - 4 * rk.arcHeight * u * (1 - u);
        player.vx = (rk.targetX - rk.startX) / rk.duration;
        player.vy = 0;
        player.onGround = false;
      } else {
        player.vx = (rk.targetX - player.x) * 6;
        player.x += player.vx * dt;
        player.y -= 405 * dt;
        player.vy = -405;
        player.onGround = false;
      }

      if (rk.cloudTick <= 0) {
        rk.cloudTick = 0.055;
        if (tootMode) {
          const pizzaKinds = ['big', 'trail', 'burst', 'puff', 'wisp'];
          const hdKind = pizzaKinds[Math.floor(Math.random() * pizzaKinds.length)];
          fartClouds.push({
            x: player.x + player.w / 2 + (Math.random() - 0.5) * 8,
            y: player.y + player.h,
            vx: rk.mode === 'arc' ? -player.vx * 0.15 : (Math.random() - 0.5) * 30,
            vy: rk.mode === 'arc' ? 18 : 55,
            life: 0.60,
            maxLife: 0.60,
            hdKind,
            size: 20 + Math.random() * 10,
            rot: (Math.random() - 0.5) * 0.45
          });
          spawnParticles(player.x + player.w / 2, player.y + player.h, '#7ae82e', 3, 65);
        } else {
          spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffe033', 4, 70);
          spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 2, 55);
        }
      }

      if (rk.mode === 'arc' ? (rk.timer >= rk.duration) : (player.y <= rk.targetY || rk.timer >= 1.25)) {
        if (rk.mode === 'arc') {
          player.x = rk.targetX;
          player.vy = -90;
        } else {
          player.vy = -115;
        }
        player.y = rk.targetY;
        player.vx = 0;
        player.doubleJumpAvailable = true;
        player.airDashAvailable = true;
        player.pizzaRocket = null;
      }

      updatePickups(dt);
      updateProjectiles(dt);
      updateEnemies(dt);
      updateMovingPlatforms(dt);
      updateLavaBubbles(dt, false);
      updateRotatingHazards(dt, false);
      updateBumpedTiles(dt);
      updateParticlesAndPopups(dt);

      const maxCamX = Math.max(0, level.cols * TILE - viewW);
      camX += (Math.max(0, Math.min(maxCamX, player.x - viewW * 0.36)) - camX) * Math.min(1, dt * 8);
      camY += (targetFloorCamY() - camY) * Math.min(1, dt * 8);
      return;
    }

    // Active Ledge Climb Animation (Bro B)
    if (player.climbState) {
      const cs = player.climbState;
      cs.progress += dt / cs.duration;
      if (cs.progress >= 1) {
        player.x = cs.endX;
        player.y = cs.endY;
        player.vx = 0;
        player.vy = 0;
        player.onGround = true;
        player.airDashAvailable = true;
        player.climbState = null;
        player.climbCooldown = 0.16;
        spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 3, 38);
      } else if (cs.progress < 0.5) {
        const u = cs.progress / 0.5;
        const ease = 1 - Math.pow(1 - u, 2);
        player.x = cs.startX + (cs.midX - cs.startX) * ease;
        player.y = cs.startY + (cs.midY - cs.startY) * ease;
      } else {
        const u = (cs.progress - 0.5) / 0.5;
        const ease = u * u * (3 - 2 * u);
        player.x = cs.midX + (cs.endX - cs.midX) * ease;
        player.y = cs.midY + (cs.endY - cs.midY) * ease;
      }

      updatePickups(dt);
      updateProjectiles(dt);
      updateEnemies(dt);
      updateMovingPlatforms(dt);
      updateLavaBubbles(dt, false);
      updateRotatingHazards(dt, false);
      updateBumpedTiles(dt);
      updateParticlesAndPopups(dt);

      const targetCamX = player.x - viewW * 0.36 + player.facing * 26;
      const maxCamX = Math.max(0, level.cols * TILE - viewW);
      camX += (Math.max(0, Math.min(maxCamX, targetCamX)) - camX) * Math.min(1, dt * 8);
      camY += (targetFloorCamY() - camY) * Math.min(1, dt * 6);
      return;
    }

    // Interactive Warp Door Entry (Up or Down in front of a castle/tower/dungeon door)
    if (player.onGround && (inp.upPressed || inp.downPressed) && player.dashTimer <= 0 && player.punchTimer <= 0 && window.WarpDoor && warpDoors.length > 0) {
      const door = window.WarpDoor.findDoorAtPlayer(warpDoors, player);
      if (door) {
        player.crouching = false;
        const normalH = getStandingHeight(player.power);
        const oldBot = player.y + player.h;
        player.h = normalH;
        player.y = oldBot - normalH;
        player.x = door.cx - player.w / 2;
        player.vx = 0;
        player.vy = 0;
        player.ridingPlatform = null;
        player.springLaunch = false;
        player.doorState = { door, phase: 'enter', timer: 0 };
        window.SoundFX.pipeWarp();
        return;
      }
    }

    // Crouch / Warp Pipe Entry (Down key)
    if (player.onGround && inp.down && player.dashTimer <= 0 && player.punchTimer <= 0) {
      const wp = findWarpPipeAtPlayer();
      if (wp) {
        player.crouching = false;
        const normalH = getStandingHeight(player.power);
        const oldBot = player.y + player.h;
        player.h = normalH;
        player.y = oldBot - normalH;
        player.x = (wp.srcCol + 1) * TILE - player.w / 2;
        player.vx = 0;
        player.vy = 0;
        player.pipeState = {
          wp,
          phase: 'enter',
          timer: 0,
          startY: player.y
        };
        player.ridingPlatform = null;
        player.springLaunch = false;
        window.SoundFX.pipeWarp();
        return;
      }
      if (!player.crouching) {
        const oldBot = player.y + player.h;
        player.crouching = true;
        player.h = 15;
        player.y = oldBot - 15;
      }
    } else if (player.crouching) {
      const normalH = getStandingHeight(player.power);
      if (canStandUp(normalH)) {
        const oldBot = player.y + player.h;
        player.crouching = false;
        player.h = normalH;
        player.y = oldBot - normalH;
      }
    }

    // Jump buffer & coyote time
    if (inp.jumpPressed) player.jumpBuffer = 0.12;
    else if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

    if (player.onGround) {
      player.coyoteTimer = 0.11;
      player.doubleJumpAvailable = true;
      player.airDashAvailable = true;
      player.springLaunch = false;
    } else if (player.coyoteTimer > 0) {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }
    if (player.vy >= 0) {
      player.springLaunch = false;
    }

    // Horizontal movement (unless currently in Bro B's dash burst, Bro A's planted punch, or crouching)
    if (player.dashTimer > 0) {
      player.dashTimer = Math.max(0, player.dashTimer - dt);
      player.vx = player.facing * stats.dashSpeed;
      player.vy = 0; // Crisp horizontal air/ground dash!
      if (Math.random() < 0.7) {
        spawnParticles(player.x + (player.facing > 0 ? 0 : player.w), player.y + player.h / 2, '#ffe066', 1, 35);
      }
    } else if (player.punchTimer > 0) {
      player.punchTimer = Math.max(0, player.punchTimer - dt);
      player.vx = 0;
      player.vy = Math.min(520, player.vy + stats.gravity * dt);
      const punchU = 1 - player.punchTimer / (player.punchDuration || 0.20);
      if (punchU >= 0.22 && !player.punchHitDone) {
        player.punchHitDone = true;
        resolveBroAPunchHit();
      }
    } else if (player.crouching) {
      if (inp.left && !inp.right) player.facing = -1;
      else if (inp.right && !inp.left) player.facing = 1;
      const decel = 900;
      if (Math.abs(player.vx) <= decel * dt) player.vx = 0;
      else player.vx -= Math.sign(player.vx) * decel * dt;
      player.vy = Math.min(520, player.vy + stats.gravity * dt);
    } else {
      const maxSpd = inp.run ? stats.maxRunSpeed : stats.maxWalkSpeed;
      const accel = player.onGround ? 980 : 640;
      const decel = player.onGround ? 860 : 240;

      if (inp.left && !inp.right) {
        player.facing = -1;
        player.vx = Math.max(-maxSpd, player.vx - accel * dt);
      } else if (inp.right && !inp.left) {
        player.facing = 1;
        player.vx = Math.min(maxSpd, player.vx + accel * dt);
      } else {
        if (Math.abs(player.vx) <= decel * dt) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * decel * dt;
      }

      // Gravity
      player.vy = Math.min(520, player.vy + stats.gravity * dt);
    }

    // Jump & Bro A's Double Jump!
    if (player.punchTimer <= 0 && player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.vy = stats.jumpVelocity;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.dashTimer = 0;
      window.SoundFX.jump();
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 4, 45);
    } else if (
      inp.jumpPressed &&
      !player.onGround &&
      charCfg.id === 'broA' &&
      player.doubleJumpAvailable
    ) {
      player.vy = stats.doubleJumpVelocity;
      player.doubleJumpAvailable = false;
      player.doubleJumpSpin = 0.25;
      player.jumpBuffer = 0;
      window.SoundFX.doubleJump();
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#c8f0ff', 7, 70);
      spawnFartGag('jump');
    }

    // Variable jump height (release Jump early for gentle hop — never clip a spring launch!)
    if (!inp.jump && !player.springLaunch && player.vy < -130 && player.dashTimer <= 0) {
      player.vy += stats.gravity * 1.15 * dt;
    }

    // Ability button (Xbox X / Keyboard X, J): Bro A Ground Punch / Bro B Forward Dash
    if (inp.abilityPressed && !player.crouching) {
      if (charCfg.id === 'broB') {
        const canDash = player.dashCooldown <= 0 && (player.onGround || player.airDashAvailable);
        if (canDash) {
          player.dashTimer = stats.dashDuration;
          player.dashCooldown = stats.dashCooldown;
          if (!player.onGround) player.airDashAvailable = false;
          window.SoundFX.dash();
          spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#7bf088', 7, 90);
          spawnFartGag('dash');
        }
      } else if (
        charCfg.id === 'broA' &&
        player.onGround &&
        player.punchTimer <= 0 &&
        player.punchCooldown <= 0
      ) {
        player.punchDuration = stats.punchDuration || 0.20;
        player.punchTimer = player.punchDuration;
        player.punchCooldown = stats.punchCooldown || 0.28;
        player.punchHitDone = false;
        player.vx = 0;
        window.SoundFX.punch(player.power >= 1);
      }
    }

    // Special button (Xbox B / Keyboard C, L): Signature Power-Ups (Waterpolo Ball / Comic Ant)
    if (inp.specialPressed && player.power === 2 && !player.crouching) {
      triggerSignatureAttack(charCfg);
    }

    // --- Update Moving Platforms & carry rider ---
    updateMovingPlatforms(dt);
    if (player.ridingPlatform) {
      const rp = player.ridingPlatform;
      player.x += rp.dx;
      player.y += rp.dy;
      if (player.x < 0) player.x = 0;
      else if (level && player.x > level.cols * TILE - player.w) player.x = level.cols * TILE - player.w;
      if (rp.dx !== 0) {
        const savedVx = player.vx;
        player.vx = rp.dx > 0 ? 1 : -1;
        resolvePlayerHorizontal();
        player.vx = savedVx;
      }
    }

    // --- Move & Collide X ---
    player.x += player.vx * dt;
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (level && player.x > level.cols * TILE - player.w) {
      player.x = level.cols * TILE - player.w;
      player.vx = 0;
    }
    resolvePlayerHorizontal();

    // --- Move & Collide Y ---
    const prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    player.onGround = false;
    player.ridingPlatform = null;
    resolvePlayerVertical(prevBottom);

    // Bro B Auto Ledge Grab & Climb
    tryStartLedgeClimb(inp, charCfg);

    // Check bouncy springs ('^')
    const footCol = Math.floor((player.x + player.w / 2) / TILE);
    const footRow = Math.floor((player.y + player.h - 1) / TILE);
    if (tileAt(footCol, footRow) === '^' && player.vy >= 0) {
      player.vy = -515;
      player.springLaunch = true;
      player.onGround = false;
      player.doubleJumpAvailable = true;
      player.airDashAvailable = true;
      springStates.set(`${footCol},${footRow}`, 0.32);
      window.SoundFX.spring();
      spawnParticles(footCol * TILE + 8, footRow * TILE + 4, '#ff7582', 6, 80);
    }

    // Collect floating coins
    for (let i = level.coins.length - 1; i >= 0; i--) {
      const [cc, cr] = level.coins[i];
      const coinBox = { x: cc * TILE + 3, y: cr * TILE + 2, w: 10, h: 12 };
      if (aabb(player, coinBox)) {
        level.coins.splice(i, 1);
        addCoins(1);
        window.SoundFX.coin();
        spawnParticles(cc * TILE + 8, cr * TILE + 8, '#ffe033', 5, 65);
      }
    }

    // Collect bonus +1 Extra Life medallions (e.g. Level 3 Bonus Cloud)
    for (const el of extraLives) {
      if (el.collected) continue;
      if (aabb(player, el)) {
        el.collected = true;
        if (el.id) rec.collectedExtraLives[el.id] = true;
        rec.lives++;
        rec.score += 1000;
        window.SoundFX.powerupCollect();
        addPopup(el.x + 7, el.y - 10, '1-UP! ♥', '#4ade80', true, '#14532d');
        spawnParticles(el.x + 7, el.y + 7, '#4ade80', 10, 95);
        spawnParticles(el.x + 7, el.y + 7, '#ffe033', 8, 85);
      }
    }

    // Check Checkpoints (supports single or multiple checkpoints per level, locked to each flag's own floor!)
    const checkpoints = getLevelCheckpoints();
    if (!rec.reachedCheckpoints) rec.reachedCheckpoints = Object.create(null);
    for (const cp of checkpoints) {
      const cpKey = `${cp.col},${cp.row}`;
      if (rec.reachedCheckpoints[cpKey]) continue;
      if (!level.checkpoints && rec.checkpointReached) continue;
      const cpX = cp.col * TILE;
      const cpY = (cp.row + 1) * TILE;
      const cpBot = player.y + player.h;
      if (
        player.x + player.w >= cpX &&
        player.x <= cpX + 48 &&
        cpBot >= cpY - 80 &&
        cpBot <= cpY + 12
      ) {
        rec.reachedCheckpoints[cpKey] = true;
        rec.checkpointReached = true;
        rec.activeCheckpoint = { col: cp.col, row: cp.row };
        window.SoundFX.checkpoint();
        addPopup(cpX + 8, cp.row * TILE - 34, 'CHECKPOINT!', '#7bf075', true);
        spawnParticles(cpX + 10, cp.row * TILE - 20, '#ffe033', 12, 95);
      }
    }

    // Check Finish Flagpole (strictly pole height above ground — never triggers from Floor 0 below!)
    if (typeof level.flagpoleCol === 'number' && level.flagpoleCol >= 0) {
      const poleX = level.flagpoleCol * TILE;
      const poleBaseY = level.groundRow * TILE;
      const poleBot = player.y + player.h;
      if (
        player.x + player.w >= poleX - 2 &&
        player.x <= poleX + 32 &&
        poleBot >= poleBaseY - 160 &&
        poleBot <= poleBaseY + 12
      ) {
        mode = 'flagpole';
        stateTimer = 0;
        player.x = poleX - player.w + 2;
        player.vx = 0;
        player.vy = 0;
        const advanceToLvl2 = gameOptions.map !== 'original' && rec.currentLevel === 1 && window.LEVEL_2;
        const advanceToLvl3 = gameOptions.map !== 'original' && rec.currentLevel === 2 && window.LEVEL_3;
        const advanceToLvl4 = gameOptions.map !== 'original' && rec.currentLevel === 3 && window.LEVEL_4;
        if (advanceToLvl2) {
          rec.pendingNextLevel = 2;
        } else if (advanceToLvl3) {
          rec.pendingNextLevel = 3;
        } else if (advanceToLvl4) {
          rec.pendingNextLevel = 4;
        } else {
          rec.cleared = true;
        }
        rec.score += 1000;
        window.SoundFX.stopMusic();
        window.SoundFX.flagpole();
        const clearMsg = advanceToLvl2 ? 'LEVEL 1 CLEAR!' : (advanceToLvl3 ? 'LEVEL 2 CLEAR!' : (advanceToLvl4 ? 'LEVEL 3 CLEAR!' : 'COURSE CLEAR!'));
        addPopup(poleX, player.y - 10, clearMsg, '#ffe033', true);
        spawnParticles(poleX, player.y, '#ffe033', 18, 120);
        return;
      }
    }

    // Floating Pizza Slice Mega-Fart Launchers
    for (const pl of pizzaLaunchers) {
      if (!isPizzaUnlocked(pl)) continue;
      if (pl.respawnTimer > 0) {
        pl.respawnTimer = Math.max(0, pl.respawnTimer - dt);
        continue;
      }
      if (aabb(player, pl)) {
        pl.respawnTimer = 3.5;
        player.crouching = false;
        player.dashTimer = 0;
        player.punchTimer = 0;
        player.ridingPlatform = null;
        player.springLaunch = false;
        if (pl.mode === 'arc') {
          player.pizzaRocket = {
            mode: 'arc',
            startX: player.x,
            startY: player.y,
            targetX: pl.landCol * TILE,
            targetY: pl.targetRow * TILE,
            arcHeight: pl.arcHeight || 72,
            duration: pl.duration || 1.15,
            timer: 0,
            cloudTick: 0
          };
          player.facing = pl.landCol * TILE >= player.x ? 1 : -1;
        } else {
          player.pizzaRocket = {
            mode: 'vertical',
            targetY: pl.targetRow * TILE,
            targetX: pl.landCol * TILE,
            timer: 0,
            cloudTick: 0
          };
        }
        if (tootMode) {
          window.SoundFX.megaFart();
          fartClouds.push({
            x: player.x + player.w / 2,
            y: player.y + player.h - 2,
            vx: 0,
            vy: 18,
            life: 0.65,
            maxLife: 0.65,
            hdKind: 'blast',
            size: 38,
            rot: 0
          });
          addPopup(player.x + 6, player.y - 10, 'PIZZA TOOT!', '#fff7a8', true, '#43a822');
        } else {
          window.SoundFX.pizzaBoost();
          addPopup(player.x + 6, player.y - 10, 'PIZZA BOOST!', '#ffe033', true, '#d62839');
        }
        return;
      }
    }

    // Blue Water ('W'/'w') & Orange Lava ('V'/'v') lethal hazards
    const hazRow = Math.floor((player.y + player.h - 4) / TILE);
    const hazCols = [Math.floor((player.x + 2) / TILE), Math.floor((player.x + player.w - 2) / TILE)];
    for (const hc of hazCols) {
      const hch = tileAt(hc, hazRow);
      if (hch === 'W' || hch === 'w') {
        window.SoundFX.splash();
        spawnParticles(player.x + player.w / 2, player.y + player.h - 4, '#72d8ff', 14, 120);
        addPopup(player.x + 6, player.y - 8, 'SPLASH!', '#72d8ff', true, '#1877d6');
        killPlayer();
        return;
      }
      if (hch === 'V' || hch === 'v') {
        window.SoundFX.splash();
        spawnParticles(player.x + player.w / 2, player.y + player.h - 4, '#ff7b1c', 14, 130);
        spawnParticles(player.x + player.w / 2, player.y + player.h - 4, '#ffe047', 6, 95);
        addPopup(player.x + 6, player.y - 8, 'HOT!', '#ffe047', true, '#d9380f');
        killPlayer();
        return;
      }
    }

    // Pit fall (bottom of active map)
    if (player.y > level.rows * TILE + 28) {
      killPlayer();
      return;
    }

    // Update Pickups, Projectiles, Enemies, Lava Bubbles, Rotating Hazards, Arrows & Boss Fight
    updatePickups(dt);
    updateProjectiles(dt);
    updateEnemies(dt);
    updateLavaBubbles(dt, true);
    updateRotatingHazards(dt, true);
    for (const ah of arrowHazards) {
      ah.update(dt, player, camX, camY, viewW, VIEW_H, window.SoundFX);
      if (ah.hitsPlayer(player)) {
        hurtPlayer(false);
      }
    }
    if (bossFight) {
      bossFight.update(dt, player, hurtPlayer);
    }
    if (autumnMobs) {
      autumnMobs.update(dt, player, hurtPlayer);
    }
    updateBumpedTiles(dt);
    for (const mp of mathPuzzles) {
      mp.update(dt);
    }
    updateParticlesAndPopups(dt);

    // Smooth camera with lookahead & smooth floor-band Y transitions
    const targetCamX = player.x - viewW * 0.36 + player.facing * 26;
    const maxCamX = Math.max(0, level.cols * TILE - viewW);
    camX += (Math.max(0, Math.min(maxCamX, targetCamX)) - camX) * Math.min(1, dt * 8);
    camY += (targetFloorCamY() - camY) * Math.min(1, dt * 6);
  }

  function resolvePlayerHorizontal() {
    const topRow = Math.floor((player.y + 2) / TILE);
    const botRow = Math.floor((player.y + player.h - 2) / TILE);

    if (player.vx > 0) {
      const rightCol = Math.floor((player.x + player.w) / TILE);
      for (let r = topRow; r <= botRow; r++) {
        const ch = tileAt(rightCol, r);
        if ((ch === 'C' || ch === 'c') && player.dashTimer > 0) {
          smashCrackedBlock(rightCol, r);
          continue;
        }
        if (isSolidTile(ch)) {
          player.x = rightCol * TILE - player.w;
          player.vx = 0;
          player.dashTimer = 0;
          break;
        }
      }
    } else if (player.vx < 0) {
      const leftCol = Math.floor(player.x / TILE);
      for (let r = topRow; r <= botRow; r++) {
        const ch = tileAt(leftCol, r);
        if ((ch === 'C' || ch === 'c') && player.dashTimer > 0) {
          smashCrackedBlock(leftCol, r);
          continue;
        }
        if (isSolidTile(ch)) {
          player.x = (leftCol + 1) * TILE;
          player.vx = 0;
          player.dashTimer = 0;
          break;
        }
      }
    }
  }

  function resolvePlayerVertical(prevBottom) {
    const leftCol = Math.floor((player.x + 2) / TILE);
    const rightCol = Math.floor((player.x + player.w - 2) / TILE);

    if (player.vy >= 0) {
      const botRow = Math.floor((player.y + player.h) / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        const ch = tileAt(c, botRow);
        if (isSolidTile(ch)) {
          player.y = botRow * TILE - player.h;
          player.vy = 0;
          player.onGround = true;
          break;
        }
        // One-way wooden/cloud platform ('=' or 'O')
        if (isOneWayTile(ch) && prevBottom <= botRow * TILE + 5) {
          player.y = botRow * TILE - player.h;
          player.vy = 0;
          player.onGround = true;
          break;
        }
      }
      // One-way Moving Platforms (clouds / rafts / elevators)
      if (!player.onGround) {
        for (const mp of movingPlatforms) {
          const padY = 6 + Math.max(0, mp.dy);
          if (
            player.x + player.w > mp.x + 2 &&
            player.x < mp.x + mp.w - 2 &&
            prevBottom <= mp.y + padY &&
            player.y + player.h >= mp.y
          ) {
            player.y = mp.y - player.h;
            player.vy = 0;
            player.onGround = true;
            player.ridingPlatform = mp;
            break;
          }
        }
      }
    } else if (player.vy < 0) {
      const topRow = Math.floor(player.y / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        const ch = tileAt(c, topRow);
        if (isSolidTile(ch)) {
          player.y = (topRow + 1) * TILE;
          player.vy = 0;
          hitBlockFromBelow(c, topRow);
          break;
        }
      }
    }
  }

  function updatePickups(dt) {
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      if (!p.alive) {
        pickups.splice(i, 1);
        continue;
      }
      p.vy = Math.min(420, p.vy + 750 * dt);
      p.x += p.vx * dt;
      // Horizontal bounce
      const col = p.vx >= 0 ? Math.floor((p.x + p.w) / TILE) : Math.floor(p.x / TILE);
      const midR = Math.floor((p.y + p.h / 2) / TILE);
      if (isSolidTile(tileAt(col, midR))) {
        p.vx = -p.vx;
      }
      p.y += p.vy * dt;
      const botR = Math.floor((p.y + p.h) / TILE);
      const midC = Math.floor((p.x + p.w / 2) / TILE);
      if (p.vy > 0 && (isSolidTile(tileAt(midC, botR)) || isOneWayTile(tileAt(midC, botR)))) {
        p.y = botR * TILE - p.h;
        p.vy = p.kind === 'star' ? -220 : 0;
      }

      if (aabb(player, p)) {
        p.alive = false;
        window.SoundFX.powerupCollect();
        currentRecord().score += 500;
        if (p.kind === 'mushroom') {
          if (player.power < 1) setPlayerPower(1);
          addPopup(p.x + 7, p.y - 6, 'SUPER!', '#ff7582', true);
        } else if (p.kind === 'waterpolo') {
          setPlayerPower(2);
          addPopup(p.x + 7, p.y - 8, 'WATERPOLO!', '#72d8ff', true);
        } else if (p.kind === 'antHero') {
          setPlayerPower(2);
          addPopup(p.x + 7, p.y - 8, 'COMIC ANT!', '#ffe033', true);
        } else if (p.kind === 'star') {
          player.starTimer = 9.0;
          window.SoundFX.startMusic('star');
          addPopup(p.x + 7, p.y - 8, 'SUPER STAR!', '#ffe033', true);
        }
        spawnParticles(p.x + 7, p.y + 7, '#ffe033', 10, 95);
      }
    }
  }

  function updateProjectiles(dt) {
    const comicWords = ['POW!', 'BONK!', 'WHAM!', 'ZAP!'];

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life -= dt;
      if (!pr.alive || pr.life <= 0 || pr.y > level.rows * TILE + 30) {
        projectiles.splice(i, 1);
        continue;
      }

      pr.vy = Math.min(440, pr.vy + (pr.kind === 'waterpolo' ? 880 : 820) * dt);
      pr.x += pr.vx * dt;

      // Wall check
      const frontCol = pr.vx > 0 ? Math.floor((pr.x + pr.w) / TILE) : Math.floor(pr.x / TILE);
      const midRow = Math.floor((pr.y + pr.h / 2) / TILE);
      if (isSolidTile(tileAt(frontCol, midRow))) {
        if (pr.kind === 'waterpolo') {
          // Splash pop on wall!
          pr.alive = false;
          spawnParticles(pr.x + 4, pr.y + 4, '#72d8ff', 7, 80);
          window.SoundFX.waterpoloBounce();
          continue;
        } else {
          // Comic Ant Hero climbs 1-tile ledges, or reverses on tall walls!
          if (!isSolidTile(tileAt(frontCol, midRow - 1))) {
            pr.y -= TILE;
            pr.vy = -80;
          } else {
            pr.vx = -pr.vx;
          }
        }
      }

      pr.y += pr.vy * dt;
      const botRow = Math.floor((pr.y + pr.h) / TILE);
      const midCol = Math.floor((pr.x + pr.w / 2) / TILE);
      if (pr.vy >= 0 && (isSolidTile(tileAt(midCol, botRow)) || isOneWayTile(tileAt(midCol, botRow)))) {
        pr.y = botRow * TILE - pr.h;
        if (pr.kind === 'waterpolo') {
          pr.vy = -195; // Classic Mario-style bouncy waterpolo ball!
          pr.bounces++;
          window.SoundFX.waterpoloBounce();
          spawnParticles(pr.x + 4, pr.y + pr.h, '#72d8ff', 4, 55);
          if (pr.bounces > 5) pr.alive = false;
        } else {
          pr.vy = 0;
        }
      }

      // Hit boss (Waterpolo Ball & Comic Ant Hero hurt King Chestnut anytime!)
      if (bossFight && bossFight.checkProjectile(pr)) {
        continue;
      }

      // Hit Autumn World mushroom mobs!
      if (autumnMobs && autumnMobs.checkProjectile(pr)) {
        continue;
      }

      // Hit enemies!
      for (const e of enemies) {
        if (!e.alive || e.squished) continue;
        if (aabb(pr, e)) {
          e.alive = false;
          currentRecord().score += 200;
          if (pr.kind === 'waterpolo') {
            pr.alive = false;
            window.SoundFX.waterpoloBounce();
            spawnParticles(e.x + 8, e.y + 8, '#72d8ff', 10, 110);
            spawnParticles(e.x + 8, e.y + 8, '#ffe033', 6, 90);
            addPopup(e.x + 8, e.y - 6, 'SPLASH!', '#72d8ff', true, '#e63946', pickActionBubble());
          } else {
            // Comic Ant Hero bonks with POW!/BONK! and keeps marching (1 bonk per ant or 2!)
            pr.alive = false;
            window.SoundFX.comicBonk();
            const word = comicWords[Math.floor(Math.random() * comicWords.length)];
            spawnParticles(e.x + 8, e.y + 8, '#ffe033', 10, 120);
            spawnParticles(e.x + 8, e.y + 8, '#ff595e', 6, 95);
            addPopup(e.x + 8, e.y - 8, word, '#ffe033', true, '#e63946', pickActionBubble());
          }
          break;
        }
      }
    }
  }

  function updateEnemies(dt) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e.alive) {
        enemies.splice(i, 1);
        continue;
      }
      if (e.squished) {
        e.squishTimer -= dt;
        if (e.squishTimer <= 0) e.alive = false;
        continue;
      }
      if (e.kickGraceTimer > 0) {
        e.kickGraceTimer = Math.max(0, e.kickGraceTimer - dt);
      }

      // Only wake enemies near camera
      if (Math.abs(e.x - player.x) > Math.max(360, viewW * 0.85)) continue;

      e.vy = Math.min(440, e.vy + 820 * dt);
      e.x += e.vx * dt;

      // Wall turn-around
      const frontCol = e.vx > 0 ? Math.floor((e.x + e.w) / TILE) : Math.floor(e.x / TILE);
      const midRow = Math.floor((e.y + e.h / 2) / TILE);
      if (isSolidTile(tileAt(frontCol, midRow))) {
        e.vx = -e.vx;
      }

      e.y += e.vy * dt;
      const botRow = Math.floor((e.y + e.h) / TILE);
      const midCol = Math.floor((e.x + e.w / 2) / TILE);
      if (e.vy >= 0 && (isSolidTile(tileAt(midCol, botRow)) || isOneWayTile(tileAt(midCol, botRow)))) {
        e.y = botRow * TILE - e.h;
        e.vy = 0;

        // Avoid walking blindly into pits (except sliding shells)
        if (!e.shellSliding) {
          const aheadCol = e.vx > 0 ? Math.floor((e.x + e.w + 2) / TILE) : Math.floor((e.x - 2) / TILE);
          if (!isSolidTile(tileAt(aheadCol, botRow)) && !isOneWayTile(tileAt(aheadCol, botRow))) {
            e.vx = -e.vx;
          }
        }

        if (e.kind === 'hopper') {
          e.hopTimer -= dt;
          if (e.hopTimer <= 0) {
            e.vy = -225;
            e.hopTimer = 1.05;
          }
        }
      }

      // Enemies splash / sizzle out if they fall or jump into water or lava!
      const eHazRow = Math.floor((e.y + e.h - 3) / TILE);
      const eHazCol = Math.floor((e.x + e.w / 2) / TILE);
      const eHch = tileAt(eHazCol, eHazRow);
      if (eHch === 'W' || eHch === 'w') {
        e.alive = false;
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#72d8ff', 8, 95);
        continue;
      }
      if (eHch === 'V' || eHch === 'v') {
        e.alive = false;
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff7b1c', 8, 105);
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ffe047', 4, 80);
        continue;
      }

      if (e.y > level.rows * TILE + 40) {
        e.alive = false;
        continue;
      }

      // Sliding shell hits other enemies
      if (e.shellSliding) {
        for (const other of enemies) {
          if (other === e || !other.alive || other.squished) continue;
          if (aabb(e, other)) {
            other.alive = false;
            currentRecord().score += 200;
            window.SoundFX.stomp();
            spawnParticles(other.x + 8, other.y + 8, '#ffe033', 8, 95);
          }
        }
      }

      // Player vs Enemy collision (skip during warp pipes, pizza rockets, and ledge climbs)
      if (player.pipeState || player.pizzaRocket || player.climbState) continue;
      if (aabb(player, e)) {
        // Super Star or Bro B Dash bowls right through!
        if (player.starTimer > 0 || player.dashTimer > 0) {
          e.alive = false;
          currentRecord().score += 200;
          window.SoundFX.comicBonk();
          spawnParticles(e.x + 8, e.y + 8, '#ffe033', 10, 110);
          addPopup(e.x + 8, e.y - 6, player.dashTimer > 0 ? 'DASH!' : 'STAR!', '#ffe033', true, '#e63946', player.dashTimer > 0 ? pickActionBubble() : null);
          continue;
        }

        // Generous kid-friendly stomp check!
        const playerBottom = player.y + player.h;
        const isStomp = player.vy > -10 && playerBottom - player.vy * dt <= e.y + e.h * 0.65;

        if (isStomp) {
          player.vy = -255;
          player.doubleJumpAvailable = true;
          player.airDashAvailable = true;
          window.SoundFX.stomp();
          currentRecord().score += 200;
          spawnParticles(e.x + 8, e.y + 8, '#ffffff', 6, 75);

          if (e.kind === 'shell' && !e.inShell) {
            e.inShell = true;
            e.shellSliding = false;
            e.vx = 0;
            addPopup(e.x + 8, e.y - 6, '200', '#ffffff');
          } else if (e.kind === 'shell' && e.inShell && !e.shellSliding) {
            e.shellSliding = true;
            e.kickGraceTimer = 0.25;
            e.vx = player.x < e.x ? 220 : -220;
          } else {
            e.squished = true;
            e.squishTimer = 0.35;
            e.vx = 0;
            addPopup(e.x + 8, e.y - 6, '200', '#ffffff');
          }
        } else if (e.kind === 'shell' && e.inShell && !e.shellSliding) {
          // Kick stationary shell!
          e.shellSliding = true;
          e.kickGraceTimer = 0.25;
          e.vx = player.x < e.x ? 220 : -220;
          window.SoundFX.stomp();
        } else if (!(e.kind === 'shell' && e.kickGraceTimer > 0)) {
          hurtPlayer();
        }
      }
    }
  }

  function updateBumpedTiles(dt) {
    for (const [k, offset] of bumpedTiles.entries()) {
      const next = offset + 28 * dt;
      if (next >= 0) bumpedTiles.delete(k);
      else bumpedTiles.set(k, next);
    }
    for (const [k, timer] of springStates.entries()) {
      const next = timer - dt;
      if (next <= 0) springStates.delete(k);
      else springStates.set(k, next);
    }
  }

  function updateParticlesAndPopups(dt) {
    for (let i = fartClouds.length - 1; i >= 0; i--) {
      const fc = fartClouds[i];
      fc.life -= dt;
      if (fc.life <= 0) {
        fartClouds.splice(i, 1);
        continue;
      }
      fc.vx *= Math.max(0, 1 - 4.5 * dt);
      fc.vy *= Math.max(0, 1 - 3.5 * dt);
      fc.x += fc.vx * dt;
      fc.y += fc.vy * dt;
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      pt.vy += 420 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life -= dt;
      if (pp.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      pp.y += pp.vy * dt;
    }
  }

  // --- Render ---
  function render() {
    const renderScale = getRenderScale();
    ctx.save();
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    if (screenShake > 0) {
      const mag = screenShake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    if (mode === 'title') {
      ctx.restore();
      return;
    }

    if (mode === 'ready') {
      renderReadyScreen();
      ctx.restore();
      return;
    }

    if (mode === 'summary') {
      renderSummaryScreen();
      ctx.restore();
      return;
    }

    if (mode === 'world_map' && window.WorldMap) {
      window.WorldMap.draw(ctx, viewW, VIEW_H, globalTime);
      ctx.restore();
      return;
    }

    if (mode === 'cutscene' && window.CutscenePlayer) {
      window.CutscenePlayer.draw(ctx, viewW, VIEW_H, globalTime);
      ctx.restore();
      return;
    }

    // World background
    window.Sprites.drawBackground(ctx, camX, viewW, VIEW_H, globalTime, camY, level.floors || 1, level.floorThemes || null);

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // Draw visible tiles (draw pipe tiles after player when sliding inside a warp pipe!)
    const startCol = Math.max(0, Math.floor(camX / TILE) - 1);
    const endCol = Math.min(level.cols - 1, Math.ceil((camX + viewW) / TILE) + 1);
    const startRow = Math.max(0, Math.floor(camY / TILE) - 1);
    const endRow = Math.min(level.rows - 1, Math.ceil((camY + VIEW_H) / TILE) + 1);
    const visLeft = camX - 24;
    const visRight = camX + viewW + 24;
    const visTop = camY - 24;
    const visBottom = camY + VIEW_H + 24;
    const isPiping = !!player.pipeState;

    // Layer 1 (BEHIND tiles): Towering Props, Giant Kraken Tentacles, & Grounded Signposts
    // Drawing signposts & tree/mast trunks behind tiles hides cut-off bases seamlessly in sand/cloud/grass!
    if (level.decorProps && window.Sprites.drawDecorProp) {
      for (const prop of level.decorProps) {
        const pH = prop.height || 290;
        const pTop = prop.anchorTop ? prop.y : (prop.y - pH);
        const pBot = prop.anchorTop
          ? (typeof prop.clipMaxY === 'number' ? Math.min(prop.clipMaxY, prop.y + pH) : (prop.y + pH))
          : prop.y;
        if (
          prop.x + 380 >= visLeft && prop.x - 380 <= visRight &&
          pBot + 40 >= visTop && pTop - 40 <= visBottom
        ) {
          window.Sprites.drawDecorProp(ctx, prop, globalTime);
        }
      }
    }
    if (level.krakens && window.Sprites.drawKraken) {
      for (const kr of level.krakens) {
        if (
          kr.x + 160 >= visLeft && kr.x - 160 <= visRight &&
          kr.y + 40 >= visTop && kr.y - 220 <= visBottom
        ) {
          window.Sprites.drawKraken(ctx, kr, globalTime);
        }
      }
    }
    if (warpDoors && warpDoors.length > 0) {
      const nearDoor = window.WarpDoor ? window.WarpDoor.findDoorAtPlayer(warpDoors, player) : null;
      for (const wd of warpDoors) {
        if (!wd.isVisible || wd.isVisible(camX, camY, viewW, VIEW_H)) {
          wd.draw(ctx, globalTime, nearDoor === wd);
        }
      }
    }
    if (level.pipeSigns && window.Sprites.drawPipeSign) {
      for (const ps of level.pipeSigns) {
        if (
          ps.col < startCol - 2 || ps.col > endCol + 2 ||
          ps.row < startRow - 2 || ps.row > endRow + 2
        ) continue;
        window.Sprites.drawPipeSign(ctx, ps, globalTime);
      }
    }
    for (const mp of mathPuzzles) {
      const cfg = mp.cfg;
      if (!cfg || !mp.drawSign) continue;
      const sCol = (gameOptions.graphics === 'hd' && typeof cfg.hdSignCol === 'number') ? cfg.hdSignCol : cfg.signCol;
      const sRow = (gameOptions.graphics === 'hd' && typeof cfg.hdGroundRow === 'number') ? (cfg.hdGroundRow - 3) : cfg.signRow;
      if (
        sCol < startCol - 6 || sCol > endCol + 6 ||
        sRow < startRow - 5 || sRow > endRow + 5
      ) continue;
      mp.drawSign(ctx, globalTime);
    }

    // Layer 2: World Tiles
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const ch = level.grid[r][c];
        if (ch !== '.' && (!isPiping || (ch !== '[' && ch !== ']' && ch !== 'L' && ch !== 'R'))) {
          const bump = bumpedTiles.get(`${c},${r}`) || 0;
          let meta = null;
          if (ch === '^') {
            meta = { springTimer: springStates.get(`${c},${r}`) || 0 };
          } else if (ch === 'T') {
            const cm = level._canopyMeta && level._canopyMeta[`${c},${r}`];
            meta = {
              leftEdge: tileAt(c - 1, r) !== 'T',
              rightEdge: tileAt(c + 1, r) !== 'T',
              style: cm ? cm.style : 0,
              runOffset: cm ? cm.runOffset : 0,
              palette: level.themePalette || null
            };
          } else if (ch === 'W' || ch === 'w') {
            const flIdx = Math.max(0, Math.min(2, Math.floor(r / (level.floorHeightTiles || 17))));
            const theme = Array.isArray(level.floorThemes) ? level.floorThemes[flIdx] : 'meadow';
            meta = { theme, col: c };
          } else if (ch === 'a') {
            meta = { isBurrowWall: tileAt(c, r - 1) !== 'A' };
          } else if (ch === 'O') {
            meta = {
              leftEmpty: tileAt(c - 1, r) !== 'O' && tileAt(c - 1, r) !== 'o',
              rightEmpty: tileAt(c + 1, r) !== 'O' && tileAt(c + 1, r) !== 'o',
              belowCloud: tileAt(c, r + 1) === 'o' || tileAt(c, r + 1) === 'O'
            };
          } else if (ch === 'N') {
            meta = {
              leftEdge: tileAt(c - 1, r) !== 'N' && tileAt(c - 1, r) !== 'n',
              rightEdge: tileAt(c + 1, r) !== 'N' && tileAt(c + 1, r) !== 'n',
              col: c
            };
          } else if (ch === 'G') {
            meta = {
              leftEdge: tileAt(c - 1, r) !== 'G' && tileAt(c - 1, r) !== 'D',
              rightEdge: tileAt(c + 1, r) !== 'G' && tileAt(c + 1, r) !== 'D',
              palette: level.themePalette || null
            };
          } else if (ch === 'D' && level.themePalette === 'autumn') {
            meta = { palette: 'autumn' };
          } else if (ch === 'L' || ch === 'R') {
            meta = { tuckBottom: tileAt(c, r + 1) === 'O' || tileAt(c, r + 1) === 'T' };
          } else if (ch === 'r' || ch === 'e') {
            meta = {
              leftEdge: tileAt(c - 1, r) !== ch,
              rightEdge: tileAt(c + 1, r) !== ch
            };
          }
          window.Sprites.drawTile(ctx, ch, c * TILE, r * TILE, globalTime, bump, meta);
        }
      }
    }

    // Draw Moving Platforms (Clouds / Rafts / Elevators)
    for (const mp of movingPlatforms) {
      if (!mp.isVisible || mp.isVisible(camX, camY, viewW, VIEW_H)) {
        mp.draw(ctx, globalTime);
      }
    }

    // Draw Wooden Gate lock headers & PZ badges (Level 2)
    if (level.woodenGates && window.Sprites.drawWoodenGateHeader) {
      const solvedMap = currentRecord().solvedPuzzles;
      for (const gate of level.woodenGates) {
        if (
          gate.col < startCol - 2 || gate.col > endCol + 2 ||
          gate.lockRow < startRow - 2 || gate.lockRow > endRow + 2
        ) continue;
        const isOpen = Boolean(gameOptions.devMode || (solvedMap && solvedMap[gate.id] && solvedMap[gate.id].solved));
        window.Sprites.drawWoodenGateHeader(ctx, gate, isOpen, globalTime);
      }
    }

    // Draw Roadworks fork markers!
    for (const sign of level.roadworksSigns) {
      if (
        sign.col < startCol - 3 || sign.col > endCol + 3 ||
        sign.row < startRow - 4 || sign.row > endRow + 3
      ) continue;
      window.Sprites.drawRoadworksSign(
        ctx,
        sign.col * TILE,
        sign.row * TILE,
        sign.label,
        sign.direction,
        globalTime
      );
    }

    // Draw Checkpoint Flag(s)
    {
      const rec = currentRecord();
      for (const cp of getLevelCheckpoints()) {
        if (
          cp.col >= startCol - 2 && cp.col <= endCol + 2 &&
          cp.row >= startRow - 3 && cp.row <= endRow + 3
        ) {
          const cpKey = `${cp.col},${cp.row}`;
          const reached = Boolean(
            (rec.reachedCheckpoints && rec.reachedCheckpoints[cpKey]) ||
            (rec.checkpointReached && !level.checkpoints)
          );
          window.Sprites.drawCheckpoint(
            ctx,
            cp.col * TILE,
            cp.row * TILE,
            reached,
            globalTime
          );
        }
      }
    }

    // Draw Flagpole & Castle
    if (typeof level.flagpoleCol === 'number' && level.flagpoleCol >= 0) {
      const poleX = level.flagpoleCol * TILE;
      const poleGroundY = level.groundRow * TILE;
      if (
        poleX + 260 >= camX && poleX - 32 <= camX + viewW &&
        poleGroundY >= camY - 24 && poleGroundY - 180 <= camY + VIEW_H
      ) {
        window.Sprites.drawFlagpoleAndCastle(
          ctx,
          poleX,
          poleGroundY,
          flagDropY,
          level.castleStyle || 'normal'
        );
      }
    }

    // Draw floating coins
    for (const [cc, cr] of level.coins) {
      if (cc >= startCol && cc <= endCol && cr >= startRow && cr <= endRow) {
        window.Sprites.drawCoin(ctx, cc * TILE, cr * TILE, globalTime);
      }
    }

    // Draw pickups, bonus +1 Extra Life medallions & active Pizza Slice launchers
    for (const p of pickups) {
      if (p.x + p.w >= visLeft && p.x <= visRight && p.y + p.h >= visTop && p.y <= visBottom) {
        window.Sprites.drawPickup(ctx, p, globalTime);
      }
    }
    for (const el of extraLives) {
      if (el.collected) continue;
      if (el.x + el.w >= visLeft && el.x <= visRight && el.y + el.h >= visTop && el.y <= visBottom) {
        const bob = Math.sin(globalTime * 4.5 + el.x * 0.1) * 2.2;
        const cx = el.x + el.w / 2;
        const cy = el.y + el.h / 2 + bob;
        ctx.save();
        ctx.fillStyle = 'rgba(74, 222, 128, 0.30)';
        ctx.beginPath();
        ctx.arc(cx, cy, 10 + Math.sin(globalTime * 6) * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        window.Sprites.drawPixelText(ctx, '♥', cx, cy + 0.5, {
          align: 'center',
          baseline: 'middle',
          scale: 0.95,
          color: '#fef08a',
          shadow: '#052e16'
        });
        window.Sprites.drawPixelText(ctx, '1-UP', cx, cy - 12, {
          align: 'center',
          baseline: 'middle',
          scale: 0.85,
          color: '#86efac',
          shadow: '#052e16'
        });
        ctx.restore();
      }
    }
    for (const pl of pizzaLaunchers) {
      if (pl.x + pl.w >= visLeft && pl.x <= visRight && pl.y + pl.h >= visTop && pl.y <= visBottom) {
        if (isPizzaUnlocked(pl)) {
          if (pl.respawnTimer <= 0) window.Sprites.drawPizzaSlice(ctx, pl, globalTime);
        } else if (pl.showLockedHint) {
          const pulse = 0.45 + 0.35 * Math.sin(globalTime * 4);
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([2, 2]);
          ctx.strokeRect(Math.round(pl.x) - 1, Math.round(pl.y) - 1, pl.w + 2, pl.h + 2);
          ctx.setLineDash([]);
          ctx.restore();
          window.Sprites.drawPixelText(ctx, String(pl.unlockByPuzzle || 'PZ'), pl.x + pl.w / 2, pl.y - 9, {
            align: 'center',
            baseline: 'top',
            scale: 0.9,
            color: '#fde047',
            shadow: '#090d1a'
          });
        }
      }
    }

    // Draw enemies
    for (const e of enemies) {
      if (e.x + e.w >= visLeft && e.x <= visRight && e.y + e.h >= visTop && e.y <= visBottom) {
        window.Sprites.drawEnemy(ctx, e, globalTime);
      }
    }

    // Draw Autumn World mushroom mobs & floating spore clouds
    if (autumnMobs) {
      autumnMobs.draw(ctx, globalTime);
    }

    // Draw projectiles (Waterpolo Ball & Comic Ant Hero!)
    for (const pr of projectiles) {
      if (pr.kind === 'waterpolo') window.Sprites.drawWaterpoloBall(ctx, pr, globalTime);
      else window.Sprites.drawComicAnt(ctx, pr, globalTime);
    }

    // Draw Comic Fart Clouds behind Player
    for (const fc of fartClouds) {
      window.Sprites.drawFartCloud(ctx, fc, globalTime);
    }

    // Draw Math Puzzles (sign, digit blocks, bridge highlights, fireworks)
    for (const mp of mathPuzzles) {
      const cfg = mp.cfg;
      const hasFx = (mp.fireworks && mp.fireworks.length > 0) || (mp.sparks && mp.sparks.length > 0);
      if (!hasFx && cfg) {
        const minC = Math.min(cfg.signCol, ...(cfg.blockCols || [cfg.signCol]));
        const maxC = Math.max(cfg.signCol, ...(cfg.blockCols || [cfg.signCol]), typeof cfg.resetCol === 'number' ? cfg.resetCol : cfg.signCol);
        const minR = Math.min(cfg.signRow, cfg.blockRow);
        const maxR = Math.max(cfg.signRow, cfg.blockRow);
        const revealVisible = (cfg.revealTiles || []).some(
          (rt) => rt.col >= startCol - 1 && rt.col <= endCol + 1 && rt.row >= startRow - 1 && rt.row <= endRow + 1
        );
        if (!revealVisible && (maxC < startCol - 4 || minC > endCol + 4 || maxR < startRow - 3 || minR > endRow + 3)) {
          continue;
        }
      }
      mp.draw(ctx, globalTime, bumpedTiles, true);
    }

    // Draw Bouncing Lava Fireballs (Podoboos)
    for (const lb of lavaBubbles) {
      if (!lb.isVisible || lb.isVisible(camX, camY, viewW, VIEW_H)) {
        lb.draw(ctx, globalTime);
      }
    }

    // Draw Rotating Hazards (360-deg firebars & treetop cutters)
    for (const rh of rotatingHazards) {
      if (!rh.isVisible || rh.isVisible(camX, camY, viewW, VIEW_H)) {
        rh.draw(ctx, globalTime);
      }
    }

    // Draw Flying Duckable Arrows
    for (const ah of arrowHazards) {
      ah.draw(ctx, globalTime, camX, viewW);
    }

    // Draw Boss Fight (King Chestnut, Portcullis Gates & Béla the Teddy Bear!)
    if (bossFight) {
      bossFight.draw(ctx, globalTime);
    }

    // Draw Player (and fade gently during Warp Door transitions, or foreground pipe tiles if sliding through a warp pipe!)
    if (player.doorState) {
      const ds = player.doorState;
      const a = ds.phase === 'enter'
        ? Math.max(0.1, 1 - ds.timer / 0.34)
        : Math.min(1, ds.timer / 0.30);
      ctx.save();
      ctx.globalAlpha = a;
      window.Sprites.drawPlayer(ctx, player, currentRecord().charCfg, globalTime);
      ctx.restore();
    } else {
      window.Sprites.drawPlayer(ctx, player, currentRecord().charCfg, globalTime);
    }
    if (isPiping) {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const ch = level.grid[r][c];
          if (ch === '[' || ch === ']' || ch === 'L' || ch === 'R') {
            const pMeta = (ch === 'L' || ch === 'R') ? { tuckBottom: tileAt(c, r + 1) === 'O' || tileAt(c, r + 1) === 'T' } : null;
            window.Sprites.drawTile(ctx, ch, c * TILE, r * TILE, globalTime, 0, pMeta);
          }
        }
      }
      // Keep cloud & canopy tops layered in front of tucked pipe bottoms during warp animation!
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const ch = level.grid[r][c];
          if (ch === 'O' && (tileAt(c, r - 1) === 'L' || tileAt(c, r - 1) === 'R')) {
            const oMeta = {
              leftEmpty: tileAt(c - 1, r) !== 'O' && tileAt(c - 1, r) !== 'o',
              rightEmpty: tileAt(c + 1, r) !== 'O' && tileAt(c + 1, r) !== 'o',
              belowCloud: tileAt(c, r + 1) === 'o' || tileAt(c, r + 1) === 'O'
            };
            window.Sprites.drawTile(ctx, 'O', c * TILE, r * TILE, globalTime, 0, oMeta);
          } else if (ch === 'T' && (tileAt(c, r - 1) === 'L' || tileAt(c, r - 1) === 'R')) {
            const cm = level._canopyMeta && level._canopyMeta[`${c},${r}`];
            const tMeta = {
              leftEdge: tileAt(c - 1, r) !== 'T',
              rightEdge: tileAt(c + 1, r) !== 'T',
              style: cm ? cm.style : 0,
              runOffset: cm ? cm.runOffset : 0
            };
            window.Sprites.drawTile(ctx, 'T', c * TILE, r * TILE, globalTime, 0, tMeta);
          }
        }
      }
    }

    // Draw Particles
    for (const pt of particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }

    // Draw Floating Score / Comic POW! Bursts (crisp 16-bit pixel font)
    for (const pp of popups) {
      if (pp.comic) {
        if (
          gameOptions.graphics === 'hd' &&
          pp.spriteKey &&
          window.SpritesHD &&
          window.SpritesHD.drawComicBubble &&
          window.SpritesHD.drawComicBubble(ctx, pp)
        ) {
          continue;
        }
        const tw = window.Sprites.measurePixelText(pp.text, 1) + 10;
        ctx.fillStyle = '#1a1a24';
        ctx.fillRect(Math.round(pp.x - tw / 2 - 1), Math.round(pp.y - 10), Math.round(tw + 2), 13);
        ctx.fillStyle = pp.bgColor || '#e63946';
        ctx.fillRect(Math.round(pp.x - tw / 2), Math.round(pp.y - 9), Math.round(tw), 11);
        window.Sprites.drawPixelText(ctx, pp.text, Math.round(pp.x), Math.round(pp.y - 4), {
          align: 'center',
          baseline: 'middle',
          color: pp.color,
          shadow: '#1a1a24'
        });
      } else {
        window.Sprites.drawPixelText(ctx, pp.text, Math.round(pp.x), Math.round(pp.y), {
          align: 'center',
          baseline: 'bottom',
          color: pp.color,
          shadow: '#1a1a24'
        });
      }
    }

    ctx.restore();

    // Draw SNES HUD
    renderHUD();
    if (bossFight && bossFight.drawHud) {
      bossFight.drawHud(ctx, viewW);
    }

    ctx.restore();
  }

  function renderHUD() {
    const rec = currentRecord();
    const cfg = rec.charCfg;

    const hudRight = Math.max(220, viewW - cachedRightSafePad);

    // Top translucent bar
    ctx.fillStyle = 'rgba(12, 18, 36, 0.72)';
    ctx.fillRect(0, 0, viewW, 24);

    window.Sprites.drawPixelText(ctx, `${cfg.name}`, 10, 4, {
      color: cfg.palette.cap,
      shadow: '#090d1a'
    });
    window.Sprites.drawPixelText(ctx, `♥x${rec.lives}`, 10, 14, {
      color: '#ffffff',
      shadow: '#090d1a'
    });

    // Score & Coins
    const scoreX = hudRight < 280 ? 58 : 76;
    window.Sprites.drawPixelText(ctx, `SCORE ${String(rec.score).padStart(6, '0')}`, scoreX, 4, {
      color: '#ffe46b',
      shadow: '#090d1a'
    });
    window.Sprites.drawPixelText(ctx, `COINS ${String(rec.coins).padStart(2, '0')}`, scoreX, 14, {
      color: '#ffd166',
      shadow: '#090d1a'
    });

    // World label (shown when there is ample horizontal space between score and right abilities)
    const spanAfterScore = hudRight - (scoreX + 78);
    if (spanAfterScore >= 235) {
      const midX = Math.round(scoreX + 78 + (spanAfterScore - 140) / 2);
      window.Sprites.drawPixelText(ctx, (level && level.name) || 'WORLD 1-1', midX, 4, {
        align: 'center',
        color: '#99e9ff',
        shadow: '#090d1a'
      });
      window.Sprites.drawPixelText(ctx, rec.checkpointReached ? 'CHECKPOINT ★' : currentFloorLabel(), midX, 14, {
        align: 'center',
        color: '#ffffff',
        shadow: '#090d1a'
      });
    }

    // Active Abilities Badge (safely left of the floating toolbar!)
    if (hudRight >= 280) {
      window.Sprites.drawPixelText(ctx, `SPECIAL: ${cfg.baselineName.toUpperCase()}`, hudRight, 4, {
        align: 'right',
        color: '#8bf5b5',
        shadow: '#090d1a'
      });
      if (player.power === 2) {
        window.Sprites.drawPixelText(ctx, `POWER: ${cfg.powerupName.toUpperCase()}!`, hudRight, 14, {
          align: 'right',
          color: '#ffe033',
          shadow: '#090d1a'
        });
      } else if (player.power === 1) {
        window.Sprites.drawPixelText(ctx, 'SIZE: SUPER', hudRight, 14, {
          align: 'right',
          color: '#ff99a8',
          shadow: '#090d1a'
        });
      } else {
        window.Sprites.drawPixelText(ctx, 'HIT ? BLOCKS FOR POWER!', hudRight, 14, {
          align: 'right',
          color: '#cbd5f5',
          shadow: '#090d1a'
        });
      }
    }

    // Developer Mode indicator badge
    if (gameOptions.devMode) {
      const bx = 8;
      const by = 27;
      const bw = 96;
      const bh = 11;
      ctx.fillStyle = 'rgba(20, 83, 45, 0.85)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      window.Sprites.drawPixelText(ctx, 'DEV: GATES OPEN', bx + bw / 2, by + bh / 2, {
        align: 'center',
        baseline: 'middle',
        scale: 0.72,
        color: '#bbf7d0',
        shadow: '#052e16'
      });
    }
  }

  function renderTitle() {
    window.Sprites.drawBackground(ctx, globalTime * 22, viewW, VIEW_H, globalTime);
    // Ground strip across full parametric width
    const tilesAcross = Math.ceil(viewW / TILE) + 1;
    for (let c = 0; c < tilesAcross; c++) {
      window.Sprites.drawTile(ctx, 'G', c * TILE, VIEW_H - 32, globalTime);
      window.Sprites.drawTile(ctx, 'D', c * TILE, VIEW_H - 16, globalTime);
    }

    // Show both brothers standing proudly on the title screen!
    const demoA = { x: Math.round(viewW / 2 - 136), y: VIEW_H - 58, w: 13, h: 26, vx: 0, vy: 0, facing: 1, onGround: true, power: 2, invulnTimer: 0, starTimer: 0, dashTimer: 0, punchTimer: 0, doubleJumpSpin: 0 };
    const demoB = { x: Math.round(viewW / 2 + 123), y: VIEW_H - 58, w: 13, h: 26, vx: 0, vy: 0, facing: -1, onGround: true, power: 2, invulnTimer: 0, starTimer: 0, dashTimer: 0, punchTimer: 0, doubleJumpSpin: 0 };
    window.Sprites.drawPlayer(ctx, demoA, window.CHARACTERS[0], globalTime);
    window.Sprites.drawPlayer(ctx, demoB, window.CHARACTERS[1], globalTime);

    // Retro 16-bit Logo Plaque (centered)
    const plaqueW = Math.min(304, viewW - 24);
    const px = Math.round(viewW / 2 - plaqueW / 2);
    ctx.fillStyle = '#1a1e33';
    ctx.fillRect(px, 22, plaqueW, 62);
    ctx.fillStyle = '#d62839';
    ctx.fillRect(px + 3, 25, plaqueW - 6, 56);
    ctx.fillStyle = '#ff5964';
    ctx.fillRect(px + 3, 25, plaqueW - 6, 6);

    ctx.textAlign = 'center';
    ctx.font = 'bold 21px monospace';
    ctx.fillStyle = '#3b0a0f';
    ctx.fillText('SUPER BROS. ADVENTURE', viewW / 2 + 2, 53);
    ctx.fillStyle = '#ffe46b';
    ctx.fillText('SUPER BROS. ADVENTURE', viewW / 2, 51);

    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('16-BIT LEVEL 1 PROTOTYPE • WATERPOLO & COMIC ANT EDITION', viewW / 2, 71);

    // Menu options (centered)
    const options = [
      '2 PLAYERS — CLASSIC ALTERNATING TURNS',
      '1 PLAYER  — BRO A (2x Jump + Punch + Waterpolo)',
      '1 PLAYER  — BRO B (Dash + Climb + Comic Ant)'
    ];
    const menuW = Math.min(284, viewW - 20);
    const mx = Math.round(viewW / 2 - menuW / 2);
    ctx.fillStyle = 'rgba(12, 18, 36, 0.82)';
    ctx.fillRect(mx, 102, menuW, 76);

    options.forEach((label, idx) => {
      const y = 122 + idx * 22;
      const selected = idx === menuOption;
      if (selected) {
        ctx.fillStyle = '#ffe46b';
        ctx.fillText('▶ ' + label + ' ◀', viewW / 2, y);
      } else {
        ctx.fillStyle = '#c4d2f5';
        ctx.fillText(label, viewW / 2, y);
      }
    });

    // Blinking Start prompt
    if (Math.floor(globalTime * 2.5) % 2 === 0) {
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = '#1a1e33';
      ctx.fillText('PRESS [A] ON XBOX CONTROLLER OR [ENTER / SPACE] TO PLAY', viewW / 2 + 1, 204);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('PRESS [A] ON XBOX CONTROLLER OR [ENTER / SPACE] TO PLAY', viewW / 2, 203);
    }
  }

  function renderReadyScreen() {
    const rec = currentRecord();
    const cfg = rec.charCfg;

    if (gameOptions.graphics === 'hd') {
      const broKey = cfg.id === 'broB' ? 'marci' : 'miksa';
      const rImg = getReadyImg(broKey);
      if (rImg && rImg.complete && rImg.naturalWidth > 0) {
        ctx.fillStyle = '#0b1020';
        ctx.fillRect(0, 0, viewW, VIEW_H);
        const scale = Math.max(viewW / rImg.naturalWidth, VIEW_H / rImg.naturalHeight);
        const dw = rImg.naturalWidth * scale;
        const dh = rImg.naturalHeight * scale;
        ctx.drawImage(rImg, (viewW - dw) / 2, (VIEW_H - dh) / 2, dw, dh);

        // Sleek bottom storybook info bar
        const barH = 34;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.fillRect(0, VIEW_H - barH, viewW, barH);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(0, VIEW_H - barH, viewW, 2);

        const lvlText = (level && level.name) || 'WORLD 1-1';
        window.Sprites.drawPixelText(ctx, `${lvlText}   •   ♥ x ${rec.lives}   •   SCORE ${rec.score}`, 12, VIEW_H - barH + 10, {
          align: 'left', baseline: 'middle', scale: 0.95, color: '#fef08a', shadow: '#090d1a'
        });
        if (rec.checkpointReached) {
          window.Sprites.drawPixelText(ctx, '★ CHECKPOINT ★', 12, VIEW_H - barH + 24, {
            align: 'left', baseline: 'middle', scale: 0.78, color: '#86efac', shadow: '#090d1a'
          });
        } else {
          window.Sprites.drawPixelText(ctx, `${cfg.baselineName}  •  ${cfg.powerupName}`, 12, VIEW_H - barH + 24, {
            align: 'left', baseline: 'middle', scale: 0.74, color: '#7dd3fc', shadow: '#090d1a'
          });
        }
        const promptCol = Math.floor(globalTime * 2.5) % 2 === 0 ? '#4ade80' : '#ffffff';
        window.Sprites.drawPixelText(ctx, 'PRESS A / SPACE', viewW - 12, VIEW_H - barH / 2, {
          align: 'right', baseline: 'middle', scale: 0.85, color: promptCol, shadow: '#090d1a'
        });
        return;
      }
    }

    ctx.fillStyle = '#101628';
    ctx.fillRect(0, 0, viewW, VIEW_H);

    window.Sprites.drawPixelText(
      ctx,
      (level && level.subtitle) || (gameOptions.map === 'original' ? 'WORLD 1-1 — ORIGINAL MAP' : 'WORLD 1-1 — 3 FLOORS'),
      viewW / 2,
      48,
      { align: 'center', color: '#99e9ff', shadow: '#090d1a' }
    );

    window.Sprites.drawPixelText(ctx, `Get Ready, ${cfg.name}!`, viewW / 2, 74, {
      align: 'center',
      scale: 2,
      color: cfg.palette.cap,
      shadow: '#090d1a'
    });

    // Preview sprite
    const preview = {
      x: viewW / 2 - 7, y: 112, w: 13, h: 26,
      vx: 0, vy: 0, facing: 1, onGround: true,
      power: rec.power, invulnTimer: 0, starTimer: 0, dashTimer: 0, punchTimer: 0, doubleJumpSpin: 0
    };
    window.Sprites.drawPlayer(ctx, preview, cfg, globalTime);

    window.Sprites.drawPixelText(ctx, `LIVES: ♥ x ${rec.lives}   SCORE: ${rec.score}`, viewW / 2, 160, {
      align: 'center',
      color: '#ffffff',
      shadow: '#090d1a'
    });

    window.Sprites.drawPixelText(ctx, `SPECIAL: ${cfg.baselineName}  •  POWER-UP: ${cfg.powerupName}`, viewW / 2, 184, {
      align: 'center',
      color: '#8bf5b5',
      shadow: '#090d1a'
    });

    if (rec.checkpointReached) {
      window.Sprites.drawPixelText(ctx, '★ STARTING FROM CHECKPOINT ★', viewW / 2, 206, {
        align: 'center',
        color: '#ffe46b',
        shadow: '#090d1a'
      });
    }

    window.Sprites.drawPixelText(ctx, 'Press [A] or [SPACE] to start immediately', viewW / 2, 236, {
      align: 'center',
      color: '#94a3c8',
      shadow: '#090d1a'
    });
  }

  function renderSummaryScreen() {
    ctx.fillStyle = '#101628';
    ctx.fillRect(0, 0, viewW, VIEW_H);

    const anyLvl2 = playersData.some((r) => (r.currentLevel || 1) >= 2);
    window.Sprites.drawPixelText(
      ctx,
      anyLvl2 ? '★ ADVENTURE COMPLETE! ★' : '★ LEVEL 1 COMPLETE! ★',
      viewW / 2,
      38,
      {
        align: 'center',
        scale: 2,
        color: '#ffe46b',
        shadow: '#090d1a'
      }
    );

    const cardW = Math.min(340, viewW - 36);
    const cardX = Math.round((viewW - cardW) / 2);

    playersData.forEach((rec, i) => {
      const y = 104 + i * 52;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(cardX, y - 22, cardW, 38);
      window.Sprites.drawPixelText(ctx, rec.charCfg.name, cardX + 16, y - 7, {
        color: rec.charCfg.palette.cap,
        shadow: '#090d1a'
      });
      window.Sprites.drawPixelText(ctx, `SCORE: ${rec.score}  COINS: ${rec.coins}`, cardX + 86, y - 7, {
        color: '#ffffff',
        shadow: '#090d1a'
      });
      window.Sprites.drawPixelText(ctx, rec.cleared ? 'CLEARED!' : 'NICE TRY!', cardX + cardW - 14, y - 7, {
        align: 'right',
        color: rec.cleared ? '#8bf5b5' : '#ff7582',
        shadow: '#090d1a'
      });
    });

    window.Sprites.drawPixelText(ctx, 'Press [A] or [ENTER / SPACE] to return to Title Screen', viewW / 2, 224, {
      align: 'center',
      color: '#99e9ff',
      shadow: '#090d1a'
    });
  }

  // --- Main Fixed-Timestep Loop ---
  let lastTs = 0;
  let titleNavCooldown = 0;

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.04, (ts - lastTs) / 1000);
    lastTs = ts;
    globalTime += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);
    if (titleNavCooldown > 0) titleNavCooldown = Math.max(0, titleNavCooldown - dt);

    const activeCharSlot = playersData[activeSlot] ? playersData[activeSlot].slot : 0;
    const inp = window.InputManager.poll(activeCharSlot);
    if (window.MobileControls && window.MobileControls.sync) {
      window.MobileControls.sync({
        mode,
        charId: playersData[activeSlot] && playersData[activeSlot].charCfg ? playersData[activeSlot].charCfg.id : 'broA',
        hasGamepad: window.InputManager.hasGamepad ? window.InputManager.hasGamepad() : false
      });
    }

    if (mode === 'title') {
      updateTitleAnimations(dt);
      if (titleSubmenu === 'main') {
        if ((inp.upPressed || inp.leftPressed) || (inp.up && titleNavCooldown <= 0)) {
          menuOption = (menuOption + 3) % 4;
          titleNavCooldown = 0.18;
          window.SoundFX.coin();
        } else if ((inp.downPressed || inp.rightPressed) || (inp.down && titleNavCooldown <= 0)) {
          menuOption = (menuOption + 1) % 4;
          titleNavCooldown = 0.18;
          window.SoundFX.coin();
        }
        if (inp.confirmPressed || inp.jumpPressed) {
          window.SoundFX.coin();
          activateMainOption(menuOption);
        }
      } else {
        const optCount = optBtns.length || 7;
        const backIdx = optCount - 1;
        if (inp.upPressed || (inp.up && titleNavCooldown <= 0)) {
          optCursor = (optCursor + optCount - 1) % optCount;
          titleNavCooldown = 0.18;
          window.SoundFX.coin();
        } else if (inp.downPressed || (inp.down && titleNavCooldown <= 0)) {
          optCursor = (optCursor + 1) % optCount;
          titleNavCooldown = 0.18;
          window.SoundFX.coin();
        }
        if (inp.leftPressed || inp.rightPressed || inp.confirmPressed || inp.jumpPressed) {
          if (optCursor < backIdx || inp.confirmPressed || inp.jumpPressed) {
            window.SoundFX.coin();
            activateOptionItem(optCursor);
          }
        } else if (inp.backPressed) {
          window.SoundFX.coin();
          titleSubmenu = 'main';
        }
      }
    } else if (mode === 'world_map' && window.WorldMap) {
      window.WorldMap.update(dt, inp, window.SoundFX);
    } else if (mode === 'ready') {
      stateTimer -= dt;
      if (stateTimer <= 0 || inp.confirmPressed || inp.jumpPressed) {
        mode = 'playing';
        window.SoundFX.startMusic(getCurrentBiomeMusic());
      }
    } else if (mode === 'playing') {
      updatePlaying(dt, inp);
    } else if (mode === 'paused') {
      if (inp.pausePressed || inp.backPressed) {
        window.SoundFX.coin();
        resumeFromPause();
      } else {
        if ((inp.upPressed || inp.downPressed) || ((inp.up || inp.down) && titleNavCooldown <= 0)) {
          pauseCursor = (pauseCursor + 1) % 2;
          titleNavCooldown = 0.18;
          window.SoundFX.coin();
        }
        if (inp.confirmPressed || inp.jumpPressed) {
          window.SoundFX.coin();
          activatePauseOption(pauseCursor);
        }
      }
    } else if (mode === 'flagpole') {
      stateTimer += dt;
      const groundY = level.groundRow * TILE;
      if (player.y + player.h < groundY) {
        player.y = Math.min(groundY - player.h, player.y + 130 * dt);
      }
      flagDropY = Math.min(108, flagDropY + 120 * dt);
      updateParticlesAndPopups(dt);
      if (stateTimer > 2.2) {
        const rec = currentRecord();
        if (gameOptions.graphics === 'hd' && window.CutscenePlayer && rec) {
          const broKey = rec.charCfg.id === 'broB' ? 'marci' : 'miksa';
          mode = 'cutscene';
          window.CutscenePlayer.start([
            {
              imageSrc: `assets/hd/cutscene_victory_${broKey}.jpg`,
              layout: 'scoreboard',
              bannerTitle: 'VICTORY!',
              isDefeat: false,
              tvHeader: `${(level && level.name) || 'COURSE'} CLEAR!`,
              score: rec.score,
              coins: rec.coins,
              lives: rec.lives,
              footer: 'PRESS A / SPACE'
            }
          ], () => {
            mode = 'playing';
            switchToNextTurn();
          });
        } else {
          switchToNextTurn();
        }
      }
    } else if (mode === 'dying') {
      stateTimer -= dt;
      player.vy += 820 * dt;
      player.y += player.vy * dt;
      if (stateTimer <= 0) {
        const rec = currentRecord();
        if (rec && rec.lives <= 0 && gameOptions.graphics === 'hd' && window.CutscenePlayer) {
          const broKey = rec.charCfg.id === 'broB' ? 'marci' : 'miksa';
          mode = 'cutscene';
          window.CutscenePlayer.start([
            {
              imageSrc: `assets/hd/cutscene_defeat_${broKey}.jpg`,
              layout: 'scoreboard',
              bannerTitle: 'DEFEAT!',
              isDefeat: true,
              tvHeader: 'GAME OVER',
              score: rec.score,
              coins: rec.coins,
              lives: 0,
              footer: 'PRESS A / SPACE'
            }
          ], () => {
            mode = 'playing';
            switchToNextTurn();
          });
        } else {
          switchToNextTurn();
        }
      }
    } else if (mode === 'cutscene' && window.CutscenePlayer) {
      window.CutscenePlayer.update(dt, inp);
    } else if (mode === 'summary') {
      stateTimer += dt;
      if (stateTimer > 0.7 && (inp.confirmPressed || inp.jumpPressed)) {
        mode = 'title';
        window.SoundFX.startMusic('title');
      }
    }

    syncTitleScreenUI();
    syncPauseUI();
    render();
    requestAnimationFrame(tick);
  }

  if (window.WorldMap && window.WorldMap.preload) {
    window.WorldMap.preload();
  }
  getReadyImg('miksa');
  getReadyImg('marci');
  if (window.CutscenePlayer && window.CutscenePlayer.preload) {
    window.CutscenePlayer.preload([
      'assets/hd/story_1.jpg',
      'assets/hd/story_2.jpg',
      'assets/hd/story_3.jpg',
      'assets/hd/story_4.jpg',
      'assets/hd/ready_miksa.jpg',
      'assets/hd/ready_marci.jpg',
      'assets/hd/cutscene_victory_miksa.jpg',
      'assets/hd/cutscene_victory_marci.jpg',
      'assets/hd/cutscene_defeat_miksa.jpg',
      'assets/hd/cutscene_defeat_marci.jpg',
      'assets/hd/cutscene_ending.jpg'
    ]);
  }
  syncTitleScreenUI();
  syncPauseUI();
  requestAnimationFrame(tick);
})();
