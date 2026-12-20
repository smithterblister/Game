(function () {
  'use strict';

  const TILE = 16;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generates a whole-number math equation using two-digit operands.
   * When mathMode is 'player' and charCfg is Marci ('broB'), generates easier + / - equations.
   */
  function generateEquation(charCfg, options) {
    const isEasy = Boolean(
      charCfg && charCfg.id === 'broB' && (!options || options.mathMode !== 'same')
    );

    let a, b, op, answer;

    if (isEasy) {
      op = Math.random() < 0.5 ? '+' : '-';
      if (op === '+') {
        a = randInt(10, 55);
        b = randInt(10, 44);
        answer = a + b;
      } else {
        a = randInt(20, 89);
        b = randInt(10, a - 1);
        answer = a - b;
      }
    } else {
      const ops = ['+', '-', '×', '÷'];
      op = ops[randInt(0, ops.length - 1)];
      if (op === '+') {
        a = randInt(12, 99);
        b = randInt(12, 99);
        answer = a + b;
      } else if (op === '-') {
        a = randInt(25, 99);
        b = randInt(10, a - 1);
        answer = a - b;
      } else if (op === '×') {
        a = randInt(10, 99);
        b = randInt(10, 99);
        answer = a * b;
      } else {
        b = randInt(10, 49);
        const maxQ = Math.floor(99 / b);
        const q = randInt(2, maxQ);
        a = b * q;
        answer = q;
      }
    }

    return {
      a,
      b,
      op,
      text: `${a} ${op} ${b}`,
      answer
    };
  }

  /**
   * Reusable PLC-style Function Block for in-world bumpable math puzzles.
   */
  function create(cfg, ctxApi) {
    const saved = (ctxApi && ctxApi.savedState) ? ctxApi.savedState : null;
    const eq = (saved && saved.eq) ? saved.eq : generateEquation(ctxApi.charCfg, ctxApi.gameOptions);
    const blockCols = cfg.blockCols.slice();
    const resetCol = typeof cfg.resetCol === 'number' ? cfg.resetCol : null;
    const digits = (saved && Array.isArray(saved.digits) && saved.digits.length === blockCols.length)
      ? saved.digits.slice()
      : blockCols.map(() => 0);
    const alreadySolved = Boolean((ctxApi && ctxApi.isAlreadySolved) || (saved && saved.solved));
    const revealTiles = (cfg.revealTiles || []).map((rt) => ({
      col: rt.col,
      row: rt.row,
      tile: rt.tile || '='
    }));

    // Register solid bumpable digit blocks ('M') in the level grid
    for (const col of blockCols) {
      ctxApi.setTileAt(col, cfg.blockRow, 'M');
    }
    if (resetCol !== null) {
      ctxApi.setTileAt(resetCol, cfg.blockRow, 'M');
    }

    // Hydrate solved tiles silently (no fireworks/score/1-UP) when already solved in this run
    if (alreadySolved) {
      for (const rt of revealTiles) {
        ctxApi.setTileAt(rt.col, rt.row, rt.tile);
      }
    }

    const fireworks = [];
    const sparks = [];
    const palette = ['#fde047', '#f97316', '#ef4444', '#38bdf8', '#4ade80', '#e879f9'];

    const instance = {
      cfg,
      eq,
      digits,
      solved: alreadySolved,
      fireworks,
      sparks,

      currentValue() {
        let total = 0;
        for (let i = 0; i < digits.length; i++) {
          total = total * 10 + digits[i];
        }
        return total;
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

        if (resetCol !== null && c === resetCol) {
          if (instance.solved) {
            ctxApi.sound?.bump?.();
            return true;
          }
          for (let i = 0; i < digits.length; i++) {
            if (digits[i] !== 0) {
              ctxApi.spawnParticles?.(blockCols[i] * TILE + 8, cfg.blockRow * TILE + 4, '#f87171', 4, 50);
            }
            digits[i] = 0;
          }
          ctxApi.sound?.mathReset?.();
          ctxApi.spawnParticles?.(resetCol * TILE + 8, cfg.blockRow * TILE + 4, '#fca5a5', 6, 55);
          ctxApi.addPopup?.(resetCol * TILE + 8, cfg.blockRow * TILE - 8, 'RESET!', '#fca5a5');
          return true;
        }

        const idx = blockCols.indexOf(c);
        if (idx === -1) return false;

        if (instance.solved) {
          ctxApi.sound?.bump?.();
          return true;
        }

        digits[idx] = (digits[idx] + 1) % 10;
        ctxApi.sound?.mathClick?.(digits[idx]);
        ctxApi.spawnParticles?.(c * TILE + 8, r * TILE + 4, '#60a5fa', 4, 45);

        if (instance.currentValue() === eq.answer) {
          instance.solved = true;
          for (const rt of revealTiles) {
            ctxApi.setTileAt(rt.col, rt.row, rt.tile);
            ctxApi.spawnParticles?.(rt.col * TILE + 8, rt.row * TILE + 4, '#fde047', 6, 60);
          }

          ctxApi.grantScore?.(500);
          ctxApi.addPopup?.(
            blockCols[1] * TILE + 8,
            cfg.blockRow * TILE - 18,
            '+500 SOLVED!',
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
        }

        return true;
      },

      update(dt) {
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
        const sx = Math.round(cfg.signCol * TILE);
        const sy = Math.round(cfg.signRow * TILE);
        const label = instance.solved ? `${eq.text} = ${eq.answer}` : `${eq.text} = ?`;
        const spr = (typeof window !== 'undefined' && window.Sprites) ? window.Sprites : null;
        const textW = (spr && spr.measurePixelText) ? spr.measurePixelText(label, 1) : label.length * 6;
        const boardW = Math.max(68, textW + 12);
        const boardH = 22;
        const bx = Math.round(sx + 8 - boardW / 2);
        const by = sy - 16;

        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const hdReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
        const hdSign = isHd ? window.SpritesHD.getAsset('sign_wood') : null;

        if (hdReady(hdSign)) {
          // Keep the HD wooden sign at a neat, regular size proportional to the players; tuck base into ground behind tiles
          const sw = 52;
          const sh = Math.round(sw * 0.78);
          const sbx = Math.round(sx + 8 - sw / 2);
          const sby = sy + TILE - sh + 6;
          ctx.drawImage(hdSign, sbx, sby, sw, sh);

          // Optional puzzle identifier (PZ0, PZ1, PZ2, PZX) floats neatly above the wooden sign
          if (cfg.label) {
            const lbl = String(cfg.label);
            const lblTextW = (spr && spr.measurePixelText) ? spr.measurePixelText(lbl, 0.9) : lbl.length * 5.5;
            const tabW = Math.max(26, lblTextW + 10);
            const tabH = 11;
            const tabX = Math.round(sx + 8 - tabW / 2);
            const tabY = sby - tabH - 2;
            ctx.save();
            ctx.fillStyle = instance.solved ? '#15803d' : '#1e293b';
            ctx.strokeStyle = instance.solved ? '#86efac' : '#facc15';
            ctx.lineWidth = 1;
            if (ctx.roundRect) {
              ctx.beginPath();
              ctx.roundRect(tabX + 0.5, tabY + 0.5, tabW - 1, tabH - 1, 3);
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.fillRect(tabX, tabY, tabW, tabH);
              ctx.strokeRect(tabX + 0.5, tabY + 0.5, tabW - 1, tabH - 1);
            }
            ctx.restore();
            if (spr && spr.drawPixelText) {
              spr.drawPixelText(ctx, lbl, sx + 8, tabY + tabH / 2, {
                align: 'center',
                baseline: 'middle',
                scale: 0.9,
                color: instance.solved ? '#dcfce7' : '#facc15',
                shadow: '#0f172a'
              });
            } else {
              ctx.save();
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.font = 'bold 8px monospace';
              ctx.fillStyle = instance.solved ? '#dcfce7' : '#facc15';
              ctx.fillText(lbl, sx + 8, tabY + tabH / 2 + 0.5);
              ctx.restore();
            }
          }

          // Center the equation text cleanly inside the wooden plank face
          const eqCx = sx + 8;
          const eqCy = sby + Math.round(sh * 0.39);
          const baseTextW = (spr && spr.measurePixelText) ? spr.measurePixelText(label, 1) : label.length * 6;
          const eqScale = Math.min(0.88, (sw - 10) / Math.max(1, baseTextW));
          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, label, eqCx, eqCy, {
              align: 'center',
              baseline: 'middle',
              scale: eqScale,
              color: instance.solved ? '#86efac' : '#fffbeb',
              shadow: '#3b1d08'
            });
          } else {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `bold ${Math.max(6, Math.round(8 * eqScale))}px monospace`;
            ctx.fillStyle = instance.solved ? '#86efac' : '#fffbeb';
            ctx.fillText(label, eqCx, eqCy + 0.5);
            ctx.restore();
          }
        } else {
          // Wooden post anchored 4px into row (signRow + 1) so bottom hides cleanly behind tiles
          ctx.fillStyle = '#78350f';
          ctx.fillRect(sx + 5, by + boardH, 6, sy + TILE + 4 - (by + boardH));
          ctx.fillStyle = '#92400e';
          ctx.fillRect(sx + 6, by + boardH, 2, sy + TILE + 4 - (by + boardH));

          // Sign frame
          ctx.fillStyle = instance.solved ? '#854d0e' : '#451a03';
          ctx.fillRect(bx, by, boardW, boardH);
          ctx.fillStyle = instance.solved ? '#fef9c3' : '#1e293b';
          ctx.fillRect(bx + 2, by + 2, boardW - 4, boardH - 4);
          ctx.strokeStyle = instance.solved ? '#facc15' : '#f59e0b';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 2.5, by + 2.5, boardW - 5, boardH - 5);

          // Optional puzzle nameplate tab above equation sign (e.g. PZ0, PZ1, PZ2)
          if (cfg.label) {
            const lbl = String(cfg.label);
            const lblTextW = (spr && spr.measurePixelText) ? spr.measurePixelText(lbl, 1) : lbl.length * 6;
            const tabW = Math.max(28, lblTextW + 10);
            const tabH = 11;
            const tabX = Math.round(sx + 8 - tabW / 2);
            const tabY = by - tabH;
            ctx.fillStyle = '#facc15';
            ctx.fillRect(tabX, tabY, tabW, tabH);
            ctx.fillStyle = instance.solved ? '#15803d' : '#1e293b';
            ctx.fillRect(tabX + 1, tabY + 1, tabW - 2, tabH - 1);
            if (spr && spr.drawPixelText) {
              spr.drawPixelText(ctx, lbl, tabX + Math.round(tabW / 2), tabY + Math.round(tabH / 2), {
                align: 'center',
                baseline: 'middle',
                scale: 1,
                color: instance.solved ? '#fef08a' : '#facc15',
                shadow: '#0f172a'
              });
            } else {
              ctx.save();
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.font = 'bold 8px monospace';
              ctx.fillStyle = instance.solved ? '#fef08a' : '#facc15';
              ctx.fillText(lbl, tabX + tabW / 2, tabY + tabH / 2 + 0.5);
              ctx.restore();
            }
          }

          // Crisp 16-bit Pixel Equation Text
          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, label, bx + Math.round(boardW / 2), by + Math.round(boardH / 2), {
              align: 'center',
              baseline: 'middle',
              scale: 1,
              color: instance.solved ? '#15803d' : '#f8fafc',
              shadow: instance.solved ? '#fde68a' : '#0f172a'
            });
          } else {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 9px monospace';
            ctx.fillStyle = instance.solved ? '#15803d' : '#f8fafc';
            ctx.fillText(label, bx + boardW / 2, by + boardH / 2 + 0.5);
            ctx.restore();
          }
        }
      },

      draw(ctx, time, bumpedTiles, skipSign = false) {
        // 1. Draw Ledge Equation Sign at (signCol, signRow) unless caller layered it behind tiles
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
        const hdReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
        const hdBlue = isHd ? window.SpritesHD.getAsset('math_blue') : null;
        const hdGold = isHd ? window.SpritesHD.getAsset('math_gold') : null;
        const hdRed = isHd ? window.SpritesHD.getAsset('math_red') : null;

        // 2. Draw 4 Bumpable Digit Blocks
        for (let i = 0; i < blockCols.length; i++) {
          const col = blockCols[i];
          const bumpY = bumpedTiles ? (bumpedTiles.get(`${col},${cfg.blockRow}`) || 0) : 0;
          const x = Math.round(col * TILE);
          const y = Math.round(cfg.blockRow * TILE + bumpY);

          const blockImg = instance.solved ? hdGold : hdBlue;
          if (hdReady(blockImg)) {
            ctx.drawImage(blockImg, x, y, TILE, TILE);
          } else {
            if (instance.solved) {
              ctx.fillStyle = '#a16207';
              ctx.fillRect(x, y, TILE, TILE);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
              ctx.fillRect(x + 1, y + 1, 2, TILE - 2);
            } else {
              ctx.fillStyle = '#1e3a8a';
              ctx.fillRect(x, y, TILE, TILE);
              ctx.fillStyle = '#2563eb';
              ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = '#60a5fa';
              ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
              ctx.fillRect(x + 1, y + 1, 2, TILE - 2);
            }

            // Corner rivets
            ctx.fillStyle = instance.solved ? '#713f12' : '#172554';
            ctx.fillRect(x + 2, y + 2, 1, 1);
            ctx.fillRect(x + TILE - 3, y + 2, 1, 1);
            ctx.fillRect(x + 2, y + TILE - 3, 1, 1);
            ctx.fillRect(x + TILE - 3, y + TILE - 3, 1, 1);
          }

          // Crisp centered pixel digit
          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, String(digits[i]), x + 8, y + 8, {
              align: 'center',
              baseline: 'middle',
              scale: 1,
              color: instance.solved ? '#422006' : '#ffffff',
              shadow: instance.solved ? '#fef08a' : '#172554'
            });
          } else {
            ctx.save();
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = instance.solved ? '#422006' : '#ffffff';
            ctx.fillText(String(digits[i]), x + TILE / 2, y + TILE / 2 + 1);
            ctx.restore();
          }
        }

        // 2b. Draw Crimson-Red Reset Box ('R') if configured
        if (resetCol !== null) {
          const bumpY = bumpedTiles ? (bumpedTiles.get(`${resetCol},${cfg.blockRow}`) || 0) : 0;
          const x = Math.round(resetCol * TILE);
          const y = Math.round(cfg.blockRow * TILE + bumpY);

          const resetImg = instance.solved ? hdGold : hdRed;
          if (hdReady(resetImg)) {
            ctx.drawImage(resetImg, x, y, TILE, TILE);
          } else {
            if (instance.solved) {
              ctx.fillStyle = '#a16207';
              ctx.fillRect(x, y, TILE, TILE);
              ctx.fillStyle = '#ca8a04';
              ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = '#eab308';
              ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
              ctx.fillRect(x + 1, y + 1, 2, TILE - 2);
            } else {
              ctx.fillStyle = '#7f1d1d';
              ctx.fillRect(x, y, TILE, TILE);
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = '#f87171';
              ctx.fillRect(x + 1, y + 1, TILE - 2, 2);
              ctx.fillRect(x + 1, y + 1, 2, TILE - 2);
            }

            // Corner rivets
            ctx.fillStyle = instance.solved ? '#713f12' : '#450a0a';
            ctx.fillRect(x + 2, y + 2, 1, 1);
            ctx.fillRect(x + TILE - 3, y + 2, 1, 1);
            ctx.fillRect(x + 2, y + TILE - 3, 1, 1);
            ctx.fillRect(x + TILE - 3, y + TILE - 3, 1, 1);
          }

          if (spr && spr.drawPixelText) {
            spr.drawPixelText(ctx, 'R', x + 8, y + 8, {
              align: 'center',
              baseline: 'middle',
              scale: 1,
              color: instance.solved ? '#713f12' : '#ffffff',
              shadow: instance.solved ? '#fef08a' : '#450a0a'
            });
          } else {
            ctx.save();
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = instance.solved ? '#713f12' : '#ffffff';
            ctx.fillText('R', x + TILE / 2, y + TILE / 2 + 1);
            ctx.restore();
          }
        }

        // 3. Draw Golden Shimmer on Revealed Secret Bridge Tiles
        if (instance.solved) {
          const pulse = 0.45 + 0.35 * Math.sin(time * 7);
          ctx.save();
          for (const rt of revealTiles) {
            const rx = rt.col * TILE;
            const ry = rt.row * TILE;
            ctx.fillStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
            ctx.fillRect(rx, ry, TILE, 3);
          }
          ctx.restore();
        }

        // 4. Draw Firework Rockets & Sparks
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
  root.MathPuzzle = {
    create,
    generateEquation
  };
})();
