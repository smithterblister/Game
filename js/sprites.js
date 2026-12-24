/**
 * Upgraded 16-bit SNES / GBA pixel-art renderer + live graphics-theme switchboard.
 * Every sprite and tile uses crisp integer pixels, dark-tinted outlines,
 * and 3-to-4-tone hue-shifted shading while keeping all hitboxes untouched.
 */
window.Sprites16Bit = (function () {
  const tileCache = new Map();
  const textCache = new Map();
  const propCache = new Map();
  const skyPatternCache = new Map();

  // Crisp 5x7 pixel bitmap font (each row is 5 chars: '1' = lit, '.' = empty)
  const PIXEL_FONT = {
    ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
    A: ['.111.', '1...1', '1...1', '11111', '1...1', '1...1', '1...1'],
    B: ['1111.', '1...1', '1...1', '1111.', '1...1', '1...1', '1111.'],
    C: ['.1111', '1....', '1....', '1....', '1....', '1....', '.1111'],
    D: ['1111.', '1...1', '1...1', '1...1', '1...1', '1...1', '1111.'],
    E: ['11111', '1....', '1....', '1111.', '1....', '1....', '11111'],
    F: ['11111', '1....', '1....', '1111.', '1....', '1....', '1....'],
    G: ['.1111', '1....', '1....', '1..11', '1...1', '1...1', '.1111'],
    H: ['1...1', '1...1', '1...1', '11111', '1...1', '1...1', '1...1'],
    I: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '11111'],
    J: ['..111', '...1.', '...1.', '...1.', '1..1.', '1..1.', '.11..'],
    K: ['1...1', '1..1.', '1.1..', '11...', '1.1..', '1..1.', '1...1'],
    L: ['1....', '1....', '1....', '1....', '1....', '1....', '11111'],
    M: ['1...1', '11.11', '1.1.1', '1...1', '1...1', '1...1', '1...1'],
    N: ['1...1', '11..1', '1.1.1', '1..11', '1...1', '1...1', '1...1'],
    O: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
    P: ['1111.', '1...1', '1...1', '1111.', '1....', '1....', '1....'],
    Q: ['.111.', '1...1', '1...1', '1...1', '1.1.1', '1..1.', '.11.1'],
    R: ['1111.', '1...1', '1...1', '1111.', '1.1..', '1..1.', '1...1'],
    S: ['.1111', '1....', '1....', '.111.', '....1', '....1', '1111.'],
    T: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..'],
    U: ['1...1', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
    V: ['1...1', '1...1', '1...1', '1...1', '1...1', '.1.1.', '..1..'],
    W: ['1...1', '1...1', '1...1', '1.1.1', '1.1.1', '11.11', '1...1'],
    X: ['1...1', '1...1', '.1.1.', '..1..', '.1.1.', '1...1', '1...1'],
    Y: ['1...1', '1...1', '.1.1.', '..1..', '..1..', '..1..', '..1..'],
    Z: ['11111', '....1', '...1.', '..1..', '.1...', '1....', '11111'],
    a: ['.....', '.....', '.111.', '....1', '.1111', '1...1', '.1111'],
    b: ['1....', '1....', '1111.', '1...1', '1...1', '1...1', '1111.'],
    c: ['.....', '.....', '.1111', '1....', '1....', '1....', '.1111'],
    d: ['....1', '....1', '.1111', '1...1', '1...1', '1...1', '.1111'],
    e: ['.....', '.....', '.111.', '1...1', '11111', '1....', '.1111'],
    f: ['..111', '.1...', '1111.', '.1...', '.1...', '.1...', '.1...'],
    g: ['.....', '.1111', '1...1', '1...1', '.1111', '....1', '.111.'],
    h: ['1....', '1....', '1111.', '1...1', '1...1', '1...1', '1...1'],
    i: ['..1..', '.....', '.11..', '..1..', '..1..', '..1..', '.111.'],
    j: ['...1.', '.....', '..11.', '...1.', '...1.', '1..1.', '.11..'],
    k: ['1....', '1....', '1..1.', '1.1..', '11...', '1.1..', '1..1.'],
    l: ['.11..', '..1..', '..1..', '..1..', '..1..', '..1..', '.111.'],
    m: ['.....', '.....', '11.1.', '1.1.1', '1.1.1', '1...1', '1...1'],
    n: ['.....', '.....', '1111.', '1...1', '1...1', '1...1', '1...1'],
    o: ['.....', '.....', '.111.', '1...1', '1...1', '1...1', '.111.'],
    p: ['.....', '1111.', '1...1', '1...1', '1111.', '1....', '1....'],
    q: ['.....', '.1111', '1...1', '1...1', '.1111', '....1', '....1'],
    r: ['.....', '.....', '1.11.', '11..1', '1....', '1....', '1....'],
    s: ['.....', '.....', '.1111', '1....', '.111.', '....1', '1111.'],
    t: ['.1...', '.1...', '1111.', '.1...', '.1...', '.1..1', '..11.'],
    u: ['.....', '.....', '1...1', '1...1', '1...1', '1..11', '.11.1'],
    v: ['.....', '.....', '1...1', '1...1', '1...1', '.1.1.', '..1..'],
    w: ['.....', '.....', '1...1', '1...1', '1.1.1', '11.11', '1...1'],
    x: ['.....', '.....', '1...1', '.1.1.', '..1..', '.1.1.', '1...1'],
    y: ['.....', '1...1', '1...1', '.1111', '....1', '...1.', '.11..'],
    z: ['.....', '.....', '11111', '...1.', '..1..', '.1...', '11111'],
    '0': ['.111.', '1..11', '1.1.1', '1.1.1', '11..1', '1...1', '.111.'],
    '1': ['..1..', '.11..', '..1..', '..1..', '..1..', '..1..', '.111.'],
    '2': ['.111.', '1...1', '....1', '..11.', '.1...', '1....', '11111'],
    '3': ['1111.', '....1', '....1', '.111.', '....1', '....1', '1111.'],
    '4': ['1...1', '1...1', '1...1', '11111', '....1', '....1', '....1'],
    '5': ['11111', '1....', '1111.', '....1', '....1', '1...1', '.111.'],
    '6': ['.111.', '1....', '1....', '1111.', '1...1', '1...1', '.111.'],
    '7': ['11111', '....1', '...1.', '..1..', '.1...', '.1...', '.1...'],
    '8': ['.111.', '1...1', '1...1', '.111.', '1...1', '1...1', '.111.'],
    '9': ['.111.', '1...1', '1...1', '.1111', '....1', '....1', '.111.'],
    '+': ['.....', '..1..', '..1..', '11111', '..1..', '..1..', '.....'],
    '-': ['.....', '.....', '.....', '.111.', '.....', '.....', '.....'],
    '—': ['.....', '.....', '.....', '11111', '.....', '.....', '.....'],
    '×': ['.....', '1...1', '.1.1.', '..1..', '.1.1.', '1...1', '.....'],
    '÷': ['.....', '..1..', '.....', '11111', '.....', '..1..', '.....'],
    '=': ['.....', '.....', '11111', '.....', '11111', '.....', '.....'],
    '?': ['.111.', '1...1', '....1', '..11.', '..1..', '.....', '..1..'],
    '!': ['..1..', '..1..', '..1..', '..1..', '..1..', '.....', '..1..'],
    ':': ['.....', '.....', '..1..', '.....', '.....', '..1..', '.....'],
    '.': ['.....', '.....', '.....', '.....', '.....', '.11..', '.11..'],
    ',': ['.....', '.....', '.....', '.....', '.....', '..1..', '.1...'],
    '/': ['....1', '...1.', '...1.', '..1..', '.1...', '.1...', '1....'],
    '(': ['..11.', '.1...', '.1...', '.1...', '.1...', '.1...', '..11.'],
    ')': ['.11..', '...1.', '...1.', '...1.', '...1.', '...1.', '.11..'],
    '[': ['.111.', '.1...', '.1...', '.1...', '.1...', '.1...', '.111.'],
    ']': ['.111.', '...1.', '...1.', '...1.', '...1.', '...1.', '.111.'],
    "'": ['..1..', '..1..', '.1...', '.....', '.....', '.....', '.....'],
    '&': ['.11..', '1..1.', '1..1.', '.11..', '1..11', '1...1', '.11.1'],
    '•': ['.....', '.....', '..1..', '.111.', '..1..', '.....', '.....'],
    '♥': ['.....', '.1.1.', '11111', '11111', '.111.', '..1..', '.....'],
    '★': ['..1..', '..1..', '11111', '.111.', '.111.', '1...1', '.....'],
    '▲': ['.....', '..1..', '.111.', '11111', '.....', '.....', '.....'],
    '▼': ['.....', '.....', '11111', '.111.', '..1..', '.....', '.....'],
    '▶': ['.1...', '.11..', '.111.', '.11..', '.1...', '.....', '.....'],
    '◀': ['...1.', '..11.', '.111.', '..11.', '...1.', '.....', '.....'],
    '_': ['.....', '.....', '.....', '.....', '.....', '.....', '11111'],
    'Ä': ['.1.1.', '.....', '.111.', '1...1', '11111', '1...1', '1...1'],
    'Ö': ['.1.1.', '.....', '.111.', '1...1', '1...1', '1...1', '.111.'],
    'Ü': ['.1.1.', '.....', '1...1', '1...1', '1...1', '1...1', '.111.'],
    'ä': ['.1.1.', '.....', '.111.', '....1', '.1111', '1...1', '.1111'],
    'ö': ['.1.1.', '.....', '.111.', '1...1', '1...1', '1...1', '.111.'],
    'ü': ['.1.1.', '.....', '1...1', '1...1', '1...1', '1..11', '.11.1'],
    'ß': ['.111.', '1...1', '1111.', '1...1', '1...1', '1111.', '1....']
  };

  function measurePixelText(text, scale = 1) {
    const str = String(text == null ? '' : text);
    if (!str.length) return 0;
    return str.length * 6 * scale - scale;
  }

  function drawPixelText(ctx, text, x, y, opts) {
    const str = String(text == null ? '' : text);
    if (!str.length) return;
    const o = opts || {};
    const scale = o.scale || 1;
    const align = o.align || 'left';
    const baseline = o.baseline || 'top';
    const color = o.color || '#ffffff';
    const shadow = o.shadow || null;

    const totalW = measurePixelText(str, scale);
    const totalH = 7 * scale;

    let sx = x;
    if (align === 'center') sx = x - totalW / 2;
    else if (align === 'right') sx = x - totalW;
    sx = Math.round(sx);

    let sy = y;
    if (baseline === 'middle') sy = y - totalH / 2;
    else if (baseline === 'bottom') sy = y - totalH;
    sy = Math.round(sy);

    const renderPass = (targetCtx, ox, oy, col) => {
      targetCtx.fillStyle = col;
      for (let idx = 0; idx < str.length; idx++) {
        const ch = str[idx];
        const glyph = PIXEL_FONT[ch] || PIXEL_FONT[ch.toUpperCase()] || PIXEL_FONT[' '];
        const gx = ox + idx * 6 * scale;
        for (let r = 0; r < 7; r++) {
          const rowStr = glyph[r];
          let runStart = -1;
          for (let c = 0; c <= 5; c++) {
            const lit = c < 5 && rowStr[c] === '1';
            if (lit && runStart === -1) {
              runStart = c;
            } else if (!lit && runStart !== -1) {
              targetCtx.fillRect(
                gx + runStart * scale,
                oy + r * scale,
                (c - runStart) * scale,
                scale
              );
              runStart = -1;
            }
          }
        }
      }
    };

    if (typeof document !== 'undefined' && document.createElement) {
      const cacheKey = `${str}|${scale}|${color}|${shadow || ''}`;
      let off = textCache.get(cacheKey);
      if (!off) {
        if (textCache.size > 300) textCache.clear();
        const cw = Math.max(1, Math.ceil(totalW + (shadow ? scale : 0)));
        const ch = Math.max(1, Math.ceil(totalH + (shadow ? scale : 0)));
        off = document.createElement('canvas');
        off.width = cw;
        off.height = ch;
        const octx = off.getContext('2d');
        octx.imageSmoothingEnabled = false;
        if (shadow) renderPass(octx, scale, scale, shadow);
        renderPass(octx, 0, 0, color);
        textCache.set(cacheKey, off);
      }
      ctx.drawImage(off, sx, sy);
      return;
    }

    if (shadow) renderPass(ctx, sx + scale, sy + scale, shadow);
    renderPass(ctx, sx, sy, color);
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function getCachedSprite(key, w, h, drawFn) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    let off = propCache.get(key);
    if (!off) {
      off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.imageSmoothingEnabled = false;
      drawFn(octx);
      propCache.set(key, off);
    }
    return off;
  }

  function fillCachedSkyStrip(ctx, key, viewW, viewH, drawStripFn) {
    if (typeof document === 'undefined' || !document.createElement || !ctx.createPattern) {
      return false;
    }
    const cacheKey = `${key}_${viewH}`;
    let entry = skyPatternCache.get(cacheKey);
    if (!entry) {
      const strip = document.createElement('canvas');
      strip.width = 4;
      strip.height = viewH;
      const sctx = strip.getContext('2d');
      sctx.imageSmoothingEnabled = false;
      drawStripFn(sctx, viewH);
      const pattern = ctx.createPattern(strip, 'repeat-x');
      entry = { strip, pattern };
      skyPatternCache.set(cacheKey, entry);
    }
    ctx.fillStyle = entry.pattern;
    ctx.fillRect(0, 0, viewW, viewH);
    return true;
  }

  /**
   * Cache 16x16 pixel-art tiles onto offscreen canvases when running in a browser
   * so lush multi-pass tile art renders at full 60 FPS; falls back cleanly in Node tests.
   */
  function drawCached16(ctx, key, x, y, drawFn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (typeof document === 'undefined' || !document.createElement) {
      drawFn(ctx, rx, ry);
      return;
    }
    let off = tileCache.get(key);
    if (!off) {
      off = document.createElement('canvas');
      off.width = 16;
      off.height = 16;
      const octx = off.getContext('2d');
      octx.imageSmoothingEnabled = false;
      drawFn(octx, 0, 0);
      tileCache.set(key, off);
    }
    ctx.drawImage(off, rx, ry);
  }

  // --- Parallax 16-Bit Backgrounds ---

  function drawSkyCanopyLayer(ctx, camX, viewW, viewH, time) {
    const drewStrip = fillCachedSkyStrip(ctx, 'sky_canopy', viewW, viewH, (sctx, h) => {
      const grad = sctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1e6be6');
      grad.addColorStop(0.54, '#7acbff');
      grad.addColorStop(1, '#dff7ff');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 4, h);
      px(sctx, 0, h - 64, 2, 2, 'rgba(255, 255, 255, 0.16)');
      px(sctx, 2, h - 62, 2, 2, 'rgba(255, 255, 255, 0.12)');
    });
    if (!drewStrip) {
      const grad = ctx.createLinearGradient(0, 0, 0, viewH);
      grad.addColorStop(0, '#1e6be6');
      grad.addColorStop(0.54, '#7acbff');
      grad.addColorStop(1, '#dff7ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);

      for (let x = 0; x < viewW; x += 4) {
        px(ctx, x, viewH - 64, 2, 2, 'rgba(255, 255, 255, 0.16)');
        px(ctx, x + 2, viewH - 62, 2, 2, 'rgba(255, 255, 255, 0.12)');
      }
    }

    // Gentle high-altitude sun sparkles
    const spOffset = -(camX * 0.08) % 140;
    for (let x = spOffset - 40; x < viewW + 100; x += 140) {
      if (Math.floor(time * 3 + x) % 3 === 0) {
        px(ctx, x + 30, 22, 2, 2, '#fff9c4');
        px(ctx, x + 102, 48, 2, 2, '#ffffff');
      }
    }

    const farClouds = -(camX * 0.12 + time * 8) % 190;
    for (let x = farClouds - 100; x < viewW + 140; x += 190) {
      drawCloud(ctx, x + 18, 24 + Math.sin(time * 0.7 + x) * 1.5, 1.15);
      drawCloud(ctx, x + 112, 66 + Math.cos(time * 0.6 + x) * 1.5, 0.85);
    }

    const nearClouds = -(camX * 0.24 + time * 14) % 240;
    for (let x = nearClouds - 120; x < viewW + 180; x += 240) {
      drawCloud(ctx, x + 40, 124 + Math.sin(time * 0.9 + x) * 2, 1.3);
    }

    // Distant sunlit treetop canopies along Floor 1's lower horizon
    const treeOffset = -(camX * 0.34) % 160;
    for (let x = treeOffset - 100; x < viewW + 160; x += 160) {
      drawTallHill(ctx, x, viewH - 16, 112, 64, '#248f3e', '#4fd468', '#175e29', '#124a20');
      drawTallHill(ctx, x + 76, viewH - 16, 88, 48, '#32a84c', '#6be67e', '#1f7533', '#155223');
    }
  }

  function drawMeadowLayer(ctx, camX, viewW, viewH, time) {
    const drewStrip = fillCachedSkyStrip(ctx, 'sky_meadow', viewW, viewH, (sctx, h) => {
      const grad = sctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#2a77ee');
      grad.addColorStop(0.55, '#72c5ff');
      grad.addColorStop(1, '#cef2ff');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 4, h);
      const dy = Math.round(h * 0.56);
      px(sctx, 0, dy, 2, 2, 'rgba(255, 255, 255, 0.14)');
      px(sctx, 2, dy + 2, 2, 2, 'rgba(255, 255, 255, 0.10)');
    });
    if (!drewStrip) {
      const grad = ctx.createLinearGradient(0, 0, 0, viewH);
      grad.addColorStop(0, '#2a77ee');
      grad.addColorStop(0.55, '#72c5ff');
      grad.addColorStop(1, '#cef2ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);

      for (let x = 0; x < viewW; x += 4) {
        px(ctx, x, Math.round(viewH * 0.56), 2, 2, 'rgba(255, 255, 255, 0.14)');
        px(ctx, x + 2, Math.round(viewH * 0.56) + 2, 2, 2, 'rgba(255, 255, 255, 0.10)');
      }
    }

    // Volumetric fluffy clouds (0.12 parallax)
    const cloudOffset = -(camX * 0.12) % 170;
    for (let x = cloudOffset - 90; x < viewW + 110; x += 170) {
      drawCloud(ctx, x + 16, 28 + Math.sin(time * 0.8 + x) * 1.5, 1.05);
      drawCloud(ctx, x + 102, 58 + Math.cos(time * 0.7 + x) * 1.5, 0.8);
    }

    // Far pastel teal peaks (0.20 parallax)
    const mtnOffset = -(camX * 0.20) % 230;
    for (let x = mtnOffset - 120; x < viewW + 230; x += 230) {
      drawTallHill(ctx, x, viewH - 30, 118, 98, '#55b29a', '#7ce0c6', '#3a8c78', '#2a6b5b');
      drawTallHill(ctx, x + 98, viewH - 30, 96, 74, '#60c2a8', '#8ae8cf', '#429c85', '#317a67');
    }

    // Mid Super Mario World outlined hills (0.30 parallax)
    const hillOffset = -(camX * 0.30) % 190;
    for (let x = hillOffset - 100; x < viewW + 190; x += 190) {
      drawTallHill(ctx, x, viewH - 28, 98, 60, '#3cb350', '#6ce378', '#257d34', '#185422');
      drawTallHill(ctx, x + 84, viewH - 28, 74, 42, '#4cc95e', '#82f58d', '#2e913e', '#1c5e27');
    }

    // Tall shaded background trees reaching up toward Floor 1's canopy (0.44 parallax)
    const treeOffset = -(camX * 0.44) % 260;
    for (let x = treeOffset - 110; x < viewW + 260; x += 260) {
      drawBackgroundTree(ctx, x + 22, viewH - 28, 0, time);
      drawBackgroundTree(ctx, x + 132, viewH - 28, 1, time);
      drawBackgroundTree(ctx, x + 210, viewH - 28, 2, time);
    }

    // Foreground flowering pixel bushes & grass tufts (0.58 parallax)
    const bushOffset = -(camX * 0.58) % 145;
    for (let x = bushOffset - 60; x < viewW + 150; x += 145) {
      drawBush(ctx, x + 16, viewH - 30);
      px(ctx, x + 90, viewH - 33, 2, 3, '#2b9c3e');
      px(ctx, x + 93, viewH - 34, 2, 4, '#59d96b');
      px(ctx, x + 96, viewH - 32, 2, 2, '#2b9c3e');
    }
  }

  function drawBackgroundTree(ctx, x, baseY, variant, time) {
    const h = variant === 0 ? 205 : variant === 1 ? 168 : 188;
    const trunkW = variant === 1 ? 12 : 14;
    const crownW = variant === 1 ? 66 : 78;
    const sway = Math.round(Math.sin(time * 1.4 + variant * 2.1) * 1);

    const drawTrunk = (c, tx, tBaseY) => {
      const tTopY = tBaseY - h;
      px(c, tx - 4, tBaseY - 8, trunkW + 8, 8, '#3b1e0e');
      px(c, tx - 2, tBaseY - 6, trunkW + 4, 6, '#6e3b1e');
      px(c, tx, tTopY + 34, trunkW, h - 34, '#3b1e0e');
      px(c, tx + 1, tTopY + 34, trunkW - 2, h - 34, '#6e3b1e');
      px(c, tx + 2, tTopY + 36, 4, h - 38, '#94542d');
      px(c, tx + trunkW - 4, tTopY + 36, 2, h - 38, '#4f2812');
      px(c, tx + 4, tBaseY - 56, 3, 6, '#4f2812');
      px(c, tx + 6, tBaseY - 104, 3, 5, '#4f2812');
      px(c, tx - 12, tTopY + 46, 14, 6, '#4f2812');
      px(c, tx - 10, tTopY + 47, 12, 3, '#7d4423');
      px(c, tx + trunkW - 2, tTopY + 42, 14, 6, '#4f2812');
      px(c, tx + trunkW - 2, tTopY + 43, 11, 3, '#7d4423');
    };

    const drawCrown = (c, cx, tTopY) => {
      const halfW = Math.round(crownW / 2);
      px(c, cx - halfW, tTopY + 14, crownW, 34, '#134a1e');
      px(c, cx - halfW + 8, tTopY + 4, crownW - 16, 46, '#134a1e');
      px(c, cx - halfW + 18, tTopY - 2, crownW - 36, 20, '#134a1e');
      px(c, cx - halfW + 2, tTopY + 16, crownW - 4, 30, '#1c6b2c');
      px(c, cx - halfW + 10, tTopY + 6, crownW - 20, 40, '#1c6b2c');
      px(c, cx - halfW + 4, tTopY + 14, crownW - 10, 22, '#2ba342');
      px(c, cx - halfW + 12, tTopY + 5, crownW - 26, 26, '#2ba342');
      px(c, cx - halfW + 20, tTopY, crownW - 40, 14, '#2ba342');
      px(c, cx - halfW + 14, tTopY + 6, 24, 10, '#5ce06b');
      px(c, cx - halfW + 22, tTopY + 1, 16, 7, '#7cf288');
      px(c, cx - halfW + 6, tTopY + 17, 16, 9, '#5ce06b');
      px(c, cx + 6, tTopY + 15, 18, 9, '#48c958');
      if (variant !== 1) {
        px(c, cx - 14, tTopY + 24, 3, 3, '#ff6b7a');
        px(c, cx + 15, tTopY + 19, 3, 3, '#ffe066');
      }
    };

    const trunkOff = getCachedSprite(`tree_trunk_${variant}`, 44, h, (c) => drawTrunk(c, 14, h));
    const crownOff = getCachedSprite(`tree_crown_${variant}`, 84, 56, (c) => drawCrown(c, 42, 4));
    if (trunkOff && crownOff) {
      ctx.drawImage(trunkOff, Math.round(x - 14), Math.round(baseY - h));
      ctx.drawImage(crownOff, Math.round(x + Math.round(trunkW / 2) + sway - 42), Math.round(baseY - h - 4));
      return;
    }

    drawTrunk(ctx, x, baseY);
    drawCrown(ctx, x + Math.round(trunkW / 2) + sway, baseY - h);
  }

  function drawAntBurrowLayer(ctx, camX, viewW, viewH, time) {
    const drewStrip = fillCachedSkyStrip(ctx, 'sky_burrow', viewW, viewH, (sctx, h) => {
      const grad = sctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1c0f09');
      grad.addColorStop(0.55, '#331c11');
      grad.addColorStop(1, '#4f2713');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 4, h);

      const glow = sctx.createLinearGradient(0, h - 80, 0, h);
      glow.addColorStop(0, 'rgba(255, 94, 26, 0)');
      glow.addColorStop(1, 'rgba(255, 94, 26, 0.28)');
      sctx.fillStyle = glow;
      sctx.fillRect(0, h - 80, 4, 80);
    });
    if (!drewStrip) {
      const grad = ctx.createLinearGradient(0, 0, 0, viewH);
      grad.addColorStop(0, '#1c0f09');
      grad.addColorStop(0.55, '#331c11');
      grad.addColorStop(1, '#4f2713');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);

      const glow = ctx.createLinearGradient(0, viewH - 80, 0, viewH);
      glow.addColorStop(0, 'rgba(255, 94, 26, 0)');
      glow.addColorStop(1, 'rgba(255, 94, 26, 0.28)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, viewH - 80, viewW, 80);
    }

    const archOff = getCachedSprite(`burrow_arch_${viewH}`, 160, viewH, (c) => {
      px(c, 14, 16, 48, viewH - 38, '#21120b');
      px(c, 18, 20, 40, viewH - 44, '#2d180e');
      px(c, 20, 22, 6, viewH - 48, '#3f2316');
      px(c, 75, 0, 6, 26, '#381e10');
      px(c, 76, 0, 4, 24, '#633820');
      px(c, 79, 22, 3, 14, '#4c2a17');
      px(c, 72, 14, 4, 8, '#4c2a17');
      px(c, 121, 0, 7, 34, '#381e10');
      px(c, 122, 0, 5, 32, '#633820');
      px(c, 126, 28, 3, 16, '#4c2a17');
      px(c, 97, 71, 5, 5, '#472512');
      px(c, 36, 118, 3, 2, '#734429');
    });

    const archOffset = -(camX * 0.28) % 160;
    for (let x = archOffset - 80; x < viewW + 160; x += 160) {
      if (archOff) {
        ctx.drawImage(archOff, Math.round(x), 0);
      } else {
        px(ctx, x + 14, 16, 48, viewH - 38, '#21120b');
        px(ctx, x + 18, 20, 40, viewH - 44, '#2d180e');
        px(ctx, x + 20, 22, 6, viewH - 48, '#3f2316');
        px(ctx, x + 75, 0, 6, 26, '#381e10');
        px(ctx, x + 76, 0, 4, 24, '#633820');
        px(ctx, x + 79, 22, 3, 14, '#4c2a17');
        px(ctx, x + 72, 14, 4, 8, '#4c2a17');
        px(ctx, x + 121, 0, 7, 34, '#381e10');
        px(ctx, x + 122, 0, 5, 32, '#633820');
        px(ctx, x + 126, 28, 3, 16, '#4c2a17');
        px(ctx, x + 97, 71, 5, 5, '#472512');
        px(ctx, x + 36, 118, 3, 2, '#734429');
      }

      const twinkle = Math.floor(time * 3 + x) % 2 === 0;
      px(ctx, x + 98, 72, 3, 3, twinkle ? '#ffaa2b' : '#b86218');
      px(ctx, x + 140, 144, 3, 3, twinkle ? '#ffe066' : '#9c5216');
    }
  }

  function drawCloudFloorLayer(ctx, camX, viewW, viewH, time) {
    const drewStrip = fillCachedSkyStrip(ctx, 'sky_cloud_floor', viewW, viewH, (sctx, h) => {
      const grad = sctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#3693e8');
      grad.addColorStop(0.55, '#8bd1ff');
      grad.addColorStop(1, '#eef8ff');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 4, h);
    });
    if (!drewStrip) {
      const grad = ctx.createLinearGradient(0, 0, 0, viewH);
      grad.addColorStop(0, '#3693e8');
      grad.addColorStop(0.55, '#8bd1ff');
      grad.addColorStop(1, '#eef8ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    const farClouds = -(camX * 0.10 + time * 5) % 190;
    for (let x = farClouds - 100; x < viewW + 140; x += 190) {
      drawCloud(ctx, x + 20, 26 + Math.sin(time * 0.6 + x) * 1.5, 1.15);
      drawCloud(ctx, x + 114, 62 + Math.cos(time * 0.5 + x) * 1.5, 0.9);
    }

    // Sea of billowing horizon clouds along bottom edge
    const bankOff = -(camX * 0.22) % 120;
    for (let x = bankOff - 80; x < viewW + 140; x += 120) {
      drawTallHill(ctx, x, viewH + 6, 86, 54, '#e6f3ff', '#ffffff', '#b8d7f0', '#7ca9d1');
      drawTallHill(ctx, x + 58, viewH + 6, 72, 42, '#f0f8ff', '#ffffff', '#c5dff5', '#87b2d6');
    }
  }

  function drawSeaLayer(ctx, camX, viewW, viewH, time) {
    const horizon = Math.round(viewH * 0.56);
    const drewStrip = fillCachedSkyStrip(ctx, 'sky_sea', viewW, viewH, (sctx, h) => {
      const hz = Math.round(h * 0.56);
      const skyG = sctx.createLinearGradient(0, 0, 0, hz);
      skyG.addColorStop(0, '#2c8ae0');
      skyG.addColorStop(0.65, '#87d4ff');
      skyG.addColorStop(1, '#dff5ff');
      sctx.fillStyle = skyG;
      sctx.fillRect(0, 0, 4, hz);

      const seaG = sctx.createLinearGradient(0, hz, 0, h);
      seaG.addColorStop(0, '#2da8d8');
      seaG.addColorStop(0.45, '#1979b3');
      seaG.addColorStop(1, '#0d4e7d');
      sctx.fillStyle = seaG;
      sctx.fillRect(0, hz, 4, h - hz);
    });
    if (!drewStrip) {
      const skyG = ctx.createLinearGradient(0, 0, 0, horizon);
      skyG.addColorStop(0, '#2c8ae0');
      skyG.addColorStop(0.65, '#87d4ff');
      skyG.addColorStop(1, '#dff5ff');
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, viewW, horizon);

      const seaG = ctx.createLinearGradient(0, horizon, 0, viewH);
      seaG.addColorStop(0, '#2da8d8');
      seaG.addColorStop(0.45, '#1979b3');
      seaG.addColorStop(1, '#0d4e7d');
      ctx.fillStyle = seaG;
      ctx.fillRect(0, horizon, viewW, viewH - horizon);
    }

    const cloudOff = -(camX * 0.12 + time * 4) % 210;
    for (let x = cloudOff - 100; x < viewW + 140; x += 210) {
      drawCloud(ctx, x + 24, 30, 1.05);
      drawCloud(ctx, x + 128, 60, 0.8);
    }

    // Horizon sheen + gentle rolling sea glint lines
    px(ctx, 0, horizon - 1, viewW, 2, 'rgba(255, 255, 255, 0.55)');
    const waveOff = -(camX * 0.25 + time * 10) % 90;
    for (let row = 0; row < 4; row++) {
      const wy = horizon + 12 + row * 18;
      for (let x = waveOff - 60 + row * 22; x < viewW + 90; x += 90) {
        px(ctx, x, wy, 26 + row * 4, 2, row === 0 ? 'rgba(220,248,255,0.6)' : 'rgba(130,224,255,0.35)');
      }
    }
  }

  function drawCastleDeckLayer(ctx, camX, viewW, viewH, time) {
    const g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, '#3898e8');
    g.addColorStop(0.7, '#9dd4f8');
    g.addColorStop(1, '#dcefff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
    const cloudOffset = ((camX * 0.16) % 240 + 240) % 240;
    for (let x = -cloudOffset; x < viewW + 60; x += 240) {
      drawCloud(ctx, x + 20, 44, 1.3);
      drawCloud(ctx, x + 140, 82, 0.9);
    }
    // Parallax battlement parapet along the bottom
    const wallY = viewH - 68;
    px(ctx, 0, wallY + 20, viewW, 48, '#9a4320');
    const step = 32;
    const off = ((camX * 1.0) % step + step) % step;
    for (let x = -off; x < viewW + step; x += step) {
      px(ctx, x, wallY, 18, 22, '#b44d22');
      px(ctx, x, wallY, 18, 5, '#64748b');
      px(ctx, x + 18, wallY + 14, 14, 5, '#64748b');
    }
    px(ctx, 0, viewH - 22, viewW, 22, '#475569');
  }

  function drawCastleInsideLayer(ctx, camX, viewW, viewH) {
    px(ctx, 0, 0, viewW, viewH, '#7c3219');
    const ox = ((camX * 1.0) % 32 + 32) % 32;
    for (let row = 0; row < Math.ceil(viewH / 16); row++) {
      const y = row * 16;
      const shift = (row % 2) * 16;
      for (let x = -ox - shift; x < viewW + 32; x += 32) {
        px(ctx, x + 1, y + 1, 30, 14, '#a64b25');
        px(ctx, x + 1, y + 1, 30, 2, '#c86438');
        px(ctx, x + 1, y + 13, 30, 2, '#5c2412');
      }
    }
    px(ctx, 0, 0, viewW, 18, '#475569');
    px(ctx, 0, viewH - 18, viewW, 18, '#475569');
  }

  function drawCastleDungeonLayer(ctx, camX, viewW, viewH) {
    px(ctx, 0, 0, viewW, viewH, '#161b26');
    const ox = ((camX * 1.0) % 32 + 32) % 32;
    for (let row = 0; row < Math.ceil(viewH / 16); row++) {
      const y = row * 16;
      const shift = (row % 2) * 16;
      for (let x = -ox - shift; x < viewW + 32; x += 32) {
        px(ctx, x + 1, y + 1, 30, 14, '#242c3c');
        px(ctx, x + 1, y + 1, 30, 2, '#334155');
        px(ctx, x + 1, y + 13, 30, 2, '#0f131a');
      }
    }
  }

  function drawThemeBg(ctx, theme, camX, viewW, viewH, time) {
    if (theme === 'autumn_cloud') drawCloudFloorLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'autumn_canopy') drawSkyCanopyLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'autumn_forest') drawMeadowLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'castle_deck') drawCastleDeckLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'castle_inside') drawCastleInsideLayer(ctx, camX, viewW, viewH);
    else if (theme === 'castle_dungeon') drawCastleDungeonLayer(ctx, camX, viewW, viewH);
    else if (theme === 'cloud') drawCloudFloorLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'sea') drawSeaLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'canopy') drawSkyCanopyLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'burrow') drawAntBurrowLayer(ctx, camX, viewW, viewH, time);
    else drawMeadowLayer(ctx, camX, viewW, viewH, time);
  }

  /**
   * Draw parallax 16-bit SNES backgrounds (single-floor meadow or 3-floor vertical world)
   */
  function drawBackground(ctx, camX, viewW, viewH, time, camY = 0, floorCount = 1, floorThemes = null) {
    const themes = Array.isArray(floorThemes) && floorThemes.length >= 3
      ? floorThemes
      : ['canopy', 'meadow', 'burrow'];
    if (floorCount <= 1) {
      drawThemeBg(ctx, themes[0] === 'canopy' && !floorThemes ? 'meadow' : themes[0], camX, viewW, viewH, time);
      return;
    }

    // floorPos: 0 = Floor 2 (Top), 1 = Floor 1 (Mid), 2 = Floor 0 (Bottom)
    const floorPos = Math.max(0, Math.min(2, camY / viewH));
    if (floorPos <= 0.01) {
      drawThemeBg(ctx, themes[0], camX, viewW, viewH, time);
    } else if (floorPos < 0.99) {
      drawThemeBg(ctx, themes[0], camX, viewW, viewH, time);
      ctx.save();
      ctx.globalAlpha = floorPos;
      drawThemeBg(ctx, themes[1], camX, viewW, viewH, time);
      ctx.restore();
    } else if (floorPos <= 1.01) {
      drawThemeBg(ctx, themes[1], camX, viewW, viewH, time);
    } else if (floorPos < 1.99) {
      drawThemeBg(ctx, themes[1], camX, viewW, viewH, time);
      ctx.save();
      ctx.globalAlpha = floorPos - 1;
      drawThemeBg(ctx, themes[2], camX, viewW, viewH, time);
      ctx.restore();
    } else {
      drawThemeBg(ctx, themes[2], camX, viewW, viewH, time);
    }
  }

  function drawCloud(ctx, x, y, scale) {
    const s = scale;
    const base = getCachedSprite('cloud_base', 40, 18, (c) => {
      px(c, 6, 0, 26, 12, '#6cb0e8');
      px(c, 0, 4, 38, 13, '#6cb0e8');
      px(c, 7, 1, 24, 10, '#ffffff');
      px(c, 1, 5, 36, 10, '#ffffff');
      px(c, 9, 2, 18, 3, '#fffef2');
      px(c, 3, 12, 32, 3, '#cdeaff');
      px(c, 14, 6, 2, 3, '#3f76ba');
      px(c, 21, 6, 2, 3, '#3f76ba');
    });
    if (base) {
      const sw = Math.round(40 * s);
      const sh = Math.round(18 * s);
      const scaled = getCachedSprite(`cloud_s_${Math.round(s * 100)}`, sw, sh, (c) => {
        c.drawImage(base, 0, 0, sw, sh);
      });
      if (scaled) {
        ctx.drawImage(scaled, Math.round(x - s), Math.round(y - s));
        return;
      }
      ctx.drawImage(base, Math.round(x - s), Math.round(y - s), sw, sh);
      return;
    }
    px(ctx, x + 5 * s, y - 1 * s, 26 * s, 12 * s, '#6cb0e8');
    px(ctx, x - 1 * s, y + 3 * s, 38 * s, 13 * s, '#6cb0e8');
    px(ctx, x + 6 * s, y, 24 * s, 10 * s, '#ffffff');
    px(ctx, x, y + 4 * s, 36 * s, 10 * s, '#ffffff');
    px(ctx, x + 8 * s, y + 1 * s, 18 * s, 3 * s, '#fffef2');
    px(ctx, x + 2 * s, y + 11 * s, 32 * s, 3 * s, '#cdeaff');
    px(ctx, x + 13 * s, y + 5 * s, 2 * s, 3 * s, '#3f76ba');
    px(ctx, x + 20 * s, y + 5 * s, 2 * s, 3 * s, '#3f76ba');
  }

  function drawTallHill(ctx, x, baseY, w, h, body, light, dark, outlineCol) {
    const drawInto = (c, tx, tBaseY) => {
      const r = w / 2;
      if (outlineCol) {
        c.fillStyle = outlineCol;
        c.beginPath();
        c.arc(tx + r, tBaseY - h + r, r + 1.5, Math.PI, 0);
        c.lineTo(tx + w + 1.5, tBaseY);
        c.lineTo(tx - 1.5, tBaseY);
        c.closePath();
        c.fill();
      }
      c.fillStyle = body;
      c.beginPath();
      c.arc(tx + r, tBaseY - h + r, r, Math.PI, 0);
      c.lineTo(tx + w, tBaseY);
      c.lineTo(tx, tBaseY);
      c.closePath();
      c.fill();
      c.fillStyle = light;
      c.beginPath();
      c.arc(tx + r - 3, tBaseY - h + r + 2, r * 0.72, Math.PI, 0);
      c.fill();
      px(c, tx + r - 12, tBaseY - h * 0.45, 5, 9, dark);
      px(c, tx + r + 7, tBaseY - h * 0.35, 5, 9, dark);
    };

    const key = `hill_${w}_${h}_${body}_${light}_${dark}_${outlineCol || ''}`;
    const off = getCachedSprite(key, Math.ceil(w + 4), Math.ceil(h + 4), (c) => drawInto(c, 2, h + 2));
    if (off) {
      ctx.drawImage(off, Math.round(x - 2), Math.round(baseY - h - 2));
      return;
    }
    drawInto(ctx, x, baseY);
  }

  function drawBush(ctx, x, baseY) {
    const off = getCachedSprite('bush_16', 32, 16, (c) => {
      px(c, 4, 1, 22, 13, '#175422');
      px(c, 0, 5, 30, 9, '#175422');
      px(c, 5, 2, 20, 12, '#29a642');
      px(c, 1, 6, 28, 8, '#29a642');
      px(c, 7, 4, 14, 5, '#62e674');
      px(c, 10, 9, 3, 3, '#ffe46b');
      px(c, 19, 8, 3, 3, '#ff6b8b');
    });
    if (off) {
      ctx.drawImage(off, Math.round(x - 1), Math.round(baseY - 14));
      return;
    }
    px(ctx, x + 3, baseY - 13, 22, 13, '#175422');
    px(ctx, x - 1, baseY - 9, 30, 9, '#175422');
    px(ctx, x + 4, baseY - 12, 20, 12, '#29a642');
    px(ctx, x, baseY - 8, 28, 8, '#29a642');
    px(ctx, x + 6, baseY - 10, 14, 5, '#62e674');
    px(ctx, x + 9, baseY - 5, 3, 3, '#ffe46b');
    px(ctx, x + 18, baseY - 6, 3, 3, '#ff6b8b');
  }

  // --- Upgraded 16x16 Tiles (Cached) ---

  function drawTile(ctx, type, x, y, time, bumpY = 0, meta = null) {
    const ty = y + bumpY;
    const v = Math.abs(Math.floor(x / 16)) % 2;

    if (type === 'b' || type === 'r' || type === 'z') {
      px(ctx, x, ty, 16, 16, '#8f3a18');
      px(ctx, x + 1, ty + 1, 14, 6, '#c85a2b');
      px(ctx, x + 1, ty + 9, 6, 6, '#c85a2b');
      px(ctx, x + 9, ty + 9, 6, 6, '#b84c20');
      if (type === 'r' || type === 'z') {
        px(ctx, x, ty, 16, 4, '#64748b');
        px(ctx, x, ty, 16, 2, '#94a3b8');
      }
      if (type === 'z') {
        px(ctx, x, ty + 13, 16, 3, '#475569');
      }
    } else if (type === 'd' || type === 'e' || type === 'f') {
      px(ctx, x, ty, 16, 16, '#1f2937');
      px(ctx, x + 1, ty + 1, 14, 6, '#374151');
      px(ctx, x + 1, ty + 9, 6, 6, '#374151');
      px(ctx, x + 9, ty + 9, 6, 6, '#2d3748');
      if (type === 'e' || type === 'f') {
        px(ctx, x, ty, 16, 4, '#4b5563');
        px(ctx, x, ty, 16, 2, '#9ca3af');
      }
      if (type === 'f') {
        px(ctx, x, ty + 13, 16, 3, '#111827');
      }
    } else if (type === 'j' || type === 'm' || type === 'u') {
      px(ctx, x, ty, 16, 16, '#475569');
      px(ctx, x + 1, ty + 1, 6, 6, '#64748b');
      px(ctx, x + 9, ty + 1, 6, 6, '#58677c');
      px(ctx, x + 1, ty + 9, 9, 6, '#58677c');
      px(ctx, x + 11, ty + 9, 4, 6, '#64748b');
      px(ctx, x, ty, 16, 1, '#94a3b8');
    } else if (type === 'G') {
      drawCached16(ctx, `G_${v}`, x, ty, (c, tx, u) => {
        // Warm terracotta earth base
        px(c, tx, u, 16, 16, '#ad622d');
        px(c, tx + (v ? 1 : 2), u + 7, 5, 5, '#85461b');
        px(c, tx + (v ? 9 : 8), u + 10, 6, 5, '#85461b');
        px(c, tx + (v ? 2 : 10), u + 12, 3, 2, '#d48950');
        px(c, tx + (v ? 12 : 4), u + 7, 2, 2, '#d48950');
        // Dark forest turf edge + lush overhanging grass cap
        px(c, tx, u + 5, 16, 2, '#164d21');
        px(c, tx, u, 16, 5, '#29ab3f');
        px(c, tx, u, 16, 2, '#78f573');
        px(c, tx + 2, u + 5, 4, 2, '#1d7d2e');
        px(c, tx + 10, u + 5, 4, 2, '#1d7d2e');
        px(c, tx + (v ? 3 : 11), u + 1, 2, 1, '#c8ffb0'); // bright tuft glint
        if (v === 1) px(c, tx + 12, u + 2, 2, 2, '#ffe46b'); // tiny daisy speck
      });
    } else if (type === 'D') {
      drawCached16(ctx, `D_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#9c5624');
        px(c, tx + (v ? 1 : 2), u + 1, 6, 5, '#7a3f15');
        px(c, tx + (v ? 8 : 9), u + 8, 6, 6, '#7a3f15');
        px(c, tx + (v ? 9 : 2), u + 2, 4, 3, '#c47941');
        px(c, tx + (v ? 2 : 10), u + 11, 4, 3, '#c47941');
        px(c, tx + 6, u + 6, 2, 2, '#5e2e0d');
      });
    } else if (type === 'B') {
      drawCached16(ctx, 'B', x, ty, (c, tx, u) => {
        // Dark umber mortar + 4-tone beveled SNES brick
        px(c, tx, u, 16, 16, '#4d1e09');
        px(c, tx + 1, u + 1, 6, 6, '#cf6123');
        px(c, tx + 8, u + 1, 7, 6, '#cf6123');
        px(c, tx + 1, u + 1, 6, 1, '#f7a259');
        px(c, tx + 8, u + 1, 7, 1, '#f7a259');
        px(c, tx + 1, u + 6, 6, 1, '#9c4113');
        px(c, tx + 8, u + 6, 7, 1, '#9c4113');

        px(c, tx + 1, u + 9, 3, 6, '#cf6123');
        px(c, tx + 5, u + 9, 7, 6, '#cf6123');
        px(c, tx + 13, u + 9, 2, 6, '#cf6123');
        px(c, tx + 1, u + 9, 3, 1, '#f7a259');
        px(c, tx + 5, u + 9, 7, 1, '#f7a259');
        px(c, tx + 5, u + 14, 7, 1, '#9c4113');
      });
    } else if (type === 'C') {
      drawCached16(ctx, 'C', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#272b38');
        px(c, tx + 1, u + 1, 14, 14, '#737c96');
        px(c, tx + 1, u + 1, 14, 2, '#b0bad6');
        px(c, tx + 1, u + 13, 14, 2, '#4d5469');
        // Dark zig-zag fracture
        px(c, tx + 4, u + 2, 2, 4, '#1a1c26');
        px(c, tx + 6, u + 5, 4, 2, '#1a1c26');
        px(c, tx + 9, u + 7, 2, 5, '#1a1c26');
        px(c, tx + 5, u + 10, 4, 2, '#ffe066');
      });
    } else if (type === 'c') {
      drawCached16(ctx, 'c', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#1f222e');
        px(c, tx + 1, u + 1, 14, 14, '#5e6680');
        px(c, tx + 1, u + 1, 14, 2, '#8b95b0');
        px(c, tx + 3, u + 1, 3, 5, '#151721');
        px(c, tx + 5, u + 5, 6, 3, '#151721');
        px(c, tx + 9, u + 7, 3, 7, '#151721');
        px(c, tx + 2, u + 9, 5, 2, '#151721');
        px(c, tx + 11, u + 3, 3, 3, '#151721');
        // Bright amber/gold stress glow inside cracks
        px(c, tx + 4, u + 3, 1, 3, '#ffe066');
        px(c, tx + 6, u + 6, 4, 1, '#ff9f1c');
        px(c, tx + 10, u + 9, 1, 4, '#ffe066');
        px(c, tx + 4, u + 10, 3, 1, '#ffe066');
      });
    } else if (type === '?' || type === 'P' || type === 'S') {
      const shimmer = Math.floor(time * 6) % 4;
      drawCached16(ctx, `Q_${shimmer}`, x, ty, (c, tx, u) => {
        const body = shimmer === 0 ? '#ffe047' : shimmer === 1 ? '#ffc929' : '#f09e14';
        px(c, tx, u, 16, 16, '#4a2300');
        px(c, tx + 1, u + 1, 14, 14, body);
        px(c, tx + 1, u + 1, 14, 2, '#fff7b2');
        px(c, tx + 1, u + 13, 14, 2, '#c9780a');
        // Corner rivets
        px(c, tx + 2, u + 2, 1, 1, '#4a2300');
        px(c, tx + 13, u + 2, 1, 1, '#4a2300');
        px(c, tx + 2, u + 13, 1, 1, '#4a2300');
        px(c, tx + 13, u + 13, 1, 1, '#4a2300');
        // Drop-shadowed bold ?
        px(c, tx + 6, u + 4, 6, 2, '#4a2300');
        px(c, tx + 10, u + 6, 2, 3, '#4a2300');
        px(c, tx + 8, u + 8, 3, 2, '#4a2300');
        px(c, tx + 8, u + 10, 2, 2, '#4a2300');
        px(c, tx + 8, u + 13, 2, 2, '#4a2300');
        px(c, tx + 5, u + 3, 6, 2, '#ffffff');
        px(c, tx + 9, u + 5, 2, 3, '#ffffff');
        px(c, tx + 7, u + 7, 3, 2, '#ffffff');
        px(c, tx + 7, u + 9, 2, 2, '#ffffff');
        px(c, tx + 7, u + 12, 2, 2, '#ffffff');
      });
    } else if (type === 'U') {
      drawCached16(ctx, 'U', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#362417');
        px(c, tx + 1, u + 1, 14, 14, '#7d5b40');
        px(c, tx + 1, u + 1, 14, 2, '#a37b5a');
        px(c, tx + 1, u + 13, 14, 2, '#593e29');
        px(c, tx + 2, u + 2, 1, 1, '#362417');
        px(c, tx + 13, u + 2, 1, 1, '#362417');
        px(c, tx + 2, u + 13, 1, 1, '#362417');
        px(c, tx + 13, u + 13, 1, 1, '#362417');
      });
    } else if (type === 'H') {
      drawCached16(ctx, 'H', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#232d45');
        px(c, tx + 1, u + 1, 14, 14, '#6076a6');
        px(c, tx + 1, u + 1, 14, 2, '#b0c5f2');
        px(c, tx + 1, u + 1, 2, 14, '#92a8d9');
        px(c, tx + 13, u + 1, 2, 14, '#41537a');
        px(c, tx + 1, u + 13, 14, 2, '#41537a');
        px(c, tx + 4, u + 4, 8, 8, '#4e6391');
        px(c, tx + 5, u + 5, 6, 1, '#859bd1');
      });
    } else if (type === 'L') {
      drawCached16(ctx, 'L', x, ty, (c, tx, u) => {
        px(c, tx + 1, u, 15, 16, '#0d4718');
        px(c, tx + 2, u, 14, 16, '#24ad3d');
        px(c, tx + 3, u, 4, 16, '#62eb71');
        px(c, tx + 4, u, 2, 16, '#b8ffba'); // glossy specular gleam
        px(c, tx + 13, u, 3, 16, '#177829');
        px(c, tx + 2, u, 14, 2, '#0d4718'); // subtle lip cast shadow
      });
      if (meta && meta.tuckBottom) {
        px(ctx, x + 1, ty + 16, 15, 5, '#0d4718');
        px(ctx, x + 2, ty + 16, 14, 5, '#24ad3d');
        px(ctx, x + 3, ty + 16, 4, 5, '#62eb71');
        px(ctx, x + 4, ty + 16, 2, 5, '#b8ffba');
        px(ctx, x + 13, ty + 16, 3, 5, '#177829');
      }
    } else if (type === 'R') {
      drawCached16(ctx, 'R', x, ty, (c, tx, u) => {
        px(c, tx, u, 15, 16, '#0d4718');
        px(c, tx, u, 14, 16, '#24ad3d');
        px(c, tx + 7, u, 4, 16, '#177829');
        px(c, tx + 11, u, 3, 16, '#105c1e');
        px(c, tx, u, 14, 2, '#0d4718');
      });
      if (meta && meta.tuckBottom) {
        px(ctx, x, ty + 16, 15, 5, '#0d4718');
        px(ctx, x, ty + 16, 14, 5, '#24ad3d');
        px(ctx, x + 7, ty + 16, 4, 5, '#177829');
        px(ctx, x + 11, ty + 16, 3, 5, '#105c1e');
      }
    } else if (type === '[') {
      drawCached16(ctx, '[', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#0b3d14');
        px(c, tx + 1, u + 1, 15, 13, '#29c445');
        px(c, tx + 1, u + 1, 15, 2, '#82f788');
        px(c, tx + 3, u + 1, 4, 13, '#72f27a');
        px(c, tx + 4, u + 1, 2, 13, '#ccffcf');
        px(c, tx + 1, u + 13, 15, 2, '#136622');
      });
    } else if (type === ']') {
      drawCached16(ctx, ']', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#0b3d14');
        px(c, tx, u + 1, 15, 13, '#29c445');
        px(c, tx, u + 1, 15, 2, '#82f788');
        px(c, tx + 8, u + 1, 4, 13, '#177829');
        px(c, tx + 12, u + 1, 3, 13, '#105c1e');
        px(c, tx, u + 13, 15, 2, '#136622');
      });
    } else if (type === '=') {
      drawCached16(ctx, 'EQ', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 7, '#4a2508');
        px(c, tx + 1, u + 1, 14, 5, '#d98a3b');
        px(c, tx + 1, u + 1, 14, 2, '#ffd485');
        px(c, tx + 7, u + 1, 1, 5, '#96541c');
      });
    } else if (type === 'K') {
      drawCached16(ctx, 'K', x, ty, (c, tx, u) => {
        // Wooden gate with twin timber slats, cross-brace & iron bolts
        px(c, tx + 2, u, 12, 16, '#3b1d08');
        px(c, tx + 3, u, 4, 16, '#9c5625');
        px(c, tx + 4, u, 1, 16, '#c77c42');
        px(c, tx + 9, u, 4, 16, '#9c5625');
        px(c, tx + 10, u, 1, 16, '#c77c42');
        // Horizontal iron-pinned cross-bar
        px(c, tx + 1, u + 5, 14, 5, '#3b1d08');
        px(c, tx + 2, u + 6, 12, 3, '#733c16');
        px(c, tx + 3, u + 7, 2, 1, '#94a3b8');
        px(c, tx + 11, u + 7, 2, 1, '#94a3b8');
      });
    } else if (type === '^') {
      drawCached16(ctx, 'SPR', x, ty, (c, tx, u) => {
        px(c, tx + 2, u + 10, 12, 6, '#50576e');
        px(c, tx + 3, u + 11, 10, 4, '#d9d9e8');
        px(c, tx + 4, u + 11, 8, 2, '#8b95b0');
        px(c, tx + 1, u + 4, 14, 6, '#7a121b');
        px(c, tx + 2, u + 5, 12, 4, '#e63946');
        px(c, tx + 2, u + 5, 12, 2, '#ff8590');
        px(c, tx + 4, u + 6, 3, 2, '#ffffff');
        px(c, tx + 10, u + 6, 2, 2, '#ffffff');
      });
    } else if (type === 'T') {
      drawCached16(ctx, `T_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u + 2, 16, 14, '#186628');
        px(c, tx, u, 16, 6, '#2cb843');
        px(c, tx + (v ? 1 : 0), u, 7, 4, '#7bf075');
        px(c, tx + (v ? 9 : 8), u + 1, 6, 4, '#5ce066');
        px(c, tx, u + 5, 16, 1, '#124d1d');
        px(c, tx + (v ? 2 : 4), u + 8, 5, 4, '#124d1d');
        px(c, tx + (v ? 10 : 9), u + 10, 4, 4, '#2cb843');
      });
    } else if (type === 't') {
      drawCached16(ctx, `t_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#175e25');
        px(c, tx + (v ? 2 : 3), u + 2, 5, 5, '#248f38');
        px(c, tx + (v ? 9 : 8), u + 8, 5, 5, '#248f38');
        px(c, tx + 4, u + 11, 4, 3, '#10421a');
      });
    } else if (type === 'A') {
      drawCached16(ctx, `A_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#66341a');
        px(c, tx, u + 4, 16, 2, '#3d1c0c');
        px(c, tx, u, 16, 4, '#9e532b');
        px(c, tx, u, 16, 2, '#cc7745');
        px(c, tx + (v ? 2 : 3), u + 7, 5, 4, '#4a2310');
        px(c, tx + (v ? 10 : 9), u + 10, 5, 4, '#4a2310');
        px(c, tx + 9, u + 6, 3, 2, '#854421');
      });
    } else if (type === 'a') {
      drawCached16(ctx, `a_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#4c2512');
        px(c, tx + (v ? 1 : 2), u + 2, 6, 5, '#36190b');
        px(c, tx + (v ? 9 : 8), u + 9, 6, 5, '#36190b');
        px(c, tx + 10, u + 3, 3, 2, '#6e381c');
      });
    } else if (type === 'W') {
      const wave = Math.floor(time * 7 + x * 0.25) % 4;
      drawCached16(ctx, `W_${wave}`, x, ty, (c, tx, u) => {
        px(c, tx, u + 3, 16, 13, '#1469c4');
        px(c, tx, u + 2 + (wave === 1 ? -1 : 0), 8, 3, '#42a7ff');
        px(c, tx + 8, u + 2 + (wave === 3 ? -1 : 0), 8, 3, '#42a7ff');
        px(c, tx + (wave * 3) % 12, u + 2, 4, 2, '#dcf5ff');
        px(c, tx + 3, u + 9, 5, 2, '#2d8ef0');
        px(c, tx + 10, u + 12, 4, 2, '#2d8ef0');
      });
    } else if (type === 'w') {
      drawCached16(ctx, 'w', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#1157a8');
        px(c, tx + 2, u + 4, 5, 2, '#1f79db');
        px(c, tx + 9, u + 11, 5, 2, '#1f79db');
      });
    } else if (type === 'V') {
      const bub = Math.floor(time * 8 + x * 0.3) % 4;
      drawCached16(ctx, `V_${bub}`, x, ty, (c, tx, u) => {
        px(c, tx, u + 3, 16, 13, '#cf300a');
        px(c, tx, u + 2 + (bub === 0 ? -1 : 0), 8, 3, '#ff7b1c');
        px(c, tx + 8, u + 2 + (bub === 2 ? -1 : 0), 8, 3, '#ff7b1c');
        px(c, tx + (bub * 4) % 12, u + 2, 4, 2, '#fff066');
        px(c, tx + 4, u + 9, 4, 3, '#ff9f1c');
        px(c, tx + 11, u + 11, 3, 2, '#ffe047');
      });
    } else if (type === 'v') {
      drawCached16(ctx, 'v', x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#b52205');
        px(c, tx + 2, u + 4, 5, 3, '#eb4c14');
        px(c, tx + 9, u + 10, 4, 3, '#ff7b1c');
      });
    } else if (type === 'O') {
      drawCached16(ctx, `O_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u + 3, 16, 13, '#8fb8d9');
        px(c, tx, u + 1, 16, 13, '#dceeff');
        px(c, tx + 1, u, 6, 4, '#ffffff');
        px(c, tx + 8, u + 1, 6, 4, '#ffffff');
        px(c, tx + 1, u + 3, 14, 7, '#f5fbff');
        px(c, tx + 2, u + 11, 12, 3, '#b8d7f0');
      });
    } else if (type === 'o') {
      drawCached16(ctx, `o_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#c7e1f5');
        px(c, tx + (v ? 1 : 3), u + 2, 6, 5, '#e8f5ff');
        px(c, tx + (v ? 8 : 7), u + 9, 6, 5, '#e8f5ff');
        px(c, tx + 2, u + 11, 4, 3, '#a8cceb');
      });
    } else if (type === 'N') {
      drawCached16(ctx, `N_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#b8853f');
        px(c, tx, u, 16, 8, '#f0c86e');
        px(c, tx, u, 16, 2, '#ffe89c');
        px(c, tx, u + 7, 16, 2, '#9e6d2f');
        px(c, tx + (v ? 3 : 8), u + 3, 2, 2, '#e65a3c');
        px(c, tx + (v ? 10 : 4), u + 11, 3, 2, '#8c5e27');
      });
    } else if (type === 'n') {
      drawCached16(ctx, `n_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#c79348');
        px(c, tx + (v ? 2 : 6), u + 3, 4, 3, '#a87431');
        px(c, tx + (v ? 9 : 3), u + 10, 4, 3, '#dba95c');
      });
    } else if (type === 'X' || type === 'x') {
      drawCached16(ctx, `X_${v}`, x, ty, (c, tx, u) => {
        px(c, tx, u, 16, 16, '#3d200b');
        px(c, tx + 1, u + 1, 14, 6, '#9e612e');
        px(c, tx + 1, u + 1, 14, 2, '#c98749');
        px(c, tx + 1, u + 9, 14, 6, '#875024');
        px(c, tx + 1, u + 9, 14, 2, '#b5743c');
        px(c, tx + (v ? 3 : 11), u + 2, 1, 1, '#3d200b');
        px(c, tx + (v ? 11 : 3), u + 10, 1, 1, '#3d200b');
      });
    }
  }

  /**
   * Draw charming 16-bit "ROADWORKS / UNDER CONSTRUCTION" fork marker!
   */
  function drawRoadworksSign(ctx, x, y, label, direction, time) {
    px(ctx, x + 14, y - 16, 4, 32, '#4a260c');
    px(ctx, x + 15, y - 16, 2, 32, '#8c5327');

    px(ctx, x + 2, y - 34, 28, 20, '#1e1e26');
    px(ctx, x + 3, y - 33, 26, 18, '#ffd22e');
    px(ctx, x + 4, y - 32, 24, 16, '#ffe46b');
    for (let i = 0; i < 6; i++) {
      px(ctx, x + 4 + i * 4, y - 32, 2, 3, '#1e1e26');
    }
    px(ctx, x + 12, y - 26, 3, 3, '#1e1e26');
    px(ctx, x + 11, y - 23, 5, 5, '#1e1e26');
    px(ctx, x + 16, y - 24, 4, 2, '#1e1e26');
    px(ctx, x + 19, y - 21, 3, 3, '#1e1e26');

    const blink = Math.floor(time * 4) % 2 === 0;
    px(ctx, x + 14, y - 38, 4, 4, blink ? '#ff9f1c' : '#9c5200');
    if (blink) px(ctx, x + 15, y - 37, 2, 2, '#fff5a8');

    px(ctx, x - 14, y + 4, 26, 7, '#1e1e26');
    for (let i = 0; i < 6; i++) {
      px(ctx, x - 13 + i * 4, y + 5, 2, 5, i % 2 === 0 ? '#ff6b1a' : '#ffffff');
    }
    px(ctx, x - 12, y + 11, 2, 5, '#5c3416');
    px(ctx, x + 8, y + 11, 2, 5, '#5c3416');

    drawCone(ctx, x + 24, y + 6);
    drawCone(ctx, x - 24, y + 6);

    const arrow = direction === 'up' ? '▲ ' : direction === 'down' ? '▼ ' : '▶ ';
    const text = arrow + label;
    const tw = measurePixelText(text, 1) + 8;
    px(ctx, x + 16 - tw / 2, y - 51, tw, 11, 'rgba(18, 22, 36, 0.88)');
    drawPixelText(ctx, text, x + 16, y - 49, {
      align: 'center',
      baseline: 'top',
      color: '#ffe46b',
      shadow: '#101422'
    });
  }

  function drawCone(ctx, x, y) {
    px(ctx, x, y + 8, 10, 2, '#ff6b1a');
    px(ctx, x + 2, y + 4, 6, 4, '#ff6b1a');
    px(ctx, x + 3, y + 5, 4, 2, '#ffffff');
    px(ctx, x + 3, y + 1, 4, 3, '#ff6b1a');
    px(ctx, x + 4, y, 2, 1, '#ff9f43');
  }

  /**
   * Helper: Draw one crisp outlined sneaker with white rubber toe cap & sole.
   */
  function drawSneaker(ctx, x, y, shoeCol, shoeDark, toeCol, outline) {
    px(ctx, x, y, 6, 4, outline);
    px(ctx, x + 1, y + 1, 4, 2, shoeCol);
    px(ctx, x + 1, y + 1, 2, 1, shoeDark);
    px(ctx, x + 4, y + 1, 1, 2, toeCol); // crisp sneaker toe cap
    px(ctx, x + 1, y + 3, 4, 1, toeCol); // white sole trim
  }

  /**
   * Draw Brother character (Miksa or Marci) in crisp upgraded 16-bit SNES pixel art!
   */
  function drawPlayer(ctx, p, charCfg, time) {
    const invulnTimer = p.invulnTimer || 0;
    if (invulnTimer > 0 && Math.floor(time * 20) % 2 === 0) return;

    const pal = charCfg.palette;
    const isPowered = (p.power || 0) === 2;
    const isBig = (p.power || 0) >= 1;
    const starTimer = p.starTimer || 0;
    const isStar = starTimer > 0;
    const crouching = !!p.crouching;
    const isClimbing = !!p.climbState;
    const climbT = isClimbing ? (p.climbState.progress || 0) : 0;
    const dashTimer = p.dashTimer || 0;
    const punchTimer = p.punchTimer || 0;
    const doubleJumpSpin = p.doubleJumpSpin || 0;
    const vx = p.vx || 0;
    const vy = p.vy || 0;

    const starColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b565f7'];
    const starCol = starColors[Math.floor(time * 18) % starColors.length];

    const outline = isStar ? '#ffffff' : (pal.outline || '#1e1624');
    const cap = isStar ? starCol : (isPowered ? pal.powerCap : pal.cap);
    const capDark = isStar ? '#ffffff' : (isPowered ? pal.powerCapDark : pal.capDark);
    const shirt = isStar ? '#ffffff' : (isPowered ? pal.powerShirt : pal.shirt);
    const shirtLight = isStar ? '#fff5a8' : (pal.shirtLight || shirt);
    const shirtDark = isStar ? '#cbd5e1' : (pal.shirtDark || shirt);
    const overalls = isStar ? starCol : (isPowered ? pal.powerOveralls : pal.overalls);
    const overallsLight = isStar ? '#ffffff' : (pal.overallsLight || overalls);
    const overallsDark = isStar ? starCol : (pal.overallsDark || overalls);
    const hair = pal.hair || '#4a2c16';
    const hairLight = pal.hairLight || hair;
    const hairDark = pal.hairDark || '#241307';
    const shoeCol = pal.shoes || '#d62839';
    const shoeDark = pal.shoesDark || shoeCol;
    const shoeToe = pal.shoesToe || '#f8fafc';
    const accent = isPowered ? pal.powerAccent : pal.accent;

    ctx.save();
    const cx = Math.round(p.x + p.w / 2);
    const bottomY = Math.round(p.y + p.h);
    ctx.translate(cx, bottomY);
    if ((p.facing || 1) < 0) ctx.scale(-1, 1);

    const isPunching = punchTimer > 0;
    const punchU = isPunching ? Math.max(0, Math.min(1, 1 - punchTimer / (p.punchDuration || 0.20))) : 0;
    if (isClimbing) {
      ctx.rotate(climbT < 0.5 ? -0.10 : 0.22);
    } else if (dashTimer > 0) {
      ctx.rotate(0.14);
    } else if (isPunching) {
      ctx.rotate(punchU < 0.22 ? -0.10 : 0.14);
    } else if (doubleJumpSpin > 0) {
      ctx.translate(0, -p.h / 2);
      ctx.rotate((1 - doubleJumpSpin / 0.25) * Math.PI * 2);
      ctx.translate(0, p.h / 2);
    }

    // Smooth 4-frame SNES walk cycle
    const isRunning = !isClimbing && !isPunching && !crouching && p.onGround && Math.abs(vx) > 12;
    const walkFrame = isRunning ? Math.floor(time * 13) % 4 : 0;
    const runBob = (walkFrame === 1 || walkFrame === 3) ? -1 : 0;
    const hScale = isBig ? 1 : 0;

    ctx.translate(0, runBob);

    // Fluttering outlined superhero cape for Marci when Comic Ant Hero powered!
    if (isPowered && charCfg.powerupKey === 'antHero') {
      const wave = Math.sin(time * 16) * 2;
      const capeTop = crouching ? -14 : (-18 - hScale * 5);
      const capeH = crouching ? 9 : (11 + hScale * 3);
      px(ctx, -12, capeTop - 1 + wave * 0.5, 8, capeH + 2, outline);
      px(ctx, -11, capeTop + wave * 0.5, 6, capeH, '#ffe033');
      px(ctx, -10, capeTop + 1 + wave * 0.5, 4, capeH - 2, '#ff595e');
    }

    // 1. Boots / Sneakers
    if (isClimbing && climbT < 0.5) {
      const kick = Math.floor(climbT * 10) % 2 === 0 ? 0 : 1;
      drawSneaker(ctx, -7, -6 - kick, shoeCol, shoeDark, shoeToe, outline);
      drawSneaker(ctx, 1, -6 - (1 - kick), shoeCol, shoeDark, shoeToe, outline);
    } else if (isClimbing) {
      drawSneaker(ctx, -4, -5, shoeCol, shoeDark, shoeToe, outline);
      drawSneaker(ctx, 1, -4, shoeCol, shoeDark, shoeToe, outline);
    } else if (crouching) {
      drawSneaker(ctx, -7, -4, shoeCol, shoeDark, shoeToe, outline);
      drawSneaker(ctx, 1, -4, shoeCol, shoeDark, shoeToe, outline);
    } else if (isPunching) {
      drawSneaker(ctx, -8, -4, shoeCol, shoeDark, shoeToe, outline);
      drawSneaker(ctx, 2, -4, shoeCol, shoeDark, shoeToe, outline);
    } else if (!p.onGround) {
      const airLift = vy < 0 ? -1 : 0;
      drawSneaker(ctx, -7, -4 + (vy >= 0 ? -1 : 0), shoeCol, shoeDark, shoeToe, outline);
      drawSneaker(ctx, 2, -5 + airLift, shoeCol, shoeDark, shoeToe, outline);
    } else {
      const legL = walkFrame === 1 ? -3 : walkFrame === 3 ? 2 : 0;
      const legR = walkFrame === 1 ? 2 : walkFrame === 3 ? -3 : 0;
      drawSneaker(ctx, -7 + legL, -4, shoeCol, shoeDark, shoeToe, outline);
      drawSneaker(ctx, 1 + legR, -4, shoeCol, shoeDark, shoeToe, outline);
    }

    // 2. Legs / Pants & Outlined T-Shirt with Chest "M"
    const bodyH = crouching ? 4 : (isBig ? 10 : 6);
    if (charCfg.noCap) {
      const pantsH = Math.ceil(bodyH * 0.55);
      const shirtTop = -4 - bodyH - 3;
      const shirtH = bodyH - pantsH + 4;

      // Pants outline + 3-tone shading
      px(ctx, -6, -4 - pantsH - 1, 12, pantsH + 1, outline);
      px(ctx, -5, -4 - pantsH, 10, pantsH, overalls);
      px(ctx, -5, -4 - pantsH, 4, pantsH, overallsDark);
      px(ctx, 1, -4 - pantsH, 3, pantsH, overallsLight);

      // T-shirt outline + 3-tone sunlit shading
      px(ctx, -8, shirtTop - 1, 16, shirtH + 2, outline);
      px(ctx, -7, shirtTop, 14, shirtH, shirt);
      px(ctx, -7, shirtTop, 14, 2, shirtLight); // sunlit shoulders
      px(ctx, -7, shirtTop + shirtH - 1, 14, 1, shirtDark); // bottom hem shade

      // Crisp white "M" chest emblem on t-shirt
      if (!crouching) {
        const mY = shirtTop + (isBig ? 2 : 1);
        px(ctx, -2, mY, 1, 3, accent);
        px(ctx, 2, mY, 1, 3, accent);
        px(ctx, -1, mY, 1, 2, accent);
        px(ctx, 1, mY, 1, 2, accent);
        px(ctx, 0, mY + 1, 1, 2, accent);
      }
    } else {
      px(ctx, -7, -4 - bodyH - 1, 14, bodyH + 1, outline);
      px(ctx, -6, -4 - bodyH, 12, bodyH, overalls);
      px(ctx, -7, -4 - bodyH - 2, 14, 5, shirt);
      px(ctx, -4, -4 - bodyH - 1, 2, 4, overalls);
      px(ctx, 2, -4 - bodyH - 1, 2, 4, overalls);
      px(ctx, -4, -4 - bodyH + 2, 2, 2, accent);
      px(ctx, 2, -4 - bodyH + 2, 2, 2, accent);
    }

    // 3. Hands & Arms (climb, crouch, punch, jump/fall, or swinging run cycle)
    if (isClimbing && climbT < 0.5) {
      const gripY = -18 - hScale * 5;
      px(ctx, 5, gripY - 1, 5, 5, outline);
      px(ctx, 6, gripY, 3, 3, pal.skin);
      px(ctx, 1, gripY, 5, 5, outline);
      px(ctx, 2, gripY + 1, 3, 3, pal.skin);
      px(ctx, 9, gripY - 2, 2, 2, '#fff5a8');
    } else if (isClimbing) {
      const pushY = -6 - hScale * 2;
      px(ctx, 3, pushY - 1, 5, 5, outline);
      px(ctx, 4, pushY, 3, 3, pal.skin);
      px(ctx, -8, pushY - 1, 5, 5, outline);
      px(ctx, -7, pushY, 3, 3, pal.skin);
    } else if (crouching) {
      px(ctx, 4, -7, 5, 5, outline);
      px(ctx, 5, -6, 3, 3, pal.skin);
      px(ctx, -9, -7, 5, 5, outline);
      px(ctx, -8, -6, 3, 3, pal.skin);
    } else if (isPunching) {
      px(ctx, -10, -10 - hScale * 3, 5, 5, outline);
      px(ctx, -9, -9 - hScale * 3, 3, 3, pal.skin);
      if (punchU < 0.22) {
        px(ctx, 2, -10 - hScale * 4, 4, 4, outline);
        px(ctx, 3, -9 - hScale * 4, 2, 2, pal.skin);
      } else {
        const ext = punchU < 0.72 ? 1 : 0.65;
        const armY = -11 - hScale * 4;
        if (isBig) {
          const fistX = Math.round(9 + ext * 3);
          px(ctx, 4, armY, fistX - 4, 5, outline);
          px(ctx, 4, armY + 1, fistX - 4, 3, shirt);
          px(ctx, fistX, armY - 1, 8, 7, outline);
          px(ctx, fistX + 1, armY, 6, 5, pal.skin);
          px(ctx, fistX + 5, armY, 2, 2, '#fff5d6');
          if (punchU <= 0.72) {
            const fx = fistX + 9;
            px(ctx, fx, armY - 2, 3, 9, '#ffe033');
            px(ctx, fx - 2, armY + 1, 7, 3, '#ffe033');
            px(ctx, fx, armY + 1, 3, 3, '#ffffff');
            px(ctx, fx + 4, armY - 3, 2, 2, '#ffffff');
            px(ctx, fx + 4, armY + 6, 2, 2, '#ffffff');
          }
        } else {
          const fistX = Math.round(8 + ext * 2);
          px(ctx, 4, armY, fistX - 4, 4, outline);
          px(ctx, 4, armY + 1, fistX - 4, 2, shirt);
          px(ctx, fistX, armY, 6, 5, outline);
          px(ctx, fistX + 1, armY + 1, 4, 3, pal.skin);
          px(ctx, fistX + 4, armY + 1, 1, 2, '#fff5d6');
          if (punchU <= 0.72) {
            px(ctx, fistX + 7, armY + 1, 2, 1, '#ffffff');
            px(ctx, fistX + 7, armY + 3, 2, 1, '#ffffff');
          }
        }
      }
    } else {
      const armSwing = walkFrame === 1 ? -1 : walkFrame === 3 ? 1 : 0;
      const frontArmY = !p.onGround ? (vy < 0 ? -16 - hScale * 4 : -13 - hScale * 4) : (-9 - hScale * 3 + armSwing);
      const backArmY = !p.onGround ? -11 - hScale * 3 : (-9 - hScale * 3 - armSwing);
      // Shaded sleeves + outlined skin hands
      px(ctx, 5, frontArmY - 1, 5, 5, outline);
      px(ctx, 6, frontArmY, 3, 3, pal.skin);
      px(ctx, -9, backArmY - 1, 5, 5, outline);
      px(ctx, -8, backArmY, 3, 3, pal.skin);
    }

    // 4. Sculpted Head, Ear, Blinking Eye, Cheek & Hair
    const headY = -4 - bodyH - 10;
    // Head outline
    px(ctx, -6, headY - 1, 13, 11, outline);
    px(ctx, -5, headY, 11, 9, pal.skin);
    // Warm jawline shade + cute ear + rosy cheek
    px(ctx, -4, headY + 8, 9, 1, pal.skinShade);
    px(ctx, -6, headY + 3, 2, 3, pal.skin);
    px(ctx, 0, headY + 5, 2, 2, '#ff9c8a'); // rosy cheek
    px(ctx, 4, headY + 4, 3, 2, pal.skinShade); // nose highlight/shape
    px(ctx, 2, headY + 7, 2, 1, '#b86846'); // friendly smile pixel

    // Expressive eye with natural periodic blink!
    const blinkCycle = time % 3.4;
    const isBlinking = blinkCycle > 3.26;
    if (isBlinking) {
      px(ctx, 1, headY + 3, 3, 1, outline);
    } else {
      px(ctx, 2, headY + 2, 2, 3, outline);
      px(ctx, 2, headY + 2, 1, 1, '#ffffff');
    }

    // 3-tone sculpted Hair (no cap) or Classic Cap
    if (charCfg.noCap) {
      px(ctx, -7, headY - 4, 14, 5, hairDark);
      px(ctx, -5, headY - 5, 10, 2, hairDark);
      px(ctx, -6, headY - 3, 12, 4, hair);
      px(ctx, -4, headY - 4, 8, 2, hair);
      px(ctx, -3, headY - 3, 6, 1, hairLight); // top hair shine streak
      px(ctx, -6, headY + 1, 3, 5, hair); // sideburn hair
      px(ctx, -6, headY + 1, 1, 4, hairDark);
      // Neat bangs along the forehead
      px(ctx, -1, headY, 2, 2, hair);
      px(ctx, 2, headY, 2, 2, hair);
      px(ctx, 5, headY, 1, 2, hair);
    } else {
      px(ctx, -7, headY - 4, 14, 5, outline);
      px(ctx, -6, headY - 3, 12, 4, cap);
      px(ctx, -4, headY - 4, 9, 2, cap);
      px(ctx, 2, headY - 1, 6, 2, capDark);
    }

    // 5. Signature Powered-Up Headgear
    if (isPowered && charCfg.powerupKey === 'waterpolo') {
      px(ctx, -1, headY - 3, 8, 4, outline);
      px(ctx, 0, headY - 2, 6, 2, '#ffe033');
      px(ctx, 1, headY - 2, 2, 2, '#7ce8ff');
      px(ctx, 4, headY - 2, 2, 2, '#7ce8ff');
    } else if (isPowered && charCfg.powerupKey === 'antHero') {
      px(ctx, -2, headY - 9, 1, 5, outline);
      px(ctx, -3, headY - 10, 3, 3, outline);
      px(ctx, -2, headY - 9, 2, 2, '#ffe033');
      px(ctx, 3, headY - 9, 1, 5, outline);
      px(ctx, 2, headY - 10, 3, 3, outline);
      px(ctx, 3, headY - 9, 2, 2, '#ffe033');
    }

    ctx.restore();
  }

  /**
   * Draw Miksa's bouncing Waterpolo Ball projectile
   */
  function drawWaterpoloBall(ctx, b, time) {
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    px(ctx, x - 1, y, 10, 8, '#1e1624');
    px(ctx, x, y - 1, 8, 10, '#1e1624');
    px(ctx, x, y + 1, 8, 6, '#ffe033');
    px(ctx, x + 1, y, 6, 8, '#ffe033');
    const phase = Math.floor(time * 16) % 2;
    if (phase === 0) {
      px(ctx, x + 3, y, 2, 8, '#1d9bf0');
      px(ctx, x, y + 3, 8, 2, '#1d9bf0');
    } else {
      px(ctx, x + 1, y + 1, 2, 2, '#1d9bf0');
      px(ctx, x + 5, y + 5, 2, 2, '#1d9bf0');
      px(ctx, x + 5, y + 1, 2, 2, '#1d9bf0');
      px(ctx, x + 1, y + 5, 2, 2, '#1d9bf0');
    }
    px(ctx, x + 2, y + 1, 2, 1, '#ffffff');
  }

  /**
   * Draw Marci's caped Comic-Book Ant Hero sidekick!
   */
  function drawComicAnt(ctx, ant, time) {
    ctx.save();
    const cx = Math.round(ant.x + ant.w / 2);
    const by = Math.round(ant.y + ant.h);
    ctx.translate(cx, by);
    if (ant.vx < 0) ctx.scale(-1, 1);

    const step = Math.floor(time * 18) % 2;
    px(ctx, -5, -2 - step, 2, 2, '#241414');
    px(ctx, -1, -2 - (1 - step), 2, 2, '#241414');
    px(ctx, 3, -2 - step, 2, 2, '#241414');

    // Outlined 3-segment ant body
    px(ctx, -8, -8, 7, 7, '#241414');
    px(ctx, -7, -7, 5, 5, '#b8252a');
    px(ctx, -3, -7, 5, 6, '#241414');
    px(ctx, -3, -6, 4, 4, '#d9383e');
    px(ctx, 0, -9, 7, 7, '#241414');
    px(ctx, 1, -8, 5, 5, '#e6454b');
    px(ctx, 2, -8, 2, 1, '#ff858a');
    // Expressive eye + antennae
    px(ctx, 3, -7, 2, 2, '#ffffff');
    px(ctx, 4, -7, 1, 1, '#1a1a24');
    px(ctx, 4, -11, 1, 3, '#241414');
    px(ctx, 5, -11, 2, 1, '#241414');
    // Fluttering bright yellow superhero cape!
    const capeWave = step === 0 ? 0 : -1;
    px(ctx, -10, -10 + capeWave, 9, 4, '#241414');
    px(ctx, -9, -9 + capeWave, 7, 3, '#ffe033');
    px(ctx, -10, -8 + capeWave, 3, 2, '#ff9f1c');

    ctx.restore();
  }

  /**
   * Draw Enemies (Stomper / Shell Walker / Hopper) with dark 16-bit outlines
   */
  function drawEnemy(ctx, e, time) {
    const x = Math.round(e.x);
    const y = Math.round(e.y);
    const frame = Math.floor(time * 7) % 2;

    if (e.squished) {
      px(ctx, x - 1, y + e.h - 6, e.w + 2, 6, '#241409');
      px(ctx, x, y + e.h - 5, e.w, 4, '#8c4a1c');
      px(ctx, x + 2, y + e.h - 4, e.w - 4, 2, '#d4864a');
      return;
    }

    if (e.kind === 'stomper') {
      px(ctx, x + 2, y - 1, 12, 5, '#2b1407');
      px(ctx, x, y + 2, 16, 9, '#2b1407');
      px(ctx, x + 3, y, 10, 4, '#a8521e');
      px(ctx, x + 1, y + 3, 14, 7, '#c46529');
      px(ctx, x + 3, y + 2, 5, 2, '#eb9354');
      px(ctx, x + 3, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 10, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 4, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 10, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 3, y + 4, 4, 1, '#3b1d0a');
      px(ctx, x + 9, y + 4, 4, 1, '#3b1d0a');
      px(ctx, x + 4, y + 10, 8, 3, '#ffd9b3');
      px(ctx, x + (frame ? 1 : 2), y + 12, 5, 4, '#2b1407');
      px(ctx, x + (frame ? 10 : 9), y + 12, 5, 4, '#2b1407');
    } else if (e.kind === 'shell') {
      if (e.inShell) {
        px(ctx, x, y + 2, 16, 13, '#0e3d19');
        px(ctx, x + 2, y, 12, 14, '#0e3d19');
        px(ctx, x + 1, y + 3, 14, 11, '#1e8c3a');
        px(ctx, x + 3, y + 1, 10, 12, '#35c759');
        px(ctx, x + 4, y + 3, 8, 4, '#7bf088');
        px(ctx, x + 1, y + 12, 14, 3, '#ffe46b');
      } else {
        const dir = (e.vx || 0) >= 0 ? 1 : -1;
        px(ctx, x + 1, y + 2, 13, 12, '#0e3d19');
        px(ctx, x + 2, y + 3, 11, 10, '#2bb84d');
        px(ctx, x + 4, y + 4, 7, 5, '#6df085');
        px(ctx, x + 2, y + 11, 11, 2, '#ffe46b');
        const hx = dir > 0 ? x + 11 : x;
        px(ctx, hx - 1, y - 1, 7, 9, '#241c09');
        px(ctx, hx, y, 5, 7, '#ffe066');
        px(ctx, hx + (dir > 0 ? 2 : 1), y + 2, 2, 2, '#1a1a24');
        px(ctx, x + 3 + frame, y + 13, 4, 3, '#ff9f1c');
        px(ctx, x + 9 - frame, y + 13, 4, 3, '#ff9f1c');
      }
    } else {
      px(ctx, x + 1, y + 1, 14, 13, '#2b1347');
      px(ctx, x + 2, y + 2, 12, 11, '#8b46d9');
      px(ctx, x + 4, y + 1, 8, 4, '#c496ff');
      px(ctx, x + 4, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 9, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 5, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 10, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 3, y + 13, 4, 3, '#ffe066');
      px(ctx, x + 9, y + 13, 4, 3, '#ffe066');
    }
  }

  /**
   * Draw Pickups (Mushroom, Waterpolo Ball, Comic Book, Super Star)
   */
  function drawPickup(ctx, item, time) {
    const x = Math.round(item.x);
    const y = Math.round(item.y);

    if (item.kind === 'mushroom') {
      px(ctx, x, y, 16, 10, '#26130b');
      px(ctx, x + 2, y - 1, 12, 16, '#26130b');
      px(ctx, x + 3, y + 8, 10, 6, '#ffe6c7');
      px(ctx, x + 1, y + 1, 14, 8, '#e63946');
      px(ctx, x + 3, y, 10, 2, '#f25764');
      px(ctx, x + 3, y + 2, 3, 3, '#ffffff');
      px(ctx, x + 10, y + 2, 3, 3, '#ffffff');
      px(ctx, x + 5, y + 9, 2, 3, '#1a1a24');
      px(ctx, x + 9, y + 9, 2, 3, '#1a1a24');
    } else if (item.kind === 'waterpolo') {
      const bob = Math.sin(time * 8) * 1.5;
      px(ctx, x, y + bob, 14, 14, '#1e1624');
      px(ctx, x + 1, y + 1 + bob, 12, 12, '#ffe033');
      px(ctx, x + 3, y + bob, 8, 14, '#ffe033');
      px(ctx, x + 6, y + bob, 2, 14, '#1d9bf0');
      px(ctx, x + 1, y + 6 + bob, 12, 2, '#1d9bf0');
      px(ctx, x + 3, y + 2 + bob, 3, 2, '#ffffff');
    } else if (item.kind === 'antHero') {
      const bob = Math.sin(time * 8) * 1.5;
      px(ctx, x + 1, y + bob, 12, 14, '#1a1a24');
      px(ctx, x + 2, y + 1 + bob, 10, 12, '#ffe033');
      px(ctx, x + 2, y + 1 + bob, 10, 3, '#e63946');
      px(ctx, x + 5, y + 7 + bob, 4, 3, '#b8252a');
      px(ctx, x + 6, y + 5 + bob, 2, 2, '#1a1a24');
      px(ctx, x + 3, y + 11 + bob, 8, 1, '#1d9bf0');
    } else if (item.kind === 'star') {
      const cols = ['#ffe033', '#fff7a8', '#ff9f1c'];
      const c = cols[Math.floor(time * 12) % cols.length];
      px(ctx, x + 4, y - 1, 6, 16, '#4a2b00');
      px(ctx, x, y + 3, 14, 7, '#4a2b00');
      px(ctx, x + 5, y, 4, 14, c);
      px(ctx, x + 1, y + 4, 12, 5, c);
      px(ctx, x + 3, y + 2, 8, 10, c);
      px(ctx, x + 5, y + 5, 1, 3, '#1a1a24');
      px(ctx, x + 8, y + 5, 1, 3, '#1a1a24');
    }
  }

  function drawCoin(ctx, x, y, time) {
    const phase = Math.floor(time * 8) % 4;
    const w = phase === 0 ? 10 : phase === 2 ? 4 : 7;
    const ox = Math.round((16 - w) / 2);
    px(ctx, x + ox - 1, y + 1, w + 2, 14, '#5e3500');
    px(ctx, x + ox, y + 2, w, 12, '#d48600');
    px(ctx, x + ox + 1, y + 3, Math.max(1, w - 2), 10, '#ffe033');
    if (w >= 7) {
      px(ctx, x + ox + 2, y + 4, 2, 8, '#fff7ad');
    }
  }

  /**
   * Draw Checkpoint Flag
   */
  function drawCheckpoint(ctx, x, y, reached, time) {
    px(ctx, x + 5, y - 35, 5, 52, '#283147');
    px(ctx, x + 6, y - 34, 3, 50, '#dfe6f5');
    px(ctx, x + 5, y - 36, 5, 4, '#ffe033');
    px(ctx, x + 2, y + 12, 11, 4, '#5a6e99');
    const wave = Math.sin(time * 8) * 1.5;
    const flagCol = reached ? '#2ec45c' : '#ff595e';
    px(ctx, x + 9, y - 33 + wave * 0.4, 15, 12, '#1e1624');
    px(ctx, x + 9, y - 32 + wave * 0.4, 14, 10, flagCol);
    px(ctx, x + 12, y - 30 + wave * 0.4, 8, 6, '#ffffff');
    px(ctx, x + 14, y - 29 + wave * 0.4, 4, 4, flagCol);
  }

  /**
   * Draw Finish Flagpole + Upgraded 16-bit Castle!
   */
  function drawFlagpoleAndCastle(ctx, poleX, groundY, flagDropY, castleStyle = 'normal') {
    px(ctx, poleX - 1, groundY - 137, 6, 137, '#232d45');
    px(ctx, poleX, groundY - 136, 4, 136, '#eef4ff');
    px(ctx, poleX + 3, groundY - 136, 1, 136, '#9cb0d9');
    px(ctx, poleX - 2, groundY - 142, 8, 8, '#ffe033');
    px(ctx, poleX - 6, groundY - 16, 16, 16, '#5a6e99');
    px(ctx, poleX - 5, groundY - 15, 14, 2, '#9cb4e6');

    const fy = groundY - 132 + flagDropY;
    px(ctx, poleX - 19, fy - 1, 19, 14, '#134a1e');
    px(ctx, poleX - 18, fy, 18, 12, '#2ec45c');
    px(ctx, poleX - 14, fy + 3, 8, 6, '#ffe033');

    if (castleStyle === 'boss') {
      const cx = poleX + 38;
      // Fortified twin-turret brick & dark-stone boss fortress
      px(ctx, cx - 1, groundY - 68, 22, 68, '#2d3340');
      px(ctx, cx + 87, groundY - 68, 22, 68, '#2d3340');
      px(ctx, cx + 19, groundY - 52, 70, 52, '#4d230d');
      px(ctx, cx + 27, groundY - 90, 54, 42, '#4d230d');
      px(ctx, cx, groundY - 67, 20, 67, '#b85c28');
      px(ctx, cx + 88, groundY - 67, 20, 67, '#b85c28');
      px(ctx, cx + 20, groundY - 51, 68, 51, '#c96a30');
      px(ctx, cx + 28, groundY - 89, 52, 41, '#c96a30');
      // Dark stone base rims & battlements
      px(ctx, cx - 2, groundY - 10, 24, 10, '#475569');
      px(ctx, cx + 86, groundY - 10, 24, 10, '#475569');
      px(ctx, cx - 2, groundY - 75, 24, 10, '#475569');
      px(ctx, cx + 86, groundY - 75, 24, 10, '#475569');
      px(ctx, cx + 20, groundY - 57, 68, 8, '#64748b');
      px(ctx, cx + 24, groundY - 97, 60, 11, '#475569');
      for (let i = 0; i < 4; i++) {
        px(ctx, cx + 26 + i * 16, groundY - 105, 8, 8, '#94a3b8');
      }
      // Brick rows
      for (let by = groundY - 45; by < groundY; by += 9) {
        px(ctx, cx + 20, by, 68, 1, '#8c3e18');
      }
      // Portcullis gate & torches
      px(ctx, cx + 41, groundY - 30, 26, 30, '#6e3717');
      px(ctx, cx + 43, groundY - 28, 22, 28, '#1a1624');
      for (let gx = cx + 46; gx < cx + 63; gx += 4) px(ctx, gx, groundY - 28, 2, 28, '#64748b');
      px(ctx, cx + 43, groundY - 16, 22, 2, '#64748b');
      px(ctx, cx + 33, groundY - 22, 4, 8, '#54351e');
      px(ctx, cx + 32, groundY - 29, 6, 7, '#f97316');
      px(ctx, cx + 34, groundY - 28, 2, 4, '#fde047');
      px(ctx, cx + 71, groundY - 22, 4, 8, '#54351e');
      px(ctx, cx + 70, groundY - 29, 6, 7, '#f97316');
      px(ctx, cx + 72, groundY - 28, 2, 4, '#fde047');
      // Windows & black boss banner
      px(ctx, cx + 8, groundY - 46, 5, 11, '#1a1624');
      px(ctx, cx + 95, groundY - 46, 5, 11, '#1a1624');
      px(ctx, cx + 37, groundY - 78, 7, 10, '#1a1624');
      px(ctx, cx + 50, groundY - 78, 8, 10, '#1a1624');
      px(ctx, cx + 64, groundY - 78, 7, 10, '#1a1624');
      px(ctx, cx + 53, groundY - 117, 2, 16, '#94a3b8');
      px(ctx, cx + 55, groundY - 116, 13, 8, '#1e293b');
      return;
    }

    const cx = poleX + 46;
    px(ctx, cx - 1, groundY - 57, 66, 57, '#4d230d');
    px(ctx, cx + 9, groundY - 83, 46, 29, '#4d230d');
    px(ctx, cx, groundY - 56, 64, 56, '#c77c48');
    px(ctx, cx + 10, groundY - 82, 44, 28, '#c77c48');
    for (let i = 0; i < 4; i++) {
      px(ctx, cx + i * 16 + 1, groundY - 65, 12, 9, '#4d230d');
      px(ctx, cx + i * 16 + 2, groundY - 64, 10, 8, '#c77c48');
      px(ctx, cx + i * 16 + 2, groundY - 64, 10, 2, '#f2b182');
    }
    for (let i = 0; i < 3; i++) {
      px(ctx, cx + 11 + i * 15, groundY - 91, 12, 9, '#4d230d');
      px(ctx, cx + 12 + i * 15, groundY - 90, 10, 8, '#c77c48');
      px(ctx, cx + 12 + i * 15, groundY - 90, 10, 2, '#f2b182');
    }
    for (let by = groundY - 50; by < groundY; by += 10) {
      px(ctx, cx, by, 64, 1, '#8c4c22');
    }
    // Arched door + trim
    px(ctx, cx + 21, groundY - 29, 22, 29, '#6e3717');
    px(ctx, cx + 22, groundY - 28, 20, 28, '#1a1624');
    px(ctx, cx + 25, groundY - 32, 14, 6, '#1a1624');
    // Upper windows
    px(ctx, cx + 18, groundY - 72, 8, 10, '#1a1624');
    px(ctx, cx + 38, groundY - 72, 8, 10, '#1a1624');
    // Rooftop pennant
    px(ctx, cx + 31, groundY - 104, 2, 14, '#e2e8f0');
    px(ctx, cx + 33, groundY - 103, 10, 6, '#e63946');
  }

  /**
   * Draw cartoon puffy green comic fart cloud!
   */
  function drawFartCloud(ctx, cloud, time) {
    const u = Math.max(0, Math.min(1, 1 - cloud.life / cloud.maxLife));
    const s = 0.55 + Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 0.65;
    const alpha = u > 0.65 ? Math.max(0, (1 - u) / 0.35) : 0.95;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(cloud.x), Math.round(cloud.y));
    ctx.scale(s, s);

    px(ctx, -9, -5, 18, 10, '#1d420c');
    px(ctx, -6, -8, 12, 15, '#1d420c');
    px(ctx, -11, -3, 6, 7, '#1d420c');
    px(ctx, 5, -4, 6, 8, '#1d420c');

    px(ctx, -8, -4, 16, 8, '#7ae82e');
    px(ctx, -5, -7, 10, 13, '#7ae82e');
    px(ctx, -10, -2, 5, 5, '#7ae82e');
    px(ctx, 5, -3, 5, 6, '#7ae82e');

    px(ctx, -6, 2, 12, 3, '#48a116');
    px(ctx, -9, 1, 4, 2, '#48a116');
    px(ctx, 5, 1, 4, 2, '#48a116');

    px(ctx, -4, -6, 6, 3, '#c8ff6b');
    px(ctx, -7, -3, 3, 2, '#c8ff6b');
    px(ctx, 3, -3, 3, 2, '#c8ff6b');

    for (let i = 0; i < 3; i++) {
      const sx = -5 + i * 5 + Math.round(Math.sin(time * 16 + i * 1.7) * 1.2);
      const sy = -10 - i % 2 * 2 - Math.round(u * 4);
      px(ctx, sx, sy, 1, 3, '#48a116');
      px(ctx, sx + 1, sy - 2, 1, 2, '#7ae82e');
    }

    ctx.restore();
  }

  /**
   * Draw floating Pizza Slice Mega-Fart launcher!
   */
  function drawPizzaSlice(ctx, item, time) {
    const x = Math.round(item.x);
    const y = Math.round(item.y + Math.sin(time * 5 + x * 0.1) * 2);
    // Subtle dark pixel outline around crust & wedge
    px(ctx, x, y - 1, 16, 5, '#4a2007');
    px(ctx, x + 1, y, 14, 4, '#b8621c');
    px(ctx, x + 2, y + 1, 12, 2, '#f2a444');
    px(ctx, x + 2, y + 3, 12, 3, '#ffe047');
    px(ctx, x + 3, y + 6, 10, 3, '#ffe047');
    px(ctx, x + 5, y + 9, 6, 3, '#ffd029');
    px(ctx, x + 6, y + 12, 4, 2, '#ffc11a');
    px(ctx, x + 7, y + 14, 2, 1, '#ffa812');
    px(ctx, x + 4, y + 4, 3, 3, '#d62839');
    px(ctx, x + 9, y + 5, 3, 3, '#d62839');
    px(ctx, x + 6, y + 8, 3, 3, '#d62839');
    if (Math.floor(time * 6) % 2 === 0) {
      px(ctx, x + 13, y - 2, 2, 2, '#ffffff');
    }
  }

  function drawWoodenGateHeader(ctx, gate, isOpen, time) {
    const gx = Math.round(gate.col * 16);
    const ly = Math.round(gate.lockRow * 16);
    const pulse = isOpen && (Math.floor(time * 4) % 2 === 0);

    // Lock block sitting on the gatehouse beam above the wooden gate
    px(ctx, gx, ly, 16, 16, '#3b1d08');
    px(ctx, gx + 1, ly + 1, 14, 14, isOpen ? '#15803d' : '#78350f');
    px(ctx, gx + 1, ly + 1, 14, 2, isOpen ? '#4ade80' : '#b45309');

    // Padlock icon (closed gold padlock vs open emerald check/latch)
    if (isOpen) {
      px(ctx, gx + 5, ly + 5, 6, 6, '#14532d');
      px(ctx, gx + 6, ly + 6, 4, 4, pulse ? '#fef08a' : '#86efac');
    } else {
      px(ctx, gx + 6, ly + 3, 4, 4, '#cbd5e1');
      px(ctx, gx + 7, ly + 4, 2, 3, '#78350f');
      px(ctx, gx + 5, ly + 7, 6, 6, '#f59e0b');
      px(ctx, gx + 7, ly + 9, 2, 3, '#451a03');
    }

    // Crisp PZ0 / PZ1 / PZ2 nameplate directly above lock block
    const lbl = gate.label || gate.id || 'PZ';
    const tw = Math.max(24, measurePixelText(lbl, 1) + 8);
    const bx = Math.round(gx + 8 - tw / 2);
    const by = ly - 13;
    px(ctx, bx - 1, by - 1, tw + 2, 12, '#0f172a');
    px(ctx, bx, by, tw, 10, isOpen ? '#166534' : '#7c2d12');
    drawPixelText(ctx, lbl, gx + 8, by + 5, {
      align: 'center',
      baseline: 'middle',
      scale: 1,
      color: isOpen ? '#bbf7d0' : '#fde047',
      shadow: '#090d1a'
    });
  }

  function drawPipeSign(ctx, sign, time) {
    const cx = Math.round(sign.col * 16 + 8);
    const groundY = Math.round((sign.row + 1) * 16);

    if (sign.icon === 'twoWay') {
      const boardW = 20;
      const boardH = 22;
      const bx = Math.round(cx - boardW / 2);
      const by = groundY - 30;
      const postH = groundY + 4 - (by + boardH);

      px(ctx, cx - 2, by + boardH, 4, postH, '#5c3012');
      px(ctx, cx - 1, by + boardH, 2, postH, '#8f4e22');

      px(ctx, bx, by, boardW, boardH, '#3b1d08');
      px(ctx, bx + 2, by + 2, boardW - 4, boardH - 4, '#1e293b');
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 2.5, by + 2.5, boardW - 5, boardH - 5);

      const pulse = Math.floor((time || 0) * 4) % 2 === 0;
      const col = pulse ? '#4ade80' : '#22c55e';
      const hi = pulse ? '#fef08a' : '#bbf7d0';
      // Up arrowhead
      px(ctx, cx - 1, by + 4, 2, 2, hi);
      px(ctx, cx - 3, by + 6, 6, 2, col);
      px(ctx, cx - 5, by + 8, 10, 1, col);
      // Connecting vertical shaft
      px(ctx, cx - 1, by + 8, 2, 6, hi);
      // Down arrowhead
      px(ctx, cx - 5, by + 13, 10, 1, col);
      px(ctx, cx - 3, by + 14, 6, 2, col);
      px(ctx, cx - 1, by + 16, 2, 2, hi);
      return;
    }

    if (sign.icon === 'skullDown') {
      const boardW = 24;
      const boardH = 22;
      const bx = Math.round(cx - boardW / 2);
      const by = groundY - 30;
      const postH = groundY + 4 - (by + boardH);

      // Post tucked behind ground tiles
      px(ctx, cx - 2, by + boardH, 4, postH, '#5c3012');
      px(ctx, cx - 1, by + boardH, 2, postH, '#8f4e22');

      // Wooden board
      px(ctx, bx, by, boardW, boardH, '#3b1d08');
      px(ctx, bx + 2, by + 2, boardW - 4, boardH - 4, '#8b5125');
      px(ctx, bx + 2, by + 2, boardW - 4, 2, '#b06c36');
      px(ctx, bx + 2, by + 8, boardW - 4, 1, '#5c3012');
      px(ctx, bx + 2, by + 14, boardW - 4, 1, '#5c3012');

      // Red pirate bandana + knot
      px(ctx, cx - 4, by + 4, 8, 2, '#dc2626');
      px(ctx, cx - 5, by + 5, 1, 2, '#991b1b');
      px(ctx, cx - 6, by + 6, 1, 1, '#dc2626');

      // Crisp pixel skull
      px(ctx, cx - 4, by + 6, 8, 5, '#fef9c3');
      px(ctx, cx - 3, by + 11, 6, 2, '#f5e6b8');
      px(ctx, cx - 3, by + 7, 2, 2, '#1f160f'); // Left eye
      px(ctx, cx + 1, by + 7, 2, 2, '#1f160f'); // Right eye
      px(ctx, cx - 1, by + 9, 2, 1, '#1f160f'); // Nose
      px(ctx, cx - 2, by + 12, 1, 1, '#5c3012'); // Teeth gap
      px(ctx, cx + 1, by + 12, 1, 1, '#5c3012'); // Teeth gap

      // Downward arrow
      px(ctx, cx - 1, by + 14, 2, 3, '#fef9c3');
      px(ctx, cx - 3, by + 16, 6, 1, '#fef9c3');
      px(ctx, cx - 2, by + 17, 4, 1, '#fef9c3');
      px(ctx, cx - 1, by + 18, 2, 1, '#fef9c3');
      return;
    }

    const label = String(sign.text || '');
    const tw = Math.max(24, measurePixelText(label, 1) + 10);
    const boardW = tw;
    const boardH = 15;
    const bx = Math.round(cx - boardW / 2);
    const by = groundY - 24;
    const postH = groundY + 4 - (by + boardH);

    px(ctx, cx - 2, by + boardH, 4, postH, '#5c3012');
    px(ctx, cx - 1, by + boardH, 2, postH, '#8f4e22');

    px(ctx, bx, by, boardW, boardH, '#3b1d08');
    px(ctx, bx + 2, by + 2, boardW - 4, boardH - 4, '#1e293b');
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 2.5, by + 2.5, boardW - 5, boardH - 5);

    drawPixelText(ctx, label, cx, by + 8, {
      align: 'center',
      baseline: 'middle',
      scale: 1,
      color: '#fde047',
      shadow: '#090d1a'
    });
  }

  function drawDecorProp(ctx, prop, time) {
    if (!prop) return;
    const h = prop.height || 56;
    const sway = Math.sin(time * 1.4 + (prop.x || 0) * 0.03) * 1.5;
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    if (prop.flipX) ctx.scale(-1, 1);

    if (prop.kind && prop.kind.startsWith('canopyHolder')) {
      ctx.restore();
      return;
    }
    if (prop.kind === 'torch') {
      const f = Math.floor((time * 8 + (prop.phase || 0)) % 3);
      px(ctx, -3, -18, 6, 18, '#5c3012');
      px(ctx, -5, -24, 10, 8, '#374151');
      px(ctx, -4, -33 - f * 2, 8, 10 + f * 2, '#ea580c');
      px(ctx, -2, -30 - f, 4, 7 + f, '#fde047');
    } else if (prop.kind === 'castleColumn') {
      px(ctx, -12, -h, 24, h, '#334155');
      px(ctx, -10, -h, 20, h, '#475569');
      px(ctx, -14, -h, 28, 12, '#64748b');
      px(ctx, -14, -10, 28, 10, '#64748b');
    } else if (prop.kind && prop.kind.startsWith('window')) {
      px(ctx, -13, -h, 26, h, '#b45309');
      px(ctx, -9, -h + 5, 18, h - 10, '#60a5fa');
      px(ctx, -7, -h + 8, 6, 5, '#e0f2fe');
      px(ctx, -15, -6, 30, 6, '#64748b');
    } else if (prop.kind && prop.kind.startsWith('armor')) {
      px(ctx, -9, -4, 18, 4, '#64748b');
      px(ctx, -6, -30, 12, 26, '#94a3b8');
      px(ctx, -5, -40, 10, 10, '#cbd5e1');
      px(ctx, -3, -36, 6, 2, '#0f172a');
      px(ctx, -4, -26, 8, 3, '#facc15');
    } else if (prop.kind && (prop.kind.startsWith('castleDoor') || prop.kind.startsWith('dungeonDoor'))) {
      const isDung = prop.kind.startsWith('dungeonDoor');
      px(ctx, -14, -h, 28, h, isDung ? '#374151' : '#b45309');
      px(ctx, -10, -h + 5, 20, h - 5, isDung ? '#111827' : '#78350f');
      if (isDung) {
        for (let bx = -8; bx <= 6; bx += 5) px(ctx, bx, -h + 5, 2, h - 5, '#6b7280');
      } else {
        px(ctx, 4, -h / 2, 3, 3, '#94a3b8');
      }
    } else if (prop.kind && prop.kind.startsWith('weapon')) {
      px(ctx, -16, -h, 4, h, '#78350f');
      px(ctx, 12, -h, 4, h, '#78350f');
      px(ctx, -16, -h * 0.72, 32, 4, '#92400e');
      px(ctx, -16, -h * 0.30, 32, 4, '#92400e');
      px(ctx, -10, -h * 0.92, 2, h * 0.68, '#cbd5e1');
      px(ctx, -1, -h * 0.96, 2, h * 0.72, '#cbd5e1');
      px(ctx, 8, -h * 0.88, 2, h * 0.64, '#cbd5e1');
    } else if (prop.kind === 'wispyCloud') {
      drawCloud(ctx, -20, -h * 0.55, h / 28);
    } else if (prop.kind === 'pirateShip') {
      // Retro 16-bit & Original modes keep the blocky plank ship + a classic skull mast!
      ctx.restore();
      const mh = 135;
      const mx = Math.round(prop.x);
      const my = Math.round(prop.mastBaseY || (31 * 16 + 2));
      ctx.save();
      ctx.translate(mx, my);
      px(ctx, -3, -mh, 6, mh, '#542d12');
      px(ctx, -2, -mh, 4, mh, '#995b2a');
      px(ctx, -18, -mh * 0.74, 36, 4, '#6b3b14');
      px(ctx, -11, -mh * 0.80, 22, 10, '#854c21');
      px(ctx, 0, -mh + 2, 18 + sway, 10, '#1f2433');
      px(ctx, 7 + sway, -mh + 5, 4, 4, '#ffffff');
    } else if (prop.kind === 'treeOak' || prop.kind === 'treeBirch' || prop.kind === 'treeWide' || prop.kind === 'treeApple' || prop.kind === 'treeTwin') {
      const isBirch = prop.kind === 'treeBirch';
      const isWide = prop.kind === 'treeWide';
      const isApple = prop.kind === 'treeApple';
      const isTwin = prop.kind === 'treeTwin';
      const tw = isBirch ? 8 : (isWide ? 14 : 11);
      const trunkH = h * (isBirch ? 0.56 : 0.44);
      const barkDark = isBirch ? '#7c6e5c' : '#4a2610';
      const barkMid = isBirch ? '#e6dec8' : '#7d4722';
      const barkLight = isBirch ? '#fff9eb' : '#a86737';
      px(ctx, -tw / 2, -trunkH, tw, trunkH, barkDark);
      px(ctx, -tw / 2 + 1, -trunkH, Math.max(2, tw - 2), trunkH, barkMid);
      px(ctx, -tw / 2 + 2, -trunkH, Math.max(1, Math.floor(tw / 3)), trunkH, barkLight);
      if (isBirch) {
        px(ctx, -2, -trunkH * 0.72, 4, 2, '#4a3f33');
        px(ctx, 0, -trunkH * 0.42, 4, 2, '#4a3f33');
        px(ctx, -3, -trunkH * 0.22, 3, 2, '#4a3f33');
      }
      if (isTwin) {
        px(ctx, tw * 0.4, -trunkH * 0.76, 7, trunkH * 0.76, barkDark);
        px(ctx, tw * 0.4 + 1, -trunkH * 0.76, 5, trunkH * 0.76, barkMid);
      }
      const cw = isWide ? h * 0.96 : (isBirch ? h * 0.48 : h * 0.70);
      const ch = isWide ? h * 0.56 : h * 0.60;
      const cy = -trunkH - ch * 0.35;
      const cx = sway * 0.6;
      px(ctx, cx - cw / 2, cy - ch * 0.35, cw, ch * 0.75, '#195424');
      px(ctx, cx - cw * 0.42, cy - ch * 0.52, cw * 0.84, ch * 0.85, '#2b8a3e');
      px(ctx, cx - cw * 0.32, cy - ch * 0.48, cw * 0.64, ch * 0.45, '#52c445');
      if (isTwin) {
        px(ctx, tw * 0.4 + 4 - cw * 0.28 + cx, cy + ch * 0.16, cw * 0.56, ch * 0.42, '#195424');
        px(ctx, tw * 0.4 + 4 - cw * 0.22 + cx, cy + ch * 0.12, cw * 0.44, ch * 0.34, '#3ea83a');
      }
      if (isApple) {
        px(ctx, cx - cw * 0.26, cy - ch * 0.10, 4, 4, '#dc2626');
        px(ctx, cx + cw * 0.16, cy - ch * 0.22, 4, 4, '#dc2626');
        px(ctx, cx + cw * 0.04, cy + ch * 0.08, 4, 4, '#ef4444');
        px(ctx, cx - cw * 0.12, cy - ch * 0.30, 3, 3, '#fbcfe8');
      }
    } else if (prop.kind === 'mastPirate' || prop.kind === 'mastSail') {
      const poleW = Math.max(4, Math.round(h * 0.06));
      px(ctx, -poleW / 2, -h, poleW, h, '#542d12');
      px(ctx, -poleW / 2 + 1, -h, Math.max(1, poleW - 2), h, '#995b2a');
      if (prop.kind === 'mastSail') {
        const sw = Math.round(h * 0.42);
        const sh = Math.round(h * 0.34);
        px(ctx, -sw / 2 + sway, -h * 0.78, sw, sh, '#d6ccb4');
        px(ctx, -sw / 2 + 2 + sway, -h * 0.78 + 2, sw - 4, sh - 4, '#fff8e6');
        px(ctx, 0, -h + 2, 16 + sway, 8, '#d62839');
      } else {
        px(ctx, -18, -h * 0.74, 36, 4, '#6b3b14');
        px(ctx, -11, -h * 0.80, 22, 10, '#854c21');
        px(ctx, 0, -h + 2, 18 + sway, 10, '#1f2433');
        px(ctx, 7 + sway, -h + 5, 4, 4, '#ffffff');
      }
    } else {
      // Palm tree pixel art
      const tw = 6;
      px(ctx, -tw / 2, -h * 0.78, tw, h * 0.78, '#542d12');
      px(ctx, -tw / 2 + 1, -h * 0.78, tw - 2, h * 0.78, '#a66530');
      const cx = sway;
      const cy = -h * 0.78;
      px(ctx, cx - 22, cy - 6, 44, 8, '#1b7a30');
      px(ctx, cx - 18, cy - 12, 36, 10, '#2db846');
      px(ctx, cx - 10, cy - 16, 20, 6, '#62e674');
      px(ctx, cx - 4, cy + 1, 4, 4, '#6e3f19');
      px(ctx, cx + 1, cy + 2, 4, 4, '#6e3f19');
    }
    ctx.restore();
  }

  function drawKraken(ctx, kraken, time) {
    if (!kraken) return;
    const phase = kraken.phase || 0;
    const sc = kraken.scale || 1;
    const h = 115 * sc;
    const wave = Math.sin(time * 3.5 + phase) * 8 * sc;
    const bob = Math.sin(time * 2.4 + phase) * 2.5;
    ctx.save();
    ctx.translate(kraken.x, kraken.y + bob);
    if (kraken.flipX) ctx.scale(-1, 1);
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const sy = -u * h;
      const sx = Math.sin(u * Math.PI * 1.1) * wave;
      const rad = Math.max(2, (7 - u * 4.5) * sc);
      px(ctx, sx - rad, sy - rad, rad * 2, rad * 2, '#5a2e7a');
      px(ctx, sx - rad + 1, sy - rad + 1, rad * 1.6, rad * 1.6, '#9352b8');
      if (i % 2 === 1) px(ctx, sx, sy, Math.max(1.5, rad * 0.5), Math.max(1.5, rad * 0.5), '#e3b5f5');
    }
    ctx.restore();
  }

  return {
    drawBackground,
    drawTile,
    drawDecorProp,
    drawKraken,
    drawWoodenGateHeader,
    drawPipeSign,
    drawRoadworksSign,
    drawPlayer,
    drawFartCloud,
    drawWaterpoloBall,
    drawComicAnt,
    drawEnemy,
    drawPickup,
    drawPizzaSlice,
    drawCoin,
    drawCheckpoint,
    drawFlagpoleAndCastle,
    drawPixelText,
    measurePixelText
  };
})();

window.Sprites = (function () {
  function activeTheme() {
    if (typeof window !== 'undefined' && window.GameOptions) {
      if (window.GameOptions.graphics === 'hd' && window.SpritesHD) {
        return window.SpritesHD;
      }
      if (window.GameOptions.graphics === 'original' && window.SpritesOriginal) {
        return window.SpritesOriginal;
      }
    }
    return window.Sprites16Bit;
  }

  return {
    drawBackground() { return activeTheme().drawBackground.apply(null, arguments); },
    drawTile() { return activeTheme().drawTile.apply(null, arguments); },
    drawDecorProp() { return (activeTheme().drawDecorProp || window.Sprites16Bit.drawDecorProp).apply(null, arguments); },
    drawKraken() { return (activeTheme().drawKraken || window.Sprites16Bit.drawKraken).apply(null, arguments); },
    drawWoodenGateHeader() { return (activeTheme().drawWoodenGateHeader || window.Sprites16Bit.drawWoodenGateHeader).apply(null, arguments); },
    drawPipeSign() { return (activeTheme().drawPipeSign || window.Sprites16Bit.drawPipeSign).apply(null, arguments); },
    drawRoadworksSign() { return activeTheme().drawRoadworksSign.apply(null, arguments); },
    drawPlayer() { return activeTheme().drawPlayer.apply(null, arguments); },
    drawFartCloud() { return activeTheme().drawFartCloud.apply(null, arguments); },
    drawWaterpoloBall() { return activeTheme().drawWaterpoloBall.apply(null, arguments); },
    drawComicAnt() { return activeTheme().drawComicAnt.apply(null, arguments); },
    drawEnemy() { return activeTheme().drawEnemy.apply(null, arguments); },
    drawPickup() { return activeTheme().drawPickup.apply(null, arguments); },
    drawPizzaSlice() { return activeTheme().drawPizzaSlice.apply(null, arguments); },
    drawCoin() { return activeTheme().drawCoin.apply(null, arguments); },
    drawCheckpoint() { return activeTheme().drawCheckpoint.apply(null, arguments); },
    drawFlagpoleAndCastle() { return activeTheme().drawFlagpoleAndCastle.apply(null, arguments); },
    drawPixelText() {
      const t = activeTheme();
      return (t && t.drawPixelText ? t : window.Sprites16Bit).drawPixelText.apply(null, arguments);
    },
    measurePixelText() {
      const t = activeTheme();
      return (t && t.measurePixelText ? t : window.Sprites16Bit).measurePixelText.apply(null, arguments);
    }
  };
})();
