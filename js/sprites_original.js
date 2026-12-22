/**
 * Original 16-bit SNES-style procedural pixel art renderer (pre-upgrade classic look).
 */
window.SpritesOriginal = (function () {
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawSkyCanopyLayer(ctx, camX, viewW, viewH, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#2a7df2');
    grad.addColorStop(0.58, '#87d2ff');
    grad.addColorStop(1, '#dcf6ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    const farClouds = -(camX * 0.12 + time * 8) % 190;
    for (let x = farClouds - 100; x < viewW + 140; x += 190) {
      drawCloud(ctx, x + 18, 28 + Math.sin(time * 0.7 + x) * 1.5, 1.15);
      drawCloud(ctx, x + 112, 68 + Math.cos(time * 0.6 + x) * 1.5, 0.85);
    }

    const nearClouds = -(camX * 0.24 + time * 14) % 240;
    for (let x = nearClouds - 120; x < viewW + 180; x += 240) {
      drawCloud(ctx, x + 40, 126 + Math.sin(time * 0.9 + x) * 2, 1.3);
    }

    const treeOffset = -(camX * 0.34) % 160;
    for (let x = treeOffset - 100; x < viewW + 160; x += 160) {
      drawTallHill(ctx, x, viewH - 18, 108, 62, '#2d9c47', '#4fd468', '#1f7533');
      drawTallHill(ctx, x + 78, viewH - 18, 86, 46, '#39b355', '#63e37a', '#26853c');
    }
  }

  function drawMeadowLayer(ctx, camX, viewW, viewH, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#3b88f5');
    grad.addColorStop(0.55, '#72c2ff');
    grad.addColorStop(1, '#c8f0ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    const cloudOffset = -(camX * 0.14) % 160;
    for (let x = cloudOffset - 80; x < viewW + 100; x += 160) {
      drawCloud(ctx, x + 20, 32 + Math.sin(time * 0.8 + x) * 1.5, 1.0);
      drawCloud(ctx, x + 98, 62 + Math.cos(time * 0.7 + x) * 1.5, 0.75);
    }

    const mtnOffset = -(camX * 0.22) % 220;
    for (let x = mtnOffset - 120; x < viewW + 220; x += 220) {
      drawTallHill(ctx, x, viewH - 32, 110, 95, '#59b59a', '#75d1b4', '#40947d');
      drawTallHill(ctx, x + 95, viewH - 32, 95, 72, '#62c4a6', '#82dfc2', '#48a186');
    }

    const hillOffset = -(camX * 0.38) % 180;
    for (let x = hillOffset - 100; x < viewW + 180; x += 180) {
      drawTallHill(ctx, x, viewH - 28, 96, 60, '#44b855', '#68db73', '#2e8f3e');
      drawTallHill(ctx, x + 82, viewH - 28, 72, 42, '#53cc61', '#7ef088', '#38a147');
    }

    const bushOffset = -(camX * 0.55) % 140;
    for (let x = bushOffset - 60; x < viewW + 140; x += 140) {
      drawBush(ctx, x + 20, viewH - 32);
    }
  }

  function drawAntBurrowLayer(ctx, camX, viewW, viewH, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#24140d');
    grad.addColorStop(0.55, '#3b2216');
    grad.addColorStop(1, '#542a16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    const glow = ctx.createLinearGradient(0, viewH - 76, 0, viewH);
    glow.addColorStop(0, 'rgba(255, 94, 26, 0)');
    glow.addColorStop(1, 'rgba(255, 94, 26, 0.24)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, viewH - 76, viewW, 76);

    const archOffset = -(camX * 0.28) % 160;
    for (let x = archOffset - 80; x < viewW + 160; x += 160) {
      px(ctx, x + 16, 18, 44, viewH - 42, '#2b1910');
      px(ctx, x + 20, 22, 36, viewH - 48, '#331d12');
      px(ctx, x + 76, 0, 4, 24, '#5c3822');
      px(ctx, x + 79, 20, 3, 14, '#472a18');
      px(ctx, x + 122, 0, 5, 32, '#5c3822');
      px(ctx, x + 126, 26, 3, 16, '#472a18');
      const twinkle = Math.floor(time * 3 + x) % 2 === 0;
      px(ctx, x + 98, 72, 3, 3, twinkle ? '#ff9f1c' : '#9c5216');
      px(ctx, x + 36, 118, 2, 2, '#734429');
    }
  }

  function drawCloudFloorLayer(ctx, camX, viewW, viewH, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, '#3693e8');
    grad.addColorStop(0.55, '#8bd1ff');
    grad.addColorStop(1, '#eef8ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    const cloudOffset = -(camX * 0.12 + time * 4) % 180;
    for (let x = cloudOffset - 80; x < viewW + 120; x += 180) {
      drawCloud(ctx, x + 18, 28, 1.1);
      drawCloud(ctx, x + 102, 64, 0.85);
    }
    const bankOff = -(camX * 0.22) % 120;
    for (let x = bankOff - 80; x < viewW + 140; x += 120) {
      drawTallHill(ctx, x, viewH + 6, 86, 52, '#e6f3ff', '#ffffff', '#b8d7f0');
    }
  }

  function drawSeaLayer(ctx, camX, viewW, viewH, time) {
    const horizon = Math.round(viewH * 0.56);
    const skyG = ctx.createLinearGradient(0, 0, 0, horizon);
    skyG.addColorStop(0, '#2c8ae0');
    skyG.addColorStop(1, '#dff5ff');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, viewW, horizon);

    const seaG = ctx.createLinearGradient(0, horizon, 0, viewH);
    seaG.addColorStop(0, '#2da8d8');
    seaG.addColorStop(1, '#0d4e7d');
    ctx.fillStyle = seaG;
    ctx.fillRect(0, horizon, viewW, viewH - horizon);

    const cloudOffset = -(camX * 0.12 + time * 4) % 200;
    for (let x = cloudOffset - 80; x < viewW + 120; x += 200) {
      drawCloud(ctx, x + 22, 30, 1.0);
    }
    px(ctx, 0, horizon - 1, viewW, 2, 'rgba(255,255,255,0.5)');
  }

  function drawThemeBg(ctx, theme, camX, viewW, viewH, time) {
    if (theme === 'castle_deck') {
      const g = ctx.createLinearGradient(0, 0, 0, viewH);
      g.addColorStop(0, '#3898e8'); g.addColorStop(1, '#dcefff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
      px(ctx, 0, viewH - 52, viewW, 52, '#9a4320');
      const off = ((camX * 1.0) % 32 + 32) % 32;
      for (let x = -off; x < viewW + 32; x += 32) {
        px(ctx, x, viewH - 68, 18, 18, '#b44d22');
        px(ctx, x, viewH - 68, 18, 4, '#64748b');
      }
    } else if (theme === 'castle_inside') {
      px(ctx, 0, 0, viewW, viewH, '#7c3219');
      const ox = ((camX * 1.0) % 32 + 32) % 32;
      for (let row = 0; row < Math.ceil(viewH / 16); row++) {
        for (let x = -ox - (row % 2) * 16; x < viewW + 32; x += 32) {
          px(ctx, x + 1, row * 16 + 1, 30, 14, '#a64b25');
        }
      }
    } else if (theme === 'castle_dungeon') {
      px(ctx, 0, 0, viewW, viewH, '#161b26');
      const ox = ((camX * 1.0) % 32 + 32) % 32;
      for (let row = 0; row < Math.ceil(viewH / 16); row++) {
        for (let x = -ox - (row % 2) * 16; x < viewW + 32; x += 32) {
          px(ctx, x + 1, row * 16 + 1, 30, 14, '#242c3c');
        }
      }
    } else if (theme === 'cloud') drawCloudFloorLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'sea') drawSeaLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'canopy') drawSkyCanopyLayer(ctx, camX, viewW, viewH, time);
    else if (theme === 'burrow') drawAntBurrowLayer(ctx, camX, viewW, viewH, time);
    else drawMeadowLayer(ctx, camX, viewW, viewH, time);
  }

  function drawBackground(ctx, camX, viewW, viewH, time, camY = 0, floorCount = 1, floorThemes = null) {
    const themes = Array.isArray(floorThemes) && floorThemes.length >= 3
      ? floorThemes
      : ['canopy', 'meadow', 'burrow'];
    if (floorCount <= 1) {
      drawThemeBg(ctx, themes[0] === 'canopy' && !floorThemes ? 'meadow' : themes[0], camX, viewW, viewH, time);
      return;
    }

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
    px(ctx, x + 6 * s, y, 24 * s, 10 * s, '#ffffff');
    px(ctx, x, y + 4 * s, 36 * s, 10 * s, '#ffffff');
    px(ctx, x + 3 * s, y + 11 * s, 30 * s, 4 * s, '#d8efff');
    px(ctx, x + 13 * s, y + 5 * s, 2 * s, 3 * s, '#5c94d4');
    px(ctx, x + 20 * s, y + 5 * s, 2 * s, 3 * s, '#5c94d4');
  }

  function drawTallHill(ctx, x, baseY, w, h, body, light, dark) {
    const r = w / 2;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x + r, baseY - h + r, r, Math.PI, 0);
    ctx.lineTo(x + w, baseY);
    ctx.lineTo(x, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(x + r - 3, baseY - h + r + 2, r * 0.72, Math.PI, 0);
    ctx.fill();

    px(ctx, x + r - 12, baseY - h * 0.45, 5, 9, dark);
    px(ctx, x + r + 7, baseY - h * 0.35, 5, 9, dark);
  }

  function drawBush(ctx, x, baseY) {
    px(ctx, x + 4, baseY - 12, 20, 12, '#2ea843');
    px(ctx, x, baseY - 8, 28, 8, '#2ea843');
    px(ctx, x + 6, baseY - 10, 14, 5, '#59d96b');
    px(ctx, x + 9, baseY - 5, 3, 3, '#ffe46b');
    px(ctx, x + 18, baseY - 6, 3, 3, '#ff6b8b');
  }

  function drawTile(ctx, type, x, y, time, bumpY = 0, meta = null) {
    const ty = y + bumpY;
    if (type === 'b' || type === 'r' || type === 'z') {
      px(ctx, x, ty, 16, 16, '#8f3a18');
      px(ctx, x + 1, ty + 1, 14, 6, '#c85a2b');
      px(ctx, x + 1, ty + 9, 6, 6, '#c85a2b');
      px(ctx, x + 9, ty + 9, 6, 6, '#b84c20');
      if (type === 'r' || type === 'z') px(ctx, x, ty, 16, 4, '#64748b');
    } else if (type === 'd' || type === 'e' || type === 'f') {
      px(ctx, x, ty, 16, 16, '#1f2937');
      px(ctx, x + 1, ty + 1, 14, 6, '#374151');
      px(ctx, x + 1, ty + 9, 6, 6, '#374151');
      px(ctx, x + 9, ty + 9, 6, 6, '#2d3748');
      if (type === 'e' || type === 'f') px(ctx, x, ty, 16, 4, '#6b7280');
    } else if (type === 'j' || type === 'm' || type === 'u') {
      px(ctx, x, ty, 16, 16, '#475569');
      px(ctx, x + 1, ty + 1, 6, 6, '#64748b');
      px(ctx, x + 9, ty + 9, 6, 6, '#64748b');
    } else if (type === 'G') {
      px(ctx, x, ty, 16, 16, '#b86f38');
      px(ctx, x + 1, ty + 6, 6, 5, '#9c5a28');
      px(ctx, x + 9, ty + 10, 6, 5, '#9c5a28');
      px(ctx, x + 2, ty + 12, 3, 2, '#d48c50');
      px(ctx, x, ty, 16, 5, '#38c74b');
      px(ctx, x, ty, 16, 2, '#7bf075');
      px(ctx, x + 2, ty + 5, 4, 2, '#249435');
      px(ctx, x + 10, ty + 5, 4, 2, '#249435');
    } else if (type === 'D') {
      px(ctx, x, ty, 16, 16, '#a8602c');
      px(ctx, x + 1, ty + 1, 6, 6, '#8f4d1f');
      px(ctx, x + 9, ty + 8, 6, 6, '#8f4d1f');
      px(ctx, x + 9, ty + 2, 4, 3, '#c47a43');
      px(ctx, x + 2, ty + 10, 4, 3, '#c47a43');
    } else if (type === 'B') {
      px(ctx, x, ty, 16, 16, '#8c3b14');
      px(ctx, x + 1, ty + 1, 6, 6, '#d96b27');
      px(ctx, x + 8, ty + 1, 7, 6, '#d96b27');
      px(ctx, x + 1, ty + 1, 6, 1, '#f59c56');
      px(ctx, x + 8, ty + 1, 7, 1, '#f59c56');
      px(ctx, x + 1, ty + 9, 3, 6, '#d96b27');
      px(ctx, x + 5, ty + 9, 7, 6, '#d96b27');
      px(ctx, x + 13, ty + 9, 2, 6, '#d96b27');
      px(ctx, x + 5, ty + 9, 7, 1, '#f59c56');
    } else if (type === 'C') {
      px(ctx, x, ty, 16, 16, '#4d5366');
      px(ctx, x + 1, ty + 1, 14, 14, '#79829c');
      px(ctx, x + 1, ty + 1, 14, 2, '#a3adc7');
      px(ctx, x + 4, ty + 2, 2, 4, '#262936');
      px(ctx, x + 6, ty + 5, 4, 2, '#262936');
      px(ctx, x + 9, ty + 7, 2, 5, '#262936');
      px(ctx, x + 5, ty + 10, 4, 2, '#ffe066');
    } else if (type === 'c') {
      px(ctx, x, ty, 16, 16, '#383d4d');
      px(ctx, x + 1, ty + 1, 14, 14, '#666f87');
      px(ctx, x + 1, ty + 1, 14, 2, '#8b95b0');
      px(ctx, x + 3, ty + 1, 3, 5, '#191b24');
      px(ctx, x + 5, ty + 5, 6, 3, '#191b24');
      px(ctx, x + 9, ty + 7, 3, 7, '#191b24');
      px(ctx, x + 2, ty + 9, 5, 2, '#191b24');
      px(ctx, x + 11, ty + 3, 3, 3, '#191b24');
      px(ctx, x + 4, ty + 3, 1, 3, '#ffe066');
      px(ctx, x + 6, ty + 6, 4, 1, '#ff9f1c');
      px(ctx, x + 10, ty + 9, 1, 4, '#ffe066');
      px(ctx, x + 4, ty + 10, 3, 1, '#ffe066');
    } else if (type === '?' || type === 'P' || type === 'S') {
      const shimmer = Math.floor(time * 6) % 4;
      const body = shimmer === 0 ? '#ffe047' : shimmer === 1 ? '#ffc929' : '#f5a618';
      px(ctx, x, ty, 16, 16, '#7a3e00');
      px(ctx, x + 1, ty + 1, 14, 14, body);
      px(ctx, x + 1, ty + 1, 14, 2, '#fff5a8');
      px(ctx, x + 2, ty + 2, 1, 1, '#7a3e00');
      px(ctx, x + 13, ty + 2, 1, 1, '#7a3e00');
      px(ctx, x + 2, ty + 13, 1, 1, '#7a3e00');
      px(ctx, x + 13, ty + 13, 1, 1, '#7a3e00');
      px(ctx, x + 5, ty + 3, 6, 2, '#7a3e00');
      px(ctx, x + 9, ty + 5, 2, 3, '#7a3e00');
      px(ctx, x + 7, ty + 7, 3, 2, '#7a3e00');
      px(ctx, x + 7, ty + 9, 2, 2, '#7a3e00');
      px(ctx, x + 7, ty + 12, 2, 2, '#7a3e00');
      px(ctx, x + 5, ty + 3, 5, 1, '#ffffff');
      px(ctx, x + 7, ty + 12, 1, 1, '#ffffff');
    } else if (type === 'U') {
      px(ctx, x, ty, 16, 16, '#4a3525');
      px(ctx, x + 1, ty + 1, 14, 14, '#8c694c');
      px(ctx, x + 2, ty + 2, 1, 1, '#4a3525');
      px(ctx, x + 13, ty + 2, 1, 1, '#4a3525');
      px(ctx, x + 2, ty + 13, 1, 1, '#4a3525');
      px(ctx, x + 13, ty + 13, 1, 1, '#4a3525');
    } else if (type === 'H') {
      px(ctx, x, ty, 16, 16, '#384666');
      px(ctx, x + 1, ty + 1, 14, 14, '#6d82b0');
      px(ctx, x + 1, ty + 1, 14, 2, '#a3b8e6');
      px(ctx, x + 1, ty + 1, 2, 14, '#92a8d9');
      px(ctx, x + 4, ty + 4, 8, 8, '#5a6e99');
    } else if (type === 'L') {
      const h = (meta && meta.tuckBottom) ? 21 : 16;
      px(ctx, x + 1, ty, 15, h, '#146b24');
      px(ctx, x + 2, ty, 14, h, '#28b842');
      px(ctx, x + 4, ty, 4, h, '#7bf075');
      px(ctx, x + 13, ty, 3, h, '#1c8c30');
    } else if (type === 'R') {
      const h = (meta && meta.tuckBottom) ? 21 : 16;
      px(ctx, x, ty, 15, h, '#146b24');
      px(ctx, x, ty, 14, h, '#28b842');
      px(ctx, x + 8, ty, 4, h, '#1c8c30');
      px(ctx, x + 12, ty, 2, h, '#11591e');
    } else if (type === '[') {
      px(ctx, x, ty, 16, 16, '#11591e');
      px(ctx, x + 1, ty + 1, 15, 13, '#2ec74a');
      px(ctx, x + 3, ty + 1, 4, 13, '#88fa82');
      px(ctx, x + 1, ty + 14, 15, 2, '#146b24');
    } else if (type === ']') {
      px(ctx, x, ty, 16, 16, '#11591e');
      px(ctx, x, ty + 1, 15, 13, '#2ec74a');
      px(ctx, x + 9, ty + 1, 4, 13, '#1c8c30');
      px(ctx, x, ty + 14, 15, 2, '#146b24');
    } else if (type === '=') {
      px(ctx, x, ty, 16, 7, '#6b3b14');
      px(ctx, x + 1, ty + 1, 14, 4, '#e39b4b');
      px(ctx, x + 1, ty + 1, 14, 1, '#ffd085');
    } else if (type === 'K') {
      px(ctx, x + 2, ty, 12, 16, '#42200a');
      px(ctx, x + 3, ty, 4, 16, '#9c5625');
      px(ctx, x + 9, ty, 4, 16, '#9c5625');
      px(ctx, x + 1, ty + 6, 14, 4, '#6b3612');
      px(ctx, x + 3, ty + 7, 2, 1, '#cbd5e1');
      px(ctx, x + 11, ty + 7, 2, 1, '#cbd5e1');
    } else if (type === '^') {
      px(ctx, x + 2, ty + 10, 12, 6, '#d9d9e8');
      px(ctx, x + 4, ty + 11, 8, 2, '#8b95b0');
      px(ctx, x + 1, ty + 5, 14, 5, '#e63946');
      px(ctx, x + 2, ty + 5, 12, 2, '#ff7582');
      px(ctx, x + 4, ty + 6, 3, 2, '#ffffff');
      px(ctx, x + 10, ty + 6, 2, 2, '#ffffff');
    } else if (type === 'T') {
      px(ctx, x, ty + 2, 16, 14, '#248f38');
      px(ctx, x, ty, 16, 6, '#38c74b');
      px(ctx, x + 1, ty, 6, 4, '#7bf075');
      px(ctx, x + 9, ty + 1, 6, 4, '#6de368');
      px(ctx, x + 3, ty + 7, 5, 4, '#1b6e2b');
      px(ctx, x + 10, ty + 10, 4, 4, '#38c74b');
    } else if (type === 't') {
      px(ctx, x, ty, 16, 16, '#1b6e2b');
      px(ctx, x + 2, ty + 2, 5, 5, '#248f38');
      px(ctx, x + 9, ty + 8, 5, 5, '#248f38');
      px(ctx, x + 4, ty + 11, 4, 3, '#135220');
    } else if (type === 'A') {
      px(ctx, x, ty, 16, 16, '#703d22');
      px(ctx, x, ty, 16, 4, '#a65c32');
      px(ctx, x, ty, 16, 2, '#c97848');
      px(ctx, x + 2, ty + 6, 5, 4, '#542c17');
      px(ctx, x + 10, ty + 9, 5, 4, '#542c17');
      px(ctx, x + 9, ty + 5, 3, 2, '#8c4c29');
    } else if (type === 'a') {
      px(ctx, x, ty, 16, 16, '#542c17');
      px(ctx, x + 1, ty + 2, 6, 5, '#402010');
      px(ctx, x + 9, ty + 9, 6, 5, '#402010');
      px(ctx, x + 10, ty + 3, 3, 2, '#703d22');
    } else if (type === 'W') {
      const wave = Math.floor(time * 7 + x * 0.25) % 4;
      px(ctx, x, ty + 3, 16, 13, '#1877d6');
      px(ctx, x, ty + 2 + (wave === 1 ? -1 : 0), 8, 3, '#45a8ff');
      px(ctx, x + 8, ty + 2 + (wave === 3 ? -1 : 0), 8, 3, '#45a8ff');
      px(ctx, x + (wave * 3) % 12, ty + 3, 4, 1, '#c4ebff');
      px(ctx, x + 3, ty + 9, 5, 2, '#2d8ef0');
    } else if (type === 'w') {
      px(ctx, x, ty, 16, 16, '#1462b8');
      px(ctx, x + 2, ty + 4, 5, 2, '#1f79db');
      px(ctx, x + 9, ty + 11, 5, 2, '#1f79db');
    } else if (type === 'V') {
      const bub = Math.floor(time * 8 + x * 0.3) % 4;
      px(ctx, x, ty + 3, 16, 13, '#d9380f');
      px(ctx, x, ty + 2 + (bub === 0 ? -1 : 0), 8, 3, '#ff7b1c');
      px(ctx, x + 8, ty + 2 + (bub === 2 ? -1 : 0), 8, 3, '#ff7b1c');
      px(ctx, x + (bub * 4) % 12, ty + 2, 4, 2, '#ffe047');
      px(ctx, x + 4, ty + 9, 4, 3, '#ff9f1c');
    } else if (type === 'v') {
      px(ctx, x, ty, 16, 16, '#bf2908');
      px(ctx, x + 2, ty + 4, 5, 3, '#eb4c14');
      px(ctx, x + 9, ty + 10, 4, 3, '#ff7b1c');
    } else if (type === 'O') {
      px(ctx, x, ty + 2, 16, 14, '#a8cceb');
      px(ctx, x, ty, 16, 12, '#eef8ff');
      px(ctx, x + 2, ty + 1, 10, 4, '#ffffff');
    } else if (type === 'o') {
      px(ctx, x, ty, 16, 16, '#c7e1f5');
      px(ctx, x + 2, ty + 3, 6, 5, '#e8f5ff');
      px(ctx, x + 8, ty + 9, 6, 5, '#e8f5ff');
    } else if (type === 'N') {
      px(ctx, x, ty, 16, 16, '#b8853f');
      px(ctx, x, ty, 16, 8, '#f0c86e');
      px(ctx, x, ty, 16, 2, '#ffe89c');
      px(ctx, x + 4, ty + 11, 4, 2, '#8c5e27');
    } else if (type === 'n') {
      px(ctx, x, ty, 16, 16, '#c79348');
      px(ctx, x + 3, ty + 4, 4, 3, '#a87431');
      px(ctx, x + 9, ty + 10, 4, 3, '#dba95c');
    } else if (type === 'X' || type === 'x') {
      px(ctx, x, ty, 16, 16, '#3d200b');
      px(ctx, x + 1, ty + 1, 14, 6, '#9e612e');
      px(ctx, x + 1, ty + 9, 14, 6, '#875024');
    }
  }

  function drawRoadworksSign(ctx, x, y, label, direction, time) {
    px(ctx, x + 14, y - 16, 4, 32, '#5c3416');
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
    const spr = (typeof window !== 'undefined' && (window.Sprites16Bit || window.Sprites)) || null;
    if (spr && spr.drawPixelText && spr.measurePixelText) {
      const tw = spr.measurePixelText(text, 1) + 8;
      px(ctx, x + 16 - tw / 2, y - 51, tw, 11, 'rgba(18, 22, 36, 0.88)');
      spr.drawPixelText(ctx, text, x + 16, y - 49, {
        align: 'center',
        baseline: 'top',
        color: '#ffe46b',
        shadow: '#101422'
      });
    } else {
      ctx.save();
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(text).width + 8;
      px(ctx, x + 16 - tw / 2, y - 50, tw, 10, 'rgba(18, 22, 36, 0.85)');
      ctx.fillStyle = '#ffe46b';
      ctx.fillText(text, x + 16, y - 43);
      ctx.restore();
    }
  }

  function drawCone(ctx, x, y) {
    px(ctx, x, y + 8, 10, 2, '#ff6b1a');
    px(ctx, x + 2, y + 4, 6, 4, '#ff6b1a');
    px(ctx, x + 3, y + 5, 4, 2, '#ffffff');
    px(ctx, x + 3, y + 1, 4, 3, '#ff6b1a');
    px(ctx, x + 4, y, 2, 1, '#ff9f43');
  }

  function drawPlayer(ctx, p, charCfg, time) {
    if ((p.invulnTimer || 0) > 0 && Math.floor(time * 20) % 2 === 0) return;

    const pal = charCfg.palette;
    const isPowered = (p.power || 0) === 2;
    const isBig = (p.power || 0) >= 1;
    const isStar = (p.starTimer || 0) > 0;

    const starColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b565f7'];
    const starCol = starColors[Math.floor(time * 18) % starColors.length];

    const cap = isStar ? starCol : (isPowered ? pal.powerCap : pal.cap);
    const capDark = isStar ? '#ffffff' : (isPowered ? pal.powerCapDark : pal.capDark);
    const shirt = isStar ? '#ffffff' : (isPowered ? pal.powerShirt : pal.shirt);
    const overalls = isStar ? starCol : (isPowered ? pal.powerOveralls : pal.overalls);
    const accent = isPowered ? pal.powerAccent : pal.accent;

    ctx.save();
    const cx = Math.round(p.x + p.w / 2);
    const bottomY = Math.round(p.y + p.h);
    ctx.translate(cx, bottomY);
    if ((p.facing || 1) < 0) ctx.scale(-1, 1);

    const isClimbing = !!p.climbState;
    const climbT = isClimbing ? (p.climbState.progress || 0) : 0;
    const punchTimer = p.punchTimer || 0;
    const isPunching = punchTimer > 0;
    const punchU = isPunching ? Math.max(0, Math.min(1, 1 - punchTimer / (p.punchDuration || 0.20))) : 0;
    const doubleJumpSpin = p.doubleJumpSpin || 0;

    if (isClimbing) {
      ctx.rotate(climbT < 0.5 ? -0.10 : 0.22);
    } else if ((p.dashTimer || 0) > 0) {
      ctx.rotate(0.14);
    } else if (isPunching) {
      ctx.rotate(punchU < 0.22 ? -0.10 : 0.14);
    } else if (doubleJumpSpin > 0) {
      ctx.translate(0, -p.h / 2);
      ctx.rotate((1 - doubleJumpSpin / 0.25) * Math.PI * 2);
      ctx.translate(0, p.h / 2);
    }

    const walkFrame = !isClimbing && !isPunching && !p.crouching && p.onGround && Math.abs(p.vx || 0) > 12 ? Math.floor(time * 12) % 3 : 0;
    const hScale = isBig ? 1 : 0;

    if (isPowered && charCfg.powerupKey === 'antHero') {
      const wave = Math.sin(time * 16) * 2;
      const capeTop = p.crouching ? -13 : (-17 - hScale * 5);
      px(ctx, -11, capeTop + wave * 0.5, 6, (p.crouching ? 8 : 10 + hScale * 3), '#ffe033');
      px(ctx, -10, capeTop + 1 + wave * 0.5, 4, (p.crouching ? 6 : 8 + hScale * 2), '#ff595e');
    }

    if (isClimbing && climbT < 0.5) {
      const kick = Math.floor(climbT * 10) % 2 === 0 ? 0 : 1;
      px(ctx, -7, -6 - kick, 5, 4, pal.shoes);
      px(ctx, 2, -6 - (1 - kick), 5, 4, pal.shoes);
    } else if (isClimbing) {
      px(ctx, -3, -5, 5, 4, pal.shoes);
      px(ctx, 2, -4, 5, 4, pal.shoes);
    } else if (p.crouching) {
      px(ctx, -6, -4, 5, 4, pal.shoes);
      px(ctx, 2, -4, 5, 4, pal.shoes);
    } else if (isPunching) {
      px(ctx, -7, -4, 5, 4, pal.shoes);
      px(ctx, 2, -4, 5, 4, pal.shoes);
    } else {
      const legL = !p.onGround ? -2 : (walkFrame === 1 ? -2 : walkFrame === 2 ? 2 : 0);
      const legR = !p.onGround ? 2 : (walkFrame === 1 ? 2 : walkFrame === 2 ? -2 : 0);
      px(ctx, -6 + legL, -4, 5, 4, pal.shoes);
      px(ctx, 1 + legR, -4, 5, 4, pal.shoes);
    }

    const bodyH = p.crouching ? 4 : (isBig ? 10 : 6);
    if (charCfg.noCap) {
      const pantsH = Math.ceil(bodyH * 0.55);
      const shirtTop = -4 - bodyH - 3;
      const shirtH = bodyH - pantsH + 4;
      px(ctx, -6, -4 - pantsH, 12, pantsH, overalls);
      px(ctx, -7, shirtTop, 14, shirtH, shirt);
      if (!p.crouching) {
        const mY = shirtTop + (isBig ? 2 : 1);
        px(ctx, -2, mY, 1, 3, accent);
        px(ctx, 2, mY, 1, 3, accent);
        px(ctx, -1, mY, 1, 2, accent);
        px(ctx, 1, mY, 1, 2, accent);
        px(ctx, 0, mY + 1, 1, 2, accent);
      }
    } else {
      px(ctx, -6, -4 - bodyH, 12, bodyH, overalls);
      px(ctx, -7, -4 - bodyH - 2, 14, 5, shirt);
      px(ctx, -4, -4 - bodyH - 1, 2, 4, overalls);
      px(ctx, 2, -4 - bodyH - 1, 2, 4, overalls);
      px(ctx, -4, -4 - bodyH + 2, 2, 2, accent);
      px(ctx, 2, -4 - bodyH + 2, 2, 2, accent);
    }

    if (isClimbing && climbT < 0.5) {
      const gripY = -18 - hScale * 5;
      px(ctx, 6, gripY, 3, 3, pal.skin);
      px(ctx, 2, gripY + 1, 3, 3, pal.skin);
      px(ctx, 9, gripY - 2, 2, 2, '#fff5a8');
      px(ctx, 7, gripY - 4, 1, 1, '#ffffff');
    } else if (isClimbing) {
      const pushY = -6 - hScale * 2;
      px(ctx, 4, pushY, 3, 3, pal.skin);
      px(ctx, -7, pushY, 3, 3, pal.skin);
    } else if (p.crouching) {
      px(ctx, 5, -6, 3, 3, pal.skin);
      px(ctx, -8, -6, 3, 3, pal.skin);
    } else if (isPunching) {
      px(ctx, -9, -9 - hScale * 3, 3, 3, pal.skin);
      if (punchU < 0.22) {
        px(ctx, 2, -10 - hScale * 4, 4, 4, '#1a1a24');
        px(ctx, 3, -9 - hScale * 4, 2, 2, pal.skin);
      } else {
        const ext = punchU < 0.72 ? 1 : 0.65;
        const armY = -11 - hScale * 4;
        if (isBig) {
          const fistX = Math.round(9 + ext * 3);
          px(ctx, 4, armY + 1, fistX - 4, 4, shirt);
          px(ctx, fistX, armY - 1, 8, 7, '#1a1a24');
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
          px(ctx, 4, armY + 1, fistX - 4, 3, shirt);
          px(ctx, fistX, armY, 6, 5, '#1a1a24');
          px(ctx, fistX + 1, armY + 1, 4, 3, pal.skin);
          px(ctx, fistX + 4, armY + 1, 1, 2, '#fff5d6');
          if (punchU <= 0.72) {
            px(ctx, fistX + 7, armY + 1, 2, 1, '#ffffff');
            px(ctx, fistX + 7, armY + 3, 2, 1, '#ffffff');
          }
        }
      }
    } else {
      const armY = !p.onGround ? -14 - hScale * 4 : -8 - hScale * 3;
      px(ctx, 6, armY, 3, 3, pal.skin);
      px(ctx, -8, -8 - hScale * 3, 3, 3, pal.skin);
    }

    const headY = -4 - bodyH - 10;
    px(ctx, -5, headY, 11, 9, pal.skin);
    px(ctx, -6, headY + 2, 3, 5, pal.hair);
    px(ctx, 4, headY + 4, 3, 2, pal.skinShade);
    px(ctx, 2, headY + 2, 2, 3, '#1a1a24');
    px(ctx, 2, headY + 2, 1, 1, '#ffffff');

    if (charCfg.noCap) {
      px(ctx, -6, headY - 3, 12, 4, pal.hair);
      px(ctx, -4, headY - 4, 8, 2, pal.hair);
      px(ctx, -1, headY, 2, 2, pal.hair);
      px(ctx, 2, headY, 2, 2, pal.hair);
      px(ctx, 5, headY, 1, 2, pal.hair);
    } else {
      px(ctx, -6, headY - 3, 12, 4, cap);
      px(ctx, -4, headY - 4, 9, 2, cap);
      px(ctx, 2, headY - 1, 6, 2, capDark);
    }

    if (isPowered && charCfg.powerupKey === 'waterpolo') {
      px(ctx, 0, headY - 2, 6, 2, '#ffe033');
      px(ctx, 1, headY - 2, 2, 2, '#99e9ff');
      px(ctx, 4, headY - 2, 2, 2, '#99e9ff');
    } else if (isPowered && charCfg.powerupKey === 'antHero') {
      px(ctx, -2, headY - 8, 1, 4, '#22222c');
      px(ctx, -3, headY - 9, 2, 2, '#ffe033');
      px(ctx, 3, headY - 8, 1, 4, '#22222c');
      px(ctx, 3, headY - 9, 2, 2, '#ffe033');
    }

    ctx.restore();
  }

  function drawWaterpoloBall(ctx, b, time) {
    const x = Math.round(b.x);
    const y = Math.round(b.y);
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

    px(ctx, -7, -7, 5, 5, '#b8252a');
    px(ctx, -3, -6, 4, 4, '#d9383e');
    px(ctx, 1, -8, 5, 5, '#e6454b');
    px(ctx, 3, -7, 2, 2, '#ffffff');
    px(ctx, 4, -7, 1, 1, '#1a1a24');
    px(ctx, 4, -11, 1, 3, '#241414');
    px(ctx, 5, -11, 2, 1, '#241414');
    const capeWave = step === 0 ? 0 : -1;
    px(ctx, -9, -9 + capeWave, 7, 3, '#ffe033');
    px(ctx, -10, -8 + capeWave, 3, 2, '#ff9f1c');

    ctx.restore();
  }

  function drawEnemy(ctx, e, time) {
    const x = Math.round(e.x);
    const y = Math.round(e.y);
    const frame = Math.floor(time * 7) % 2;

    if (e.squished) {
      px(ctx, x, y + e.h - 5, e.w, 5, '#8c4a1c');
      px(ctx, x + 2, y + e.h - 4, e.w - 4, 2, '#d4864a');
      return;
    }

    if (e.kind === 'stomper') {
      px(ctx, x + 3, y, 10, 4, '#a8521e');
      px(ctx, x + 1, y + 3, 14, 7, '#c46529');
      px(ctx, x + 3, y + 2, 4, 2, '#e38849');
      px(ctx, x + 3, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 10, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 4, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 10, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 3, y + 4, 4, 1, '#3b1d0a');
      px(ctx, x + 9, y + 4, 4, 1, '#3b1d0a');
      px(ctx, x + 4, y + 10, 8, 3, '#ffd9b3');
      px(ctx, x + (frame ? 1 : 2), y + 12, 5, 4, '#3b1d0a');
      px(ctx, x + (frame ? 10 : 9), y + 12, 5, 4, '#3b1d0a');
    } else if (e.kind === 'shell') {
      if (e.inShell) {
        px(ctx, x + 1, y + 3, 14, 11, '#1e8c3a');
        px(ctx, x + 3, y + 1, 10, 12, '#35c759');
        px(ctx, x + 4, y + 3, 8, 4, '#7bf088');
        px(ctx, x + 1, y + 12, 14, 3, '#ffe46b');
      } else {
        const dir = (e.vx || 0) >= 0 ? 1 : -1;
        px(ctx, x + 2, y + 3, 11, 10, '#2bb84d');
        px(ctx, x + 4, y + 4, 7, 5, '#6df085');
        px(ctx, x + 2, y + 11, 11, 2, '#ffe46b');
        const hx = dir > 0 ? x + 11 : x;
        px(ctx, hx, y, 5, 7, '#ffe066');
        px(ctx, hx + (dir > 0 ? 2 : 1), y + 2, 2, 2, '#1a1a24');
        px(ctx, x + 3 + frame, y + 13, 4, 3, '#ff9f1c');
        px(ctx, x + 9 - frame, y + 13, 4, 3, '#ff9f1c');
      }
    } else {
      px(ctx, x + 2, y + 2, 12, 11, '#8b46d9');
      px(ctx, x + 4, y + 1, 8, 4, '#b57cff');
      px(ctx, x + 4, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 9, y + 5, 3, 3, '#ffffff');
      px(ctx, x + 5, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 10, y + 6, 2, 2, '#1a1a24');
      px(ctx, x + 3, y + 13, 4, 3, '#ffe066');
      px(ctx, x + 9, y + 13, 4, 3, '#ffe066');
    }
  }

  function drawPickup(ctx, item, time) {
    const x = Math.round(item.x);
    const y = Math.round(item.y);

    if (item.kind === 'mushroom') {
      px(ctx, x + 3, y + 8, 10, 6, '#ffe6c7');
      px(ctx, x + 1, y + 1, 14, 8, '#e63946');
      px(ctx, x + 3, y, 10, 2, '#e63946');
      px(ctx, x + 3, y + 2, 3, 3, '#ffffff');
      px(ctx, x + 10, y + 2, 3, 3, '#ffffff');
      px(ctx, x + 5, y + 9, 2, 3, '#1a1a24');
      px(ctx, x + 9, y + 9, 2, 3, '#1a1a24');
    } else if (item.kind === 'waterpolo') {
      const bob = Math.sin(time * 8) * 1.5;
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
    px(ctx, x + ox, y + 2, w, 12, '#c97a00');
    px(ctx, x + ox + 1, y + 3, Math.max(1, w - 2), 10, '#ffe033');
    if (w >= 7) {
      px(ctx, x + ox + 2, y + 4, 2, 8, '#fff7ad');
    }
  }

  function drawCheckpoint(ctx, x, y, reached, time) {
    px(ctx, x + 6, y - 34, 3, 50, '#dfe6f5');
    px(ctx, x + 5, y - 36, 5, 4, '#ffe033');
    px(ctx, x + 2, y + 12, 11, 4, '#5a6e99');
    const wave = Math.sin(time * 8) * 1.5;
    const flagCol = reached ? '#2ec45c' : '#ff595e';
    px(ctx, x + 9, y - 32 + wave * 0.4, 14, 10, flagCol);
    px(ctx, x + 12, y - 30 + wave * 0.4, 8, 6, '#ffffff');
    px(ctx, x + 14, y - 29 + wave * 0.4, 4, 4, flagCol);
  }

  function drawFlagpoleAndCastle(ctx, poleX, groundY, flagDropY, castleStyle = 'normal') {
    px(ctx, poleX, groundY - 136, 4, 136, '#eef4ff');
    px(ctx, poleX + 3, groundY - 136, 1, 136, '#9cb0d9');
    px(ctx, poleX - 2, groundY - 142, 8, 8, '#ffe033');
    px(ctx, poleX - 6, groundY - 16, 16, 16, '#5a6e99');
    px(ctx, poleX - 5, groundY - 15, 14, 2, '#9cb4e6');

    const fy = groundY - 132 + flagDropY;
    px(ctx, poleX - 18, fy, 18, 12, '#2ec45c');
    px(ctx, poleX - 14, fy + 3, 8, 6, '#ffe033');

    if (castleStyle === 'boss') {
      const cx = poleX + 38;
      px(ctx, cx, groundY - 67, 20, 67, '#b85c28');
      px(ctx, cx + 88, groundY - 67, 20, 67, '#b85c28');
      px(ctx, cx + 20, groundY - 51, 68, 51, '#c96a30');
      px(ctx, cx + 28, groundY - 89, 52, 41, '#c96a30');
      px(ctx, cx - 2, groundY - 75, 24, 10, '#475569');
      px(ctx, cx + 86, groundY - 75, 24, 10, '#475569');
      px(ctx, cx + 24, groundY - 97, 60, 11, '#475569');
      px(ctx, cx + 43, groundY - 28, 22, 28, '#1a1624');
      px(ctx, cx + 32, groundY - 29, 6, 7, '#f97316');
      px(ctx, cx + 70, groundY - 29, 6, 7, '#f97316');
      px(ctx, cx + 53, groundY - 117, 2, 16, '#94a3b8');
      px(ctx, cx + 55, groundY - 116, 13, 8, '#1e293b');
      return;
    }

    const cx = poleX + 46;
    px(ctx, cx, groundY - 56, 64, 56, '#c77c48');
    px(ctx, cx + 10, groundY - 82, 44, 28, '#c77c48');
    for (let i = 0; i < 4; i++) {
      px(ctx, cx + i * 16 + 2, groundY - 64, 10, 8, '#c77c48');
      px(ctx, cx + i * 16 + 2, groundY - 64, 10, 2, '#f0a875');
    }
    for (let i = 0; i < 3; i++) {
      px(ctx, cx + 12 + i * 15, groundY - 90, 10, 8, '#c77c48');
      px(ctx, cx + 12 + i * 15, groundY - 90, 10, 2, '#f0a875');
    }
    for (let by = groundY - 50; by < groundY; by += 10) {
      px(ctx, cx, by, 64, 1, '#8c4c22');
    }
    px(ctx, cx + 22, groundY - 28, 20, 28, '#1a1624');
    px(ctx, cx + 25, groundY - 32, 14, 6, '#1a1624');
    px(ctx, cx + 18, groundY - 72, 8, 10, '#1a1624');
    px(ctx, cx + 38, groundY - 72, 8, 10, '#1a1624');
  }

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

  function drawPizzaSlice(ctx, item, time) {
    const x = Math.round(item.x);
    const y = Math.round(item.y + Math.sin(time * 5 + x * 0.1) * 2);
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

  function drawWoodenGateHeader(ctx, gate, isOpen) {
    const gx = Math.round(gate.col * 16);
    const ly = Math.round(gate.lockRow * 16);
    px(ctx, gx, ly, 16, 16, '#42200a');
    px(ctx, gx + 1, ly + 1, 14, 14, isOpen ? '#15803d' : '#78350f');
    px(ctx, gx + 5, ly + 5, 6, 6, isOpen ? '#86efac' : '#f59e0b');
    const lbl = gate.label || gate.id || 'PZ';
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gx - 5, ly - 13, 26, 11);
    ctx.fillStyle = isOpen ? '#166534' : '#7c2d12';
    ctx.fillRect(gx - 4, ly - 12, 24, 9);
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isOpen ? '#bbf7d0' : '#fde047';
    ctx.fillText(lbl, gx + 8, ly - 7);
    ctx.restore();
  }

  function drawPipeSign(ctx, sign, time) {
    const cx = Math.round(sign.col * 16 + 8);
    const groundY = Math.round((sign.row + 1) * 16);

    if (sign.icon === 'twoWay') {
      const boardW = 20;
      const boardH = 22;
      const bx = Math.round(cx - boardW / 2);
      const by = groundY - 30;
      px(ctx, cx - 2, by + boardH, 4, groundY + 4 - (by + boardH), '#5c3012');
      px(ctx, bx, by, boardW, boardH, '#3b1d08');
      px(ctx, bx + 2, by + 2, boardW - 4, boardH - 4, '#1e293b');
      const col = Math.floor((time || 0) * 4) % 2 === 0 ? '#4ade80' : '#22c55e';
      px(ctx, cx - 1, by + 4, 2, 2, '#fef08a');
      px(ctx, cx - 3, by + 6, 6, 2, col);
      px(ctx, cx - 5, by + 8, 10, 1, col);
      px(ctx, cx - 1, by + 8, 2, 6, '#fef08a');
      px(ctx, cx - 5, by + 13, 10, 1, col);
      px(ctx, cx - 3, by + 14, 6, 2, col);
      px(ctx, cx - 1, by + 16, 2, 2, '#fef08a');
      return;
    }

    if (sign.icon === 'skullDown') {
      const boardW = 24;
      const boardH = 22;
      const bx = Math.round(cx - boardW / 2);
      const by = groundY - 30;
      px(ctx, cx - 2, by + boardH, 4, groundY + 4 - (by + boardH), '#5c3012');
      px(ctx, bx, by, boardW, boardH, '#3b1d08');
      px(ctx, bx + 2, by + 2, boardW - 4, boardH - 4, '#8b5125');
      // Red bandana
      px(ctx, cx - 4, by + 4, 8, 2, '#dc2626');
      // Skull
      px(ctx, cx - 4, by + 6, 8, 5, '#fef9c3');
      px(ctx, cx - 3, by + 11, 6, 2, '#fef9c3');
      px(ctx, cx - 3, by + 7, 2, 2, '#1f160f');
      px(ctx, cx + 1, by + 7, 2, 2, '#1f160f');
      px(ctx, cx - 1, by + 9, 2, 1, '#1f160f');
      // Down arrow
      px(ctx, cx - 1, by + 14, 2, 3, '#fef9c3');
      px(ctx, cx - 3, by + 16, 6, 1, '#fef9c3');
      px(ctx, cx - 2, by + 17, 4, 1, '#fef9c3');
      px(ctx, cx - 1, by + 18, 2, 1, '#fef9c3');
      return;
    }

    const label = String(sign.text || '');
    const boardW = 28;
    const boardH = 15;
    const bx = Math.round(cx - boardW / 2);
    const by = groundY - 24;
    px(ctx, cx - 2, by + boardH, 4, groundY + 4 - (by + boardH), '#5c3012');
    px(ctx, bx, by, boardW, boardH, '#3b1d08');
    px(ctx, bx + 2, by + 2, boardW - 4, boardH - 4, '#1e293b');
    ctx.save();
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.fillText(label, cx, by + 8);
    ctx.restore();
  }

  return {
    drawBackground,
    drawTile,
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
    drawFlagpoleAndCastle
  };
})();
