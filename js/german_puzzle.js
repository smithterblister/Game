/**
 * Reusable PLC-style Function Block for in-world German "DER / DIE / DAS" puzzles.
 * Uses the same interface as MathPuzzle so any level can drop one in easily.
 */
(function () {
  'use strict';

  const TILE = 16;
  const ARTICLES = ['der', 'die', 'das'];
  const ARTICLE_COLORS = {
    der: { hdAsset: 'math_blue',  border: '#1e3a8a', fill: '#2563eb', hi: '#60a5fa', rivet: '#172554', text: '#60a5fa', label: 'DER' },
    die: { hdAsset: 'math_red',   border: '#7f1d1d', fill: '#dc2626', hi: '#f87171', rivet: '#450a0a', text: '#f87171', label: 'DIE' },
    das: { hdAsset: 'math_green', border: '#14532d', fill: '#16a34a', hi: '#4ade80', rivet: '#052e16', text: '#4ade80', label: 'DAS' }
  };

  const FALLBACK_WORDS = [
    { id: 'der_hund',  article: 'der', word: 'Hund',  img: 'assets/hd/german/der_hund.png' },
    { id: 'die_katze', article: 'die', word: 'Katze', img: 'assets/hd/german/die_katze.png' },
    { id: 'das_haus',  article: 'das', word: 'Haus',  img: 'assets/hd/german/das_haus.png' }
  ];

  const imageCache = new Map();

  function getWordImage(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imageCache.has(src)) return imageCache.get(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    imageCache.set(src, img);
    return img;
  }

  function isReady(img) {
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffledIndices(count, avoidFirstIdx) {
    const deck = [];
    for (let i = 0; i < count; i++) deck.push(i);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    if (count > 1 && typeof avoidFirstIdx === 'number' && deck[deck.length - 1] === avoidFirstIdx) {
      // Deck is popped from the end, so avoid immediately repeating the previous word
      const swapWith = randInt(0, deck.length - 2);
      const tmp = deck[deck.length - 1];
      deck[deck.length - 1] = deck[swapWith];
      deck[swapWith] = tmp;
    }
    return deck;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function create(cfg, ctxApi) {
    const root = typeof window !== 'undefined' ? window : globalThis;
    const rawBank = (Array.isArray(cfg.wordBank) && cfg.wordBank.length > 0)
      ? cfg.wordBank
      : (Array.isArray(root.GermanWordBank) && root.GermanWordBank.length > 0)
        ? root.GermanWordBank
        : FALLBACK_WORDS;
    const wordBank = rawBank.slice();

    const saved = (ctxApi && ctxApi.savedState) ? ctxApi.savedState : null;
    const targetCount = Math.max(1, Number(cfg.targetCount) || 3);
    const blockCols = (cfg.blockCols || [0, 2, 4]).slice(0, 3);
    const alreadySolved = Boolean((ctxApi && ctxApi.isAlreadySolved) || (saved && saved.solved));
    const revealTiles = (cfg.revealTiles || []).map((rt) => ({
      col: rt.col,
      row: rt.row,
      tile: rt.tile || '='
    }));

    // Register solid bumpable article blocks ('M') in the level grid
    for (const col of blockCols) {
      ctxApi.setTileAt(col, cfg.blockRow, 'M');
    }

    // Hydrate solved tiles silently (no fireworks/score/1-UP) when already solved in this run
    if (alreadySolved) {
      for (const rt of revealTiles) {
        ctxApi.setTileAt(rt.col, rt.row, rt.tile);
      }
    }

    // Pre-warm images lazily for snappy icon swaps
    for (const entry of wordBank) {
      getWordImage(entry.img);
    }

    let deck = shuffledIndices(wordBank.length, null);
    let currentIdx = -1;

    function drawNextWord(avoidIdx) {
      if (deck.length === 0) {
        deck = shuffledIndices(wordBank.length, avoidIdx);
      }
      let nextIdx = deck.pop();
      if (wordBank.length > 1 && nextIdx === avoidIdx) {
        if (deck.length === 0) deck = shuffledIndices(wordBank.length, avoidIdx);
        nextIdx = deck.pop();
      }
      currentIdx = nextIdx;
      return wordBank[currentIdx];
    }

    let currentWord = drawNextWord(null);
    let lastSolvedWord = null;
    if (saved && saved.lastWord) {
      lastSolvedWord = wordBank.find((w) => w.id === saved.lastWord) || currentWord;
    } else if (alreadySolved) {
      lastSolvedWord = currentWord;
    }

    const fireworks = [];
    const sparks = [];
    const palette = ['#fde047', '#f97316', '#ef4444', '#38bdf8', '#4ade80', '#e879f9'];

    const instance = {
      cfg,
      solved: alreadySolved,
      streak: alreadySolved ? targetCount : 0,
      targetCount,
      currentWord,
      feedback: null,
      fireworks,
      sparks,

      getSaveState() {
        return {
          solved: instance.solved,
          type: 'german',
          lastWord: lastSolvedWord ? lastSolvedWord.id : null
        };
      },

      launchFireworks() {
        const minX = blockCols[0] * TILE;
        const maxX = (blockCols[blockCols.length - 1] + 1) * TILE;
        const baseY = cfg.blockRow * TILE - 4;
        for (let i = 0; i < 7; i++) {
          const frac = i / 6;
          const fx = minX + (maxX - minX) * frac + randInt(-12, 12);
          fireworks.push({
            x: fx,
            y: baseY,
            vx: randInt(-18, 18),
            vy: -randInt(135, 185),
            delay: i * 0.14,
            fuse: 0.42 + (i % 3) * 0.08,
            color: palette[i % palette.length],
            exploded: false
          });
        }
      },

      tryBumpBlock(c, r) {
        if (r !== cfg.blockRow) return false;
        const idx = blockCols.indexOf(c);
        if (idx === -1) return false;

        if (instance.solved || instance.feedback !== null) {
          ctxApi.sound?.bump?.();
          return true;
        }

        const bumped = ARTICLES[idx];
        const wordObj = instance.currentWord;
        const blockCx = c * TILE + 8;
        const blockTopY = r * TILE + 4;

        if (bumped === wordObj.article) {
          instance.streak += 1;
          lastSolvedWord = wordObj;
          ctxApi.spawnParticles?.(blockCx, blockTopY, '#4ade80', 6, 55);
          ctxApi.spawnParticles?.(blockCx, blockTopY, '#fde047', 4, 48);

          if (instance.streak >= targetCount) {
            instance.solved = true;
            instance.feedback = null;
            for (const rt of revealTiles) {
              ctxApi.setTileAt(rt.col, rt.row, rt.tile);
              ctxApi.spawnParticles?.(rt.col * TILE + 8, rt.row * TILE + 4, '#fde047', 6, 60);
            }

            ctxApi.grantScore?.(500);
            ctxApi.addPopup?.(
              blockCols[1] * TILE + 8,
              cfg.blockRow * TILE - 18,
              '+500 PRIMA!',
              '#fde047',
              true,
              '#1e3a8a'
            );

            if (cfg.rewardExtraLife !== false) {
              ctxApi.grantLife?.(1);
              ctxApi.addPopup?.(
                blockCols[2] * TILE + 8,
                cfg.blockRow * TILE - 34,
                '1-UP!',
                '#4ade80',
                true,
                '#14532d'
              );
            }

            ctxApi.sound?.puzzleSolved?.();
            instance.launchFireworks();
            ctxApi.onSolved?.(instance);
          } else {
            ctxApi.sound?.mathClick?.(instance.streak * 2 + 2);
            ctxApi.addPopup?.(
              blockCx,
              cfg.blockRow * TILE - 10,
              `${wordObj.article.toUpperCase()} ${wordObj.word.toUpperCase()}! (${instance.streak}/${targetCount})`,
              '#86efac',
              true,
              '#14532d'
            );
            instance.feedback = {
              kind: 'correct',
              timer: 0.80,
              duration: 0.80,
              article: wordObj.article,
              wordObj
            };
          }
        } else {
          // Wrong guess: buzz, shake, keep current streak, then swap to a different word
          ctxApi.sound?.mathReset?.();
          ctxApi.spawnParticles?.(blockCx, blockTopY, '#f87171', 6, 55);
          ctxApi.addPopup?.(blockCx, cfg.blockRow * TILE - 10, 'TRY NEXT!', '#fca5a5', true, '#7f1d1d');
          instance.feedback = {
            kind: 'wrong',
            timer: 0.55,
            duration: 0.55,
            article: bumped,
            wordObj
          };
        }

        return true;
      },

      update(dt) {
        if (instance.feedback) {
          instance.feedback.timer -= dt;
          if (instance.feedback.timer <= 0) {
            instance.feedback = null;
            if (!instance.solved) {
              currentWord = drawNextWord(currentIdx);
              instance.currentWord = currentWord;
            }
          }
        }

        for (let i = fireworks.length - 1; i >= 0; i--) {
          const fw = fireworks[i];
          if (fw.delay > 0) {
            fw.delay -= dt;
            continue;
          }
          fw.x += fw.vx * dt;
          fw.y += fw.vy * dt;
          fw.vy += 120 * dt;
          fw.fuse -= dt;

          if (Math.random() < 0.5) {
            sparks.push({
              x: fw.x,
              y: fw.y,
              vx: randInt(-15, 15),
              vy: randInt(10, 35),
              life: 0.22,
              maxLife: 0.22,
              color: '#fef08a',
              size: 2
            });
          }

          if (fw.fuse <= 0) {
            ctxApi.sound?.fireworkPop?.();
            for (let k = 0; k < 18; k++) {
              const ang = (Math.PI * 2 * k) / 18 + (Math.random() - 0.5) * 0.25;
              const spd = 45 + Math.random() * 85;
              sparks.push({
                x: fw.x,
                y: fw.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0.55 + Math.random() * 0.25,
                maxLife: 0.8,
                color: k % 3 === 0 ? '#ffffff' : fw.color,
                size: k % 2 === 0 ? 3 : 2
              });
            }
            fireworks.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 140 * dt;
          sp.life -= dt;
          if (sp.life <= 0) sparks.splice(i, 1);
        }
      },

      drawSign(ctx, time) {
        const spr = (typeof window !== 'undefined' && window.Sprites) ? window.Sprites : null;
        const centerX = cfg.useSignCol
          ? (cfg.signCol * TILE + 8)
          : (((blockCols[0] + blockCols[blockCols.length - 1]) / 2 + 0.5) * TILE);

        const fb = instance.feedback;
        let shakeX = 0;
        if (fb && fb.kind === 'wrong') {
          const progress = 1 - Math.max(0, fb.timer / fb.duration);
          shakeX = Math.sin(progress * Math.PI * 5) * 3.5;
        }

        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );

        if (isHd) {
          const signKey = (fb && fb.kind === 'wrong')
            ? 'puzzle_sign_red'
            : (instance.solved ? 'puzzle_sign_3' : `puzzle_sign_${Math.max(0, Math.min(3, instance.streak))}`);
          const signImg = window.SpritesHD.getAsset(signKey);
          if (isReady(signImg)) {
            const hdCenterX = (typeof cfg.hdSignCol === 'number' ? cfg.hdSignCol * TILE + 8 : centerX) + shakeX;
            const groundY = (typeof cfg.hdGroundRow === 'number' ? cfg.hdGroundRow : (cfg.blockRow + 4)) * TILE +
              (typeof cfg.hdTuckY === 'number' ? cfg.hdTuckY : 5);
            const drawH = cfg.hdSignHeight || 104;
            const drawW = drawH * (signImg.naturalWidth / Math.max(1, signImg.naturalHeight));
            const topY = groundY - drawH;

            ctx.save();
            ctx.drawImage(signImg, hdCenterX - drawW / 2, topY, drawW, drawH);

            // Exact measured wooden plank center & tilt inside 219x402 aligned signposts
            const boardCx = hdCenterX;
            const boardCy = topY + drawH * 0.428;
            const boardW = drawW * 0.86;
            const boardH = drawH * 0.337;
            const tiltRad = -0.1095;

            ctx.translate(boardCx, boardCy);
            ctx.rotate(tiltRad);

            const displayWord = instance.solved
              ? (lastSolvedWord || instance.currentWord)
              : (fb && fb.wordObj ? fb.wordObj : instance.currentWord);

            const iconCy = -boardH * 0.14;
            if (instance.solved || (fb && fb.kind === 'correct')) {
              const pulse = 0.28 + 0.14 * Math.sin((time || 0) * 6);
              ctx.fillStyle = instance.solved
                ? `rgba(250, 204, 21, ${pulse.toFixed(2)})`
                : `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(0, iconCy, boardH * 0.34, 0, Math.PI * 2);
              ctx.fill();
            }

            const iconImg = displayWord ? getWordImage(displayWord.img) : null;
            if (isReady(iconImg)) {
              const maxW = boardW * 0.70;
              const maxH = boardH * 0.62;
              const aspect = iconImg.naturalWidth / Math.max(1, iconImg.naturalHeight);
              let dw = maxW;
              let dh = dw / aspect;
              if (dh > maxH) {
                dh = maxH;
                dw = dh * aspect;
              }
              const bob = (instance.solved || !fb) ? Math.sin((time || 0) * 3.2) * 0.6 : 0;
              ctx.save();
              ctx.shadowColor = 'rgba(28, 12, 3, 0.55)';
              ctx.shadowBlur = 3;
              ctx.shadowOffsetY = 1;
              ctx.drawImage(iconImg, -dw / 2, iconCy - dh / 2 + bob, dw, dh);
              ctx.restore();
            }

            // Bold outlined word label directly on the lower tilted plank
            const woodArticleTint = { der: '#93c5fd', die: '#fca5a5', das: '#86efac' };
            let bannerText = '';
            let bannerColor = '#fffbeb';
            let artPrefix = null;
            let artColor = null;

            if (instance.solved) {
              bannerText = 'PRIMA!';
              bannerColor = '#fef08a';
            } else if (fb && fb.kind === 'correct') {
              artPrefix = `${fb.wordObj.article.toUpperCase()} `;
              artColor = woodArticleTint[fb.wordObj.article] || '#86efac';
              bannerText = `${fb.wordObj.word.toUpperCase()}!`;
              bannerColor = '#fffbeb';
            } else if (fb && fb.kind === 'wrong') {
              bannerText = 'TRY NEXT!';
              bannerColor = '#fecaca';
            } else {
              bannerText = `___ ${displayWord ? displayWord.word.toUpperCase() : ''}`;
              bannerColor = '#fffbeb';
            }

            const fullLabel = artPrefix ? (artPrefix + bannerText) : bannerText;
            const maxTextW = boardW * 0.86;
            const baseW = (spr && spr.measurePixelText) ? spr.measurePixelText(fullLabel, 1) : fullLabel.length * 6;
            const textScale = Math.min(0.86, maxTextW / Math.max(1, baseW));
            const textCy = boardH * 0.34;

            if (spr && spr.drawPixelText) {
              if (artPrefix) {
                const totalW = spr.measurePixelText(fullLabel, textScale);
                const startX = -totalW / 2;
                const artW = spr.measurePixelText(artPrefix, textScale);
                spr.drawPixelText(ctx, artPrefix, startX, textCy, {
                  align: 'left',
                  baseline: 'middle',
                  scale: textScale,
                  color: artColor,
                  shadow: '#240f04'
                });
                spr.drawPixelText(ctx, bannerText, startX + artW, textCy, {
                  align: 'left',
                  baseline: 'middle',
                  scale: textScale,
                  color: bannerColor,
                  shadow: '#240f04'
                });
              } else {
                spr.drawPixelText(ctx, bannerText, 0, textCy, {
                  align: 'center',
                  baseline: 'middle',
                  scale: textScale,
                  color: bannerColor,
                  shadow: '#240f04'
                });
              }
            } else {
              ctx.font = `bold ${Math.max(5, Math.round(8 * textScale))}px monospace`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = '#240f04';
              ctx.fillText(fullLabel, 0.8, textCy + 0.8);
              ctx.fillStyle = bannerColor;
              ctx.fillText(fullLabel, 0, textCy);
            }

            ctx.restore();
            return;
          }
        }

        const boardW = 84;
        const boardH = 70;

        const bx = Math.round(centerX - boardW / 2 + shakeX);
        const by = cfg.useSignRow
          ? Math.round(cfg.signRow * TILE)
          : Math.round(cfg.blockRow * TILE - boardH - 7);

        let outerBorder = '#451a03';
        let frameColor = '#92400e';
        let frameHi = '#d97706';
        let bannerBg = '#1e293b';

        if (instance.solved) {
          outerBorder = '#713f12';
          frameColor = '#ca8a04';
          frameHi = '#facc15';
          bannerBg = '#14532d';
        } else if (fb && fb.kind === 'correct') {
          outerBorder = '#14532d';
          frameColor = '#16a34a';
          frameHi = '#4ade80';
          bannerBg = '#14532d';
        } else if (fb && fb.kind === 'wrong') {
          outerBorder = '#450a0a';
          frameColor = '#dc2626';
          frameHi = '#f87171';
          bannerBg = '#7f1d1d';
        }

        ctx.save();

        // Subtle wooden support post behind the middle block so the board feels grounded
        const postX = Math.round(centerX - 3 + shakeX);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(postX, by + boardH - 1, 6, 11);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(postX + 1, by + boardH - 1, 4, 11);

        // Soft drop shadow behind signboard
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        drawRoundedRect(ctx, bx + 2, by + 3, boardW, boardH, 6);
        ctx.fill();

        // Outer dark storybook wood outline
        ctx.fillStyle = outerBorder;
        drawRoundedRect(ctx, bx, by, boardW, boardH, 6);
        ctx.fill();

        // Main wooden frame
        ctx.fillStyle = frameColor;
        drawRoundedRect(ctx, bx + 1.5, by + 1.5, boardW - 3, boardH - 3, 5);
        ctx.fill();

        // Inner highlight bevel
        ctx.strokeStyle = frameHi;
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, bx + 2.5, by + 2.5, boardW - 5, boardH - 5, 4);
        ctx.stroke();

        // Warm cream picture canvas
        const innerX = bx + 4;
        const innerY = by + 4;
        const innerW = boardW - 8;
        const headerH = 13;
        const bannerH = 16;
        const iconAreaY = innerY + headerH;
        const iconAreaH = boardH - 8 - headerH - bannerH;

        ctx.fillStyle = '#fffbeb';
        drawRoundedRect(ctx, innerX, innerY, innerW, boardH - 8, 3);
        ctx.fill();

        // Subtle header tint bar
        ctx.fillStyle = instance.solved ? '#fef08a' : '#fde68a';
        drawRoundedRect(ctx, innerX, innerY, innerW, headerH, 2.5);
        ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.fillRect(innerX, innerY + headerH - 1, innerW, 1);

        // Top-left puzzle badge label (e.g. PZX)
        if (cfg.label) {
          const lbl = String(cfg.label);
          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, lbl, innerX + 4, innerY + headerH / 2, {
              align: 'left',
              baseline: 'middle',
              scale: 0.85,
              color: instance.solved ? '#14532d' : '#451a03'
            });
          } else {
            ctx.font = 'bold 7px monospace';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = instance.solved ? '#14532d' : '#451a03';
            ctx.fillText(lbl, innerX + 4, innerY + headerH / 2 + 0.5);
          }
        }

        // Top-right 3-step progress stars (0/3 -> 3/3)
        const starCount = Math.min(5, targetCount);
        const starGap = 9;
        const starStartX = innerX + innerW - 6 - (starCount - 1) * starGap;
        const starCy = innerY + headerH / 2;
        for (let i = 0; i < starCount; i++) {
          const lit = instance.solved || i < instance.streak;
          const sx = starStartX + i * starGap;
          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, '★', sx, starCy, {
              align: 'center',
              baseline: 'middle',
              scale: 0.95,
              color: lit ? '#f59e0b' : '#d6d3d1',
              shadow: lit ? '#78350f' : null
            });
          } else {
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = lit ? '#f59e0b' : '#d6d3d1';
            ctx.fillText('★', sx, starCy + 0.5);
          }
        }

        // Center icon area
        const displayWord = instance.solved
          ? (lastSolvedWord || instance.currentWord)
          : (fb && fb.wordObj ? fb.wordObj : instance.currentWord);

        const iconCx = innerX + innerW / 2;
        const iconCy = iconAreaY + iconAreaH / 2;

        if (instance.solved || (fb && fb.kind === 'correct')) {
          const pulse = 0.25 + 0.14 * Math.sin((time || 0) * 6);
          ctx.fillStyle = instance.solved
            ? `rgba(250, 204, 21, ${pulse.toFixed(2)})`
            : `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(iconCx, iconCy, 16, 0, Math.PI * 2);
          ctx.fill();
        } else if (fb && fb.kind === 'wrong') {
          ctx.fillStyle = 'rgba(248, 113, 113, 0.22)';
          ctx.fillRect(innerX, iconAreaY, innerW, iconAreaH);
        }

        const iconImg = displayWord ? getWordImage(displayWord.img) : null;
        if (isReady(iconImg)) {
          const maxW = 40;
          const maxH = iconAreaH - 3;
          const aspect = iconImg.naturalWidth / Math.max(1, iconImg.naturalHeight);
          let dw = maxW;
          let dh = dw / aspect;
          if (dh > maxH) {
            dh = maxH;
            dw = dh * aspect;
          }
          const bob = (instance.solved || !fb) ? Math.sin((time || 0) * 3.2) * 0.8 : 0;
          ctx.drawImage(iconImg, Math.round(iconCx - dw / 2), Math.round(iconCy - dh / 2 + bob), Math.round(dw), Math.round(dh));
        }

        // Bottom word banner
        const bannerY = innerY + boardH - 8 - bannerH;
        ctx.fillStyle = bannerBg;
        drawRoundedRect(ctx, innerX, bannerY, innerW, bannerH, 2.5);
        ctx.fill();

        let bannerText = '';
        let bannerColor = '#f8fafc';
        let artPrefix = null;
        let artColor = null;

        if (instance.solved) {
          bannerText = `PRIMA! ${targetCount}/${targetCount}`;
          bannerColor = '#fef08a';
        } else if (fb && fb.kind === 'correct') {
          artPrefix = `${fb.wordObj.article.toUpperCase()} `;
          artColor = (ARTICLE_COLORS[fb.wordObj.article] || {}).text || '#86efac';
          bannerText = `${fb.wordObj.word.toUpperCase()}!`;
          bannerColor = '#f8fafc';
        } else if (fb && fb.kind === 'wrong') {
          bannerText = 'TRY NEXT!';
          bannerColor = '#fecaca';
        } else {
          bannerText = `___ ${displayWord ? displayWord.word.toUpperCase() : ''}`;
          bannerColor = '#f8fafc';
        }

        const fullLabel = artPrefix ? (artPrefix + bannerText) : bannerText;
        const baseW = (spr && spr.measurePixelText) ? spr.measurePixelText(fullLabel, 1) : fullLabel.length * 6;
        const textScale = Math.min(0.95, (innerW - 6) / Math.max(1, baseW));
        const textCy = bannerY + bannerH / 2;

        if (spr && spr.drawPixelText) {
          if (artPrefix) {
            const totalW = spr.measurePixelText(fullLabel, textScale);
            const startX = iconCx - totalW / 2;
            const artW = spr.measurePixelText(artPrefix, textScale);
            spr.drawPixelText(ctx, artPrefix, startX, textCy, {
              align: 'left',
              baseline: 'middle',
              scale: textScale,
              color: artColor,
              shadow: '#0f172a'
            });
            spr.drawPixelText(ctx, bannerText, startX + artW, textCy, {
              align: 'left',
              baseline: 'middle',
              scale: textScale,
              color: bannerColor,
              shadow: '#0f172a'
            });
          } else {
            spr.drawPixelText(ctx, bannerText, iconCx, textCy, {
              align: 'center',
              baseline: 'middle',
              scale: textScale,
              color: bannerColor,
              shadow: '#0f172a'
            });
          }
        } else {
          ctx.font = `bold ${Math.max(6, Math.round(9 * textScale))}px monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = bannerColor;
          ctx.fillText(fullLabel, iconCx, textCy + 0.5);
        }

        ctx.restore();
      },

      draw(ctx, time, bumpedTiles, skipSign = false) {
        if (!skipSign) {
          instance.drawSign(ctx, time);
        }

        const spr = (typeof window !== 'undefined' && window.Sprites) ? window.Sprites : null;
        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const hdGold = isHd ? window.SpritesHD.getAsset('math_gold') : null;

        // Draw 3 color-coded article blocks: DER (blue), DIE (red), DAS (green)
        for (let i = 0; i < blockCols.length; i++) {
          const col = blockCols[i];
          const artKey = ARTICLES[i];
          const style = ARTICLE_COLORS[artKey];
          const bumpY = bumpedTiles ? (bumpedTiles.get(`${col},${cfg.blockRow}`) || 0) : 0;
          const x = Math.round(col * TILE);
          const y = Math.round(cfg.blockRow * TILE + bumpY);

          const hdBlock = instance.solved ? hdGold : (isHd ? window.SpritesHD.getAsset(style.hdAsset) : null);
          if (isReady(hdBlock)) {
            ctx.drawImage(hdBlock, x, y, TILE, TILE);
          } else {
            if (instance.solved) {
              ctx.fillStyle = '#a16207';
              ctx.fillRect(x, y, TILE, TILE);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
              ctx.fillRect(x + 1, y + 1, 2, TILE - 2);
              ctx.fillStyle = '#713f12';
            } else {
              ctx.fillStyle = style.border;
              ctx.fillRect(x, y, TILE, TILE);
              ctx.fillStyle = style.fill;
              ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = style.hi;
              ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
              ctx.fillRect(x + 1, y + 1, 2, TILE - 2);
              ctx.fillStyle = style.rivet;
            }
            // Corner rivets
            ctx.fillRect(x + 2, y + 2, 1, 1);
            ctx.fillRect(x + TILE - 3, y + 2, 1, 1);
            ctx.fillRect(x + 2, y + TILE - 3, 1, 1);
            ctx.fillRect(x + TILE - 3, y + TILE - 3, 1, 1);
          }

          // Crisp centered DER / DIE / DAS label inside the 16x16 block
          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, style.label, x + 8, y + 8, {
              align: 'center',
              baseline: 'middle',
              scale: 0.72,
              color: instance.solved ? '#422006' : '#ffffff',
              shadow: instance.solved ? '#fef08a' : style.rivet
            });
          } else {
            ctx.save();
            ctx.font = 'bold 6px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = instance.solved ? '#422006' : '#ffffff';
            ctx.fillText(style.label, x + TILE / 2, y + TILE / 2 + 0.5);
            ctx.restore();
          }
        }

        // Golden shimmer on any revealed tiles
        if (instance.solved && revealTiles.length > 0) {
          const pulse = 0.45 + 0.35 * Math.sin((time || 0) * 7);
          ctx.save();
          for (const rt of revealTiles) {
            const rx = rt.col * TILE;
            const ry = rt.row * TILE;
            ctx.fillStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
            ctx.fillRect(rx, ry, TILE, 3);
          }
          ctx.restore();
        }

        // Firework rockets & sparks
        for (const fw of fireworks) {
          if (fw.delay > 0) continue;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(fw.x) - 1, Math.round(fw.y) - 2, 3, 4);
        }
        for (const sp of sparks) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, sp.life / sp.maxLife));
          ctx.fillStyle = sp.color;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
          ctx.restore();
        }
      }
    };

    return instance;
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.GermanPuzzle = {
    create
  };
})();
