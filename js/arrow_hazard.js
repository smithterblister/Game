(function () {
  'use strict';

  const TILE = 16;

  function randBetween(min, max) {
    return min + Math.random() * Math.max(0, max - min);
  }

  /**
   * Reusable PLC-style Function Block for duck-safe flying arrow lanes.
   * Vertical geometry:
   *   - floorY = floorRow * 16
   *   - arrowCy = floorY - 19  (hitbox: y = floorY - 21.5, h = 5)
   *   - Standing HD player (h=26, top=floorY-26) -> HITS!
   *   - Standing small retro player (h=19, top=floorY-19) -> HITS!
   *   - Jumping/falling into arrow band -> HITS!
   *   - Crouching player on that floor (h=15, top=floorY-15) -> SAFE!
   */
  function create(cfg) {
    const c = cfg || {};
    const floorRow = c.floorRow || 15;
    const floorY = floorRow * TILE;
    const arrowCy = floorY - 19;
    const arrowW = 24;
    const arrowH = 5;
    const minX = (c.minCol || 0) * TILE;
    const maxX = (c.maxCol || 100) * TILE;
    const dirMode = c.dir === 1 || c.dir === -1 ? c.dir : 'random';
    const speed = typeof c.speed === 'number' && c.speed > 0 ? c.speed : 155;
    const minDelay = typeof c.minDelay === 'number' ? c.minDelay : 3.8;
    const maxDelay = typeof c.maxDelay === 'number' ? c.maxDelay : 6.2;
    const telegraphSec = typeof c.telegraphSec === 'number' ? c.telegraphSec : 0.95;
    const maxActive = typeof c.maxActive === 'number' ? c.maxActive : 1;
    const safeZones = Array.isArray(c.safeZones) ? c.safeZones : [];

    let timer = typeof c.initialDelay === 'number' ? c.initialDelay : randBetween(minDelay, maxDelay);
    let warning = null; // { dir, spawnX, edgeX, timer }
    const arrows = [];  // { x, y, w, h, vx, life }

    function isPlayerInSafeZone(player) {
      if (!player || safeZones.length === 0) return false;
      const pc = (player.x + player.w / 2) / TILE;
      const pr = (player.y + player.h / 2) / TILE;
      for (const sz of safeZones) {
        if (pc >= sz.minCol && pc <= sz.maxCol) {
          const rowOk = (sz.minRow == null || pr >= sz.minRow) && (sz.maxRow == null || pr <= sz.maxRow);
          if (rowOk) return true;
        }
      }
      return false;
    }

    function isArrowBlockedBySafeZone(arrow) {
      if (safeZones.length === 0) return false;
      const ac = (arrow.x + arrow.w / 2) / TILE;
      const ar = (arrow.y + arrow.h / 2) / TILE;
      for (const sz of safeZones) {
        if (sz.blockArrows === false) continue;
        if (ac >= sz.minCol && ac <= sz.maxCol) {
          const rowOk = (sz.minRow == null || ar >= sz.minRow) && (sz.maxRow == null || ar <= sz.maxRow);
          if (rowOk) return true;
        }
      }
      return false;
    }

    function isLaneVisible(camX, camY, viewW, viewH) {
      return (
        arrowCy >= camY - 12 &&
        arrowCy <= camY + viewH + 12 &&
        maxX >= camX &&
        minX <= camX + viewW
      );
    }

    const inst = {
      id: c.id || `arrow_${floorRow}`,
      floorRow,
      floorY,
      arrowCy,
      arrows,

      getWarning() {
        return warning;
      },

      update(dt, player, camX, camY, viewW, viewH, sound) {
        const visible = isLaneVisible(camX, camY, viewW, viewH);
        const inSafeZone = isPlayerInSafeZone(player);

        // Move active arrows
        for (let i = arrows.length - 1; i >= 0; i--) {
          const a = arrows[i];
          a.x += a.vx * dt;
          a.life -= dt;
          if (a.life <= 0 || a.x + a.w < minX - 48 || a.x > maxX + 48 || isArrowBlockedBySafeZone(a)) {
            arrows.splice(i, 1);
          }
        }

        // Stop spawning & cancel any pending warning while player is in a safe zone (e.g. PZ2 puzzle!)
        if (inSafeZone) {
          warning = null;
          timer = Math.max(timer, 1.2);
          return;
        }

        // Handle active warning telegraph -> launch!
        if (warning) {
          warning.timer -= dt;
          if (warning.timer <= 0) {
            const d = warning.dir;
            arrows.push({
              x: warning.spawnX,
              y: arrowCy - arrowH / 2,
              w: arrowW,
              h: arrowH,
              vx: d * speed,
              life: 8.0
            });
            warning = null;
            if (sound && sound.dash) sound.dash();
          }
          return;
        }

        if (!visible) return;

        timer -= dt;
        if (timer <= 0 && arrows.length < maxActive) {
          timer = randBetween(minDelay, maxDelay);
          const dir = dirMode === 'random' ? (Math.random() < 0.5 ? -1 : 1) : dirMode;
          const spawnX = dir < 0
            ? Math.min(maxX, camX + viewW + 20)
            : Math.max(minX - arrowW, camX - arrowW - 20);
          warning = {
            dir,
            spawnX,
            timer: telegraphSec,
            duration: telegraphSec
          };
        }
      },

      hitsPlayer(player) {
        if (!player) return false;
        // Explicit duck-safe guard on this lane's floor
        const pbot = player.y + player.h;
        if (player.crouching && player.onGround && Math.abs(pbot - floorY) <= 4) {
          return false;
        }
        for (const a of arrows) {
          if (
            player.x < a.x + a.w - 2 &&
            player.x + player.w > a.x + 2 &&
            player.y < a.y + a.h &&
            player.y + player.h > a.y
          ) {
            return true;
          }
        }
        return false;
      },

      draw(ctx, time, camX, viewW) {
        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const img = isHd ? window.SpritesHD.getAsset('hazard_arrow') : null;

        // Draw active flying arrows
        for (const a of arrows) {
          if (a.x + a.w < camX - 24 || a.x > camX + viewW + 24) continue;
          const facingLeft = a.vx < 0;
          const cy = a.y + a.h / 2;

          // Subtle motion streak tail
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          if (facingLeft) {
            ctx.moveTo(a.x + a.w, cy);
            ctx.lineTo(a.x + a.w + 14, cy);
          } else {
            ctx.moveTo(a.x, cy);
            ctx.lineTo(a.x - 14, cy);
          }
          ctx.stroke();
          ctx.restore();

          if (img && img.complete && img.naturalWidth > 0) {
            const drawW = 30;
            const drawH = Math.max(6, Math.round(drawW * (img.naturalHeight / img.naturalWidth)));
            ctx.save();
            ctx.translate(a.x + a.w / 2, cy);
            if (facingLeft) ctx.scale(-1, 1);
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
          } else {
            // Crisp pixel-art fallback arrow for 16-Bit Plus & Original modes
            ctx.save();
            ctx.translate(a.x + a.w / 2, cy);
            if (facingLeft) ctx.scale(-1, 1);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(-12, -3, 5, 6);
            ctx.fillStyle = '#92400e';
            ctx.fillRect(-8, -1, 14, 2);
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(12, 0);
            ctx.lineTo(6, -3.5);
            ctx.lineTo(6, 3.5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Edge warning telegraph glint so kids have a fair moment to duck!
        if (warning) {
          const blink = Math.floor((time || 0) * 14) % 2 === 0;
          const edgeX = warning.dir < 0 ? camX + viewW - 18 : camX + 18;
          ctx.save();
          ctx.fillStyle = blink ? '#ef4444' : '#facc15';
          ctx.strokeStyle = '#090d1a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(edgeX, arrowCy, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          if (warning.dir < 0) {
            ctx.moveTo(edgeX - 4, arrowCy);
            ctx.lineTo(edgeX + 3, arrowCy - 3.5);
            ctx.lineTo(edgeX + 3, arrowCy + 3.5);
          } else {
            ctx.moveTo(edgeX + 4, arrowCy);
            ctx.lineTo(edgeX - 3, arrowCy - 3.5);
            ctx.lineTo(edgeX - 3, arrowCy + 3.5);
          }
          ctx.closePath();
          ctx.fill();

          if (window.Sprites && window.Sprites.drawPixelText) {
            window.Sprites.drawPixelText(ctx, 'DUCK!', edgeX, arrowCy - 16, {
              align: 'center',
              baseline: 'top',
              scale: 0.72,
              color: blink ? '#fef08a' : '#fca5a5',
              shadow: '#090d1a'
            });
          }
          ctx.restore();
        }
      }
    };

    return inst;
  }

  function createList(configs) {
    if (!Array.isArray(configs)) return [];
    return configs.map((cfg) => create(cfg));
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.ArrowHazard = {
    create,
    createList
  };
})();
