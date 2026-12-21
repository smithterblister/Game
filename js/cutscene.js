(function () {
  'use strict';

  /**
   * Reusable PLC-style Function Block for storybook Cutscenes & Ending Slides.
   * Usage:
   *   window.CutscenePlayer.start([
   *     { imageSrc: 'assets/hd/cutscene_win.png', title: 'BÉLA IS SAVED!', subtitle: '...' }
   *   ], onDoneCallback);
   */
  const imgCache = Object.create(null);
  let active = false;
  let slides = [];
  let slideIdx = 0;
  let slideTimer = 0;
  let onDone = null;

  function loadCached(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imgCache[src]) return imgCache[src];
    const img = new Image();
    img.src = src;
    imgCache[src] = img;
    return img;
  }

  function preload(urls) {
    if (!Array.isArray(urls)) return;
    for (const u of urls) {
      if (u) loadCached(u);
    }
  }

  function start(slideList, callback) {
    slides = Array.isArray(slideList) && slideList.length > 0
      ? slideList
      : [{ title: 'VICTORY!', subtitle: 'THANKS FOR PLAYING!', kind: 'victory' }];
    slideIdx = 0;
    slideTimer = 0;
    onDone = typeof callback === 'function' ? callback : null;
    active = true;
    for (const s of slides) {
      if (s.imageSrc) loadCached(s.imageSrc);
    }
  }

  function isActive() {
    return active;
  }

  function finishAll() {
    active = false;
    const done = onDone;
    onDone = null;
    if (done) done();
  }

  function advance() {
    if (!active) return;
    slideIdx++;
    slideTimer = 0;
    if (slideIdx >= slides.length) {
      finishAll();
    }
  }

  function update(dt, inp) {
    if (!active) return;
    slideTimer += dt;
    const cur = slides[slideIdx];
    if (cur && cur.allowSkip && slideTimer >= 0.3 && inp && inp.backPressed) {
      finishAll();
      return;
    }
    if (slideTimer >= 0.55 && inp && (inp.confirmPressed || inp.jumpPressed)) {
      advance();
    }
  }

  function draw(ctx, viewW, viewH, time) {
    if (!active || !slides[slideIdx]) return;
    const slide = slides[slideIdx];
    const t = time || 0;
    const img = slide.imageSrc ? loadCached(slide.imageSrc) : null;

    // 1. Brick-TV Scoreboard Layout (Victory_2 / Defeat_2!)
    if (slide.layout === 'scoreboard' && img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.fillStyle = '#0b1020';
      ctx.fillRect(0, 0, viewW, viewH);
      const fade = Math.min(1, slideTimer / 0.28);
      ctx.globalAlpha = fade;
      const scale = Math.max(viewW / img.naturalWidth, viewH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (viewW - dw) / 2;
      const dy = (viewH - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.globalAlpha = 1;

      const hd = (typeof window !== 'undefined' && window.SpritesHD) ? window.SpritesHD : null;
      const spr = typeof window !== 'undefined' ? window.Sprites : null;

      // Chunky Lilita One banner in the open blue sky!
      if (slide.bannerTitle) {
        const isDefeat = slide.isDefeat;
        if (hd && hd.drawBannerText) {
          hd.drawBannerText(ctx, slide.bannerTitle, viewW / 2, dy + dh * 0.22, {
            size: 38,
            align: 'center',
            baseline: 'middle',
            topColor: isDefeat ? '#fecaca' : '#fff59d',
            botColor: isDefeat ? '#dc2626' : '#f59e0b',
            outline: '#2b1b17'
          });
        } else if (spr && spr.drawPixelText) {
          spr.drawPixelText(ctx, slide.bannerTitle, viewW / 2, dy + dh * 0.22, {
            align: 'center', baseline: 'middle', scale: 2.8, color: isDefeat ? '#f87171' : '#fde047', shadow: '#2b1b17'
          });
        }
      }

      // Live stats neatly centered inside the painted dark brick TV screen!
      const tvCx = dx + dw * 0.496;
      const tvTop = dy + dh * 0.625;
      const tvH = dh * 0.168;
      if (spr && spr.drawPixelText) {
        spr.drawPixelText(ctx, slide.tvHeader || '', tvCx, tvTop + tvH * 0.10, {
          align: 'center', baseline: 'middle', scale: 0.88, color: '#fde047', shadow: '#090d1a'
        });
        spr.drawPixelText(ctx, `SCORE: ${String(slide.score || 0).padStart(6, '0')}`, tvCx, tvTop + tvH * 0.37, {
          align: 'center', baseline: 'middle', scale: 0.98, color: '#ffffff', shadow: '#090d1a'
        });
        spr.drawPixelText(ctx, `COINS: ${String(slide.coins || 0).padStart(2, '0')}   •   ♥ x ${slide.lives || 0}`, tvCx, tvTop + tvH * 0.64, {
          align: 'center', baseline: 'middle', scale: 0.84, color: '#7dd3fc', shadow: '#090d1a'
        });
        const promptCol = Math.floor(t * 2.5) % 2 === 0 ? '#4ade80' : '#fef08a';
        spr.drawPixelText(ctx, slide.footer || 'PRESS A / SPACE', tvCx, tvTop + tvH * 0.90, {
          align: 'center', baseline: 'middle', scale: 0.74, color: promptCol, shadow: '#090d1a'
        });
      }
      ctx.restore();
      return;
    }

    // 2. Opening Story Layout (Story1..4 with warm Hungarian storybook caption bar!)
    if (slide.layout === 'story' && img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.fillStyle = '#0b1020';
      ctx.fillRect(0, 0, viewW, viewH);
      const fade = Math.min(1, slideTimer / 0.35);
      ctx.globalAlpha = fade;
      const scale = Math.max(viewW / img.naturalWidth, viewH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (viewW - dw) / 2, (viewH - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;

      const barH = 38;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.fillRect(0, viewH - barH, viewW, barH);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, viewH - barH, viewW, 2);

      const spr = typeof window !== 'undefined' ? window.Sprites : null;
      if (spr && spr.drawPixelText) {
        // Hungarian story caption
        spr.drawPixelText(ctx, slide.caption || '', viewW / 2 - 14, viewH - barH / 2 + 1, {
          align: 'center',
          baseline: 'middle',
          scale: 1.15,
          color: '#fffbeb',
          shadow: '#090d1a'
        });
        // Page indicator top-right inside bar
        spr.drawPixelText(ctx, `${slideIdx + 1}/${slides.length}`, viewW - 10, viewH - barH + 9, {
          align: 'right',
          baseline: 'middle',
          scale: 0.72,
          color: '#fde047',
          shadow: '#090d1a'
        });
        // Pulsing next arrow bottom-right
        const nextCol = Math.floor(t * 2.8) % 2 === 0 ? '#4ade80' : '#fef08a';
        spr.drawPixelText(ctx, 'A / SPACE ▶', viewW - 10, viewH - 10, {
          align: 'right',
          baseline: 'middle',
          scale: 0.70,
          color: nextCol,
          shadow: '#090d1a'
        });
        // Subtle skip hint top-right of screen
        if (slide.allowSkip) {
          spr.drawPixelText(ctx, 'ESC: KIHAGYÁS', viewW - 10, 10, {
            align: 'right',
            baseline: 'top',
            scale: 0.72,
            color: '#e2e8f0',
            shadow: '#090d1a'
          });
        }
      }
      ctx.restore();
      return;
    }

    // 3. Full-screen painted cutscene mode (Ending.jpeg + slim bottom ribbon!)
    if (slide.fullScreen && img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.fillStyle = '#0b1020';
      ctx.fillRect(0, 0, viewW, viewH);
      const fade = Math.min(1, slideTimer / 0.30);
      ctx.globalAlpha = fade;
      const scale = Math.max(viewW / img.naturalWidth, viewH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (viewW - dw) / 2, (viewH - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;

      // Slim dark translucent ribbon along the bottom edge
      const barH = 26;
      ctx.fillStyle = 'rgba(10, 15, 30, 0.80)';
      ctx.fillRect(0, viewH - barH, viewW, barH);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, viewH - barH, viewW, 1.5);

      const spr = typeof window !== 'undefined' ? window.Sprites : null;
      if (spr && spr.drawPixelText) {
        spr.drawPixelText(ctx, slide.barLeft || slide.title || '', 12, viewH - barH / 2, {
          align: 'left',
          baseline: 'middle',
          scale: 0.88,
          color: '#fef08a',
          shadow: '#090d1a'
        });
        const promptCol = Math.floor(t * 2.5) % 2 === 0 ? '#4ade80' : '#ffffff';
        spr.drawPixelText(ctx, slide.footer || 'PRESS A / SPACE', viewW - 12, viewH - barH / 2, {
          align: 'right',
          baseline: 'middle',
          scale: 0.82,
          color: promptCol,
          shadow: '#090d1a'
        });
      }
      ctx.restore();
      return;
    }

    ctx.save();
    // Royal storybook backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, viewH);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.55, '#312e81');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle floating golden celebration confetti
    const colors = ['#fde047', '#f472b6', '#4ade80', '#38bdf8', '#fb923c'];
    for (let i = 0; i < 24; i++) {
      const cx = (i * 53 + Math.sin(t * 1.4 + i) * 18) % viewW;
      const cy = ((t * (22 + (i % 5) * 6) + i * 29) % (viewH + 16)) - 8;
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.65;
      ctx.fillRect(cx, cy, 4, 4);
    }
    ctx.globalAlpha = 1;

    // Frame area
    const frameX = 44;
    const frameY = 30;
    const frameW = viewW - 88;
    const frameH = 148;
    ctx.fillStyle = '#0b1020';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.fillRect(frameX, frameY, frameW, frameH);
    ctx.strokeRect(frameX, frameY, frameW, frameH);

    if (img && img.complete && img.naturalWidth > 0) {
      const ratio = Math.min(frameW / img.naturalWidth, frameH / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      ctx.drawImage(img, frameX + (frameW - dw) / 2, frameY + (frameH - dh) / 2, dw, dh);
    } else {
      // Celebratory placeholder illustration until user's cutscene art is added!
      const cx = viewW / 2;
      const cy = frameY + frameH / 2 + 12;
      // Glowing sunrise arc
      ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy + 16, 56 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
      ctx.fill();

      // Celebratory Béla the Big Teddy Bear center stage (uses real HD sprites when loaded!)
      const bob = Math.abs(Math.sin(t * 4.5)) * 6;
      const hd = (typeof window !== 'undefined' && window.SpritesHD && window.SpritesHD.getAsset) ? window.SpritesHD : null;
      const belaKey = Math.floor(t * 1.6) % 2 === 0 ? 'bela_wave' : 'bela_hug';
      const belaImg = hd ? hd.getAsset(belaKey) : null;
      if (belaImg && belaImg.complete && belaImg.naturalWidth > 0) {
        const dh = 104;
        const dw = dh * (belaImg.naturalWidth / belaImg.naturalHeight);
        ctx.drawImage(belaImg, Math.round(cx - dw / 2), Math.round(cy + 34 - dh - bob), Math.round(dw), dh);
        ctx.restore();
        // Skip fallback vector bear below
        const spr = typeof window !== 'undefined' ? window.Sprites : null;
        if (spr && spr.drawPixelText) {
          spr.drawPixelText(ctx, slide.title || 'VICTORY!', viewW / 2, 192, { align: 'center', baseline: 'top', scale: 1.85, color: '#fde047', shadow: '#090d1a' });
          spr.drawPixelText(ctx, slide.subtitle || '', viewW / 2, 218, { align: 'center', baseline: 'top', scale: 1.0, color: '#e2e8f0', shadow: '#090d1a' });
          spr.drawPixelText(ctx, slide.footer || 'PRESS A / ENTER TO CONTINUE', viewW / 2, 244, { align: 'center', baseline: 'top', scale: 0.9, color: Math.floor(t * 2.5) % 2 === 0 ? '#4ade80' : '#fef08a', shadow: '#090d1a' });
        }
        return;
      }
      const y = cy + 28 - bob;
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.arc(cx - 16, y - 54, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 16, y - 54, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(cx - 16, y - 54, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 16, y - 54, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, y - 20, 19, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(cx, y - 18, 11, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.beginPath(); ctx.arc(cx, y - 44, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(cx, y - 40, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.arc(cx, y - 43, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx - 6, y - 48, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 6, y - 48, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cx - 8, y - 28, 16, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 2, y - 28, 4, 6);
    }

    // Text captions
    const spr = typeof window !== 'undefined' ? window.Sprites : null;
    if (spr && spr.drawPixelText) {
      spr.drawPixelText(ctx, slide.title || 'VICTORY!', viewW / 2, 192, {
        align: 'center',
        baseline: 'top',
        scale: 1.85,
        color: '#fde047',
        shadow: '#090d1a'
      });
      spr.drawPixelText(ctx, slide.subtitle || '', viewW / 2, 218, {
        align: 'center',
        baseline: 'top',
        scale: 1.0,
        color: '#e2e8f0',
        shadow: '#090d1a'
      });
      const promptCol = Math.floor(t * 2.5) % 2 === 0 ? '#4ade80' : '#fef08a';
      spr.drawPixelText(ctx, slide.footer || 'PRESS A / ENTER TO CONTINUE', viewW / 2, 244, {
        align: 'center',
        baseline: 'top',
        scale: 0.9,
        color: promptCol,
        shadow: '#090d1a'
      });
    }
    ctx.restore();
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.CutscenePlayer = {
    preload,
    start,
    isActive,
    advance,
    update,
    draw
  };
})();
