(function () {
  'use strict';

  const TILE = 16;

  function circleIntersectsRect(cx, cy, r, rect) {
    if (!rect) return false;
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  /**
   * Reusable PLC-style Function Block for classic Mario bouncing lava fireballs (Podoboos).
   * Hops straight up out of lava at (col, baseRow), telegraphs right before launching,
   * and splashes back down below the surface between jumps.
   */
  function create(cfg) {
    const c = cfg || {};
    const col = c.col || 0;
    const baseRow = c.baseRow || 0;
    const jumpHeight = typeof c.jumpHeight === 'number' && c.jumpHeight > 0 ? c.jumpHeight : 64;
    const waitSec = typeof c.waitSec === 'number' && c.waitSec >= 0 ? c.waitSec : 1.2;
    const gravity = typeof c.gravity === 'number' && c.gravity > 0 ? c.gravity : 340;
    const radius = typeof c.radius === 'number' && c.radius > 0 ? c.radius : 4.5;
    const phase = typeof c.phase === 'number' ? c.phase : 0;

    const cx = col * TILE + TILE / 2;
    const baseY = baseRow * TILE + 6;
    const submergeY = baseY + 14;
    const launchVy = -Math.sqrt(2 * gravity * (jumpHeight + 14));
    const airSec = (-2 * launchVy) / gravity;
    const cycleSec = airSec + waitSec;

    let cycleTime = ((phase % cycleSec) + cycleSec) % cycleSec;
    let state = 'waiting';
    let y = submergeY;
    let vy = 0;
    let untilLaunch = waitSec;

    function recompute() {
      if (cycleTime < airSec) {
        state = 'airborne';
        y = submergeY + launchVy * cycleTime + 0.5 * gravity * cycleTime * cycleTime;
        vy = launchVy + gravity * cycleTime;
        untilLaunch = 0;
      } else {
        state = 'waiting';
        y = submergeY;
        vy = 0;
        untilLaunch = cycleSec - cycleTime;
      }
    }

    recompute();

    return {
      cfg: { col, baseRow, jumpHeight, waitSec, phase, gravity, radius },
      getState: () => ({ state, x: cx, y, vy }),

      update(dt) {
        cycleTime = (cycleTime + dt) % cycleSec;
        recompute();
      },

      hitsBox(rect) {
        if (state !== 'airborne' || y >= baseY + 2) return false;
        return circleIntersectsRect(cx, y, radius, rect);
      },

      isVisible(camX, camY, viewW, viewH) {
        return (
          cx + 20 >= camX &&
          cx - 20 <= camX + viewW &&
          submergeY + 20 >= camY &&
          baseY - jumpHeight - 20 <= camY + viewH
        );
      },

      draw(ctx, time) {
        const t = time || 0;

        // Telegraph right before popping out of the lava
        if (state === 'waiting') {
          if (untilLaunch <= 0.38) {
            const p = 1 - untilLaunch / 0.38;
            ctx.save();
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(cx - 4 + Math.sin(t * 24) * 1.2, baseY - p * 3.5, 1.5 + p * 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(cx + 3.5 - Math.cos(t * 22) * 1.2, baseY - p * 5, 1.2 + p * 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff7ed';
            ctx.beginPath();
            ctx.arc(cx, baseY - p * 2, 1.0 + p * 1.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          return;
        }

        if (y >= submergeY) return;

        const falling = vy > 0;
        const tailDir = falling ? -1 : 1; // Trail lags opposite direction of motion

        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const hdFire = isHd ? window.SpritesHD.getAsset('hazard_fireball') : null;
        if (hdFire && hdFire.complete && hdFire.naturalWidth > 0) {
          ctx.save();
          // Glowing flame trail behind fireball
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(cx, y + tailDir * 6.5, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(cx, y + tailDir * 10.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          const sz = 12.5 + Math.sin(t * 18) * 1.1;
          ctx.translate(cx, y);
          if (falling) ctx.scale(1, -1);
          ctx.drawImage(hdFire, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
          return;
        }

        // Crisp 16-Bit / Original pixel-art Podoboo fireball teardrop
        ctx.save();
        ctx.translate(Math.round(cx), Math.round(y));
        if (falling) ctx.scale(1, -1);

        // Trailing ember sparks
        const flick = Math.floor(t * 14) % 2 === 0 ? 1 : -1;
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-3, 4, 6, 4);
        ctx.fillRect(-2 + flick, 8, 4, 3);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-2, 5, 4, 3);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-1, 6, 2, 2);

        // Fireball head
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-5, -4, 10, 8);
        ctx.fillRect(-4, -6, 8, 12);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-4, -4, 8, 8);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-3, -3, 6, 5);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(-2, -3, 4, 2);

        // Cheeky eyes facing direction of travel
        ctx.fillStyle = '#1f0904';
        ctx.fillRect(-3, -3, 2, 2);
        ctx.fillRect(1, -3, 2, 2);

        ctx.restore();
      }
    };
  }

  function createList(configs) {
    if (!Array.isArray(configs)) return [];
    return configs.map((cfg) => create(cfg));
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.LavaBubble = {
    create,
    createList
  };
})();
