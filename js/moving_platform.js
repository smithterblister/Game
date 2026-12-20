(function () {
  'use strict';

  const TILE = 16;

  /**
   * Reusable PLC-style Function Block for moving one-way platforms:
   * - style: 'cloud' (default), 'wood', or 'stone'
   * - Ping-pongs cleanly between (col, row) and (col + dxTiles, row + dyTiles)
   *   with a gentle pause at each end and exact per-frame (dx, dy) carry deltas.
   */
  function create(cfg) {
    const c = cfg || {};
    const style = c.style === 'wood' || c.style === 'stone' ? c.style : 'cloud';
    const widthTiles = Math.max(1, c.widthTiles || 3);
    const startX = (c.col || 0) * TILE;
    const startY = (c.row || 0) * TILE;
    const spanX = (c.dxTiles || 0) * TILE;
    const spanY = (c.dyTiles || 0) * TILE;
    const w = widthTiles * TILE;
    const h = style === 'wood' ? 8 : 16;
    const speed = typeof c.speed === 'number' && c.speed > 0 ? c.speed : 42;
    const pauseSec = typeof c.pauseSec === 'number' && c.pauseSec >= 0 ? c.pauseSec : 0.45;
    const phase = typeof c.phase === 'number' ? c.phase : 0;

    const travelDist = Math.hypot(spanX, spanY);
    const legSec = travelDist > 0 ? travelDist / speed : 1;
    const halfCycle = legSec + pauseSec;
    const fullCycle = halfCycle * 2;

    function eased(p) {
      const clamped = Math.max(0, Math.min(1, p));
      const smooth = clamped * clamped * (3 - 2 * clamped);
      return 0.25 * smooth + 0.75 * clamped;
    }

    function computePos(t) {
      if (travelDist <= 0) return { x: startX, y: startY };
      const u = ((t % fullCycle) + fullCycle) % fullCycle;
      let frac = 0;
      if (u < legSec) {
        frac = eased(u / legSec);
      } else if (u < halfCycle) {
        frac = 1;
      } else if (u < halfCycle + legSec) {
        frac = 1 - eased((u - halfCycle) / legSec);
      } else {
        frac = 0;
      }
      return {
        x: startX + spanX * frac,
        y: startY + spanY * frac
      };
    }

    let elapsed = (((phase % 1) + 1) % 1) * fullCycle;
    const initPos = computePos(elapsed);

    const inst = {
      cfg: {
        col: c.col || 0,
        row: c.row || 0,
        widthTiles,
        dxTiles: c.dxTiles || 0,
        dyTiles: c.dyTiles || 0,
        speed,
        pauseSec,
        phase,
        style
      },
      x: initPos.x,
      y: initPos.y,
      w,
      h,
      dx: 0,
      dy: 0,

      update(dt) {
        const prevX = inst.x;
        const prevY = inst.y;
        elapsed = (elapsed + dt) % fullCycle;
        const next = computePos(elapsed);
        inst.x = next.x;
        inst.y = next.y;
        inst.dx = inst.x - prevX;
        inst.dy = inst.y - prevY;
      },

      isVisible(camX, camY, viewW, viewH) {
        const pad = 24;
        return (
          inst.x + inst.w + pad >= camX &&
          inst.x - pad <= camX + viewW &&
          inst.y + inst.h + pad >= camY &&
          inst.y - pad <= camY + viewH
        );
      },

      draw(ctx, time) {
        const sprites = typeof window !== 'undefined' ? window.Sprites : null;
        if (!sprites || !sprites.drawTile) return;
        const drawX = Math.round(inst.x);
        const drawY = Math.round(inst.y);
        for (let i = 0; i < widthTiles; i++) {
          if (style === 'cloud') {
            sprites.drawTile(ctx, 'O', drawX + i * TILE, drawY, time || 0, 0, {
              leftEmpty: i === 0,
              rightEmpty: i === widthTiles - 1,
              belowCloud: false
            });
          } else if (style === 'wood') {
            sprites.drawTile(ctx, '=', drawX + i * TILE, drawY, time || 0, 0, null);
          } else {
            sprites.drawTile(ctx, 'H', drawX + i * TILE, drawY, time || 0, 0, null);
          }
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
  root.MovingPlatform = {
    create,
    createList
  };
})();
