(function () {
  'use strict';

  const TILE = 16;

  /**
   * Reusable PLC-style Function Block for interactive Warp Doors
   * (Castle arched doors, Rooftop tower doors, and Dungeon portcullis doors).
   * Stand in front and press UP or DOWN to transition cleanly between floors.
   */
  function create(cfg) {
    const c = cfg || {};
    const style = c.style === 'tower' || c.style === 'dungeon' ? c.style : 'castle';
    const dir = c.dir === 'down' ? 'down' : 'up';
    const srcCol = c.srcCol || 0;
    const srcRow = c.srcRow || 0;
    const dstCol = c.dstCol || 0;
    const dstRow = c.dstRow || 0;
    const cx = srcCol * TILE + 8;
    const groundY = (srcRow + 1) * TILE;
    const drawH = style === 'tower' ? 104 : (style === 'dungeon' ? 60 : 62);

    const inst = {
      id: c.id || `${srcCol},${srcRow}`,
      style,
      dir,
      srcCol,
      srcRow,
      dstCol,
      dstRow,
      label: c.label || '',
      cx,
      groundY,

      isPlayerAt(player) {
        if (!player || !player.onGround) return false;
        const pcx = player.x + player.w / 2;
        const pbot = player.y + player.h;
        return Math.abs(pcx - cx) <= 16 && Math.abs(pbot - groundY) <= 8;
      },

      isVisible(camX, camY, viewW, viewH) {
        const pad = 48;
        return (
          cx + pad >= camX &&
          cx - pad <= camX + viewW &&
          groundY + 12 >= camY &&
          groundY - drawH - 36 <= camY + viewH
        );
      },

      draw(ctx, time, isNear) {
        const t = time || 0;
        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const assetName = style === 'tower' ? 'door_tower' : (style === 'dungeon' ? 'door_dungeon' : 'door_castle');
        const img = isHd ? window.SpritesHD.getAsset(assetName) : null;

        // Warm subtle doorway glow so real warp doors stand out clearly from decor doors
        const pulse = 0.55 + 0.35 * Math.sin(t * 4.2);
        ctx.save();
        const glowColor = dir === 'up'
          ? `rgba(74, 222, 128, ${(isNear ? 0.42 : 0.18 * pulse).toFixed(2)})`
          : `rgba(250, 204, 21, ${(isNear ? 0.42 : 0.18 * pulse).toFixed(2)})`;
        ctx.fillStyle = glowColor;
        ctx.beginPath();
        ctx.arc(cx, groundY - drawH * 0.42, style === 'tower' ? 24 : 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (img && img.complete && img.naturalWidth > 0) {
          const drawW = drawH * (img.naturalWidth / img.naturalHeight);
          ctx.drawImage(img, Math.round(cx - drawW / 2), Math.round(groundY - drawH + 2), Math.round(drawW), drawH);
        } else {
          // Crisp retro pixel-art fallback for 16-Bit Plus & Original modes
          drawRetroDoor(ctx, cx, groundY, style, dir);
        }

        // Pulsing directional arrow badge above the door
        const bob = Math.sin(t * 5.0) * 2.0;
        const badgeY = groundY - drawH - 8 + bob;
        ctx.save();
        const fillCol = dir === 'up' ? '#4ade80' : '#facc15';
        const strokeCol = dir === 'up' ? '#14532d' : '#713f12';
        ctx.fillStyle = fillCol;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (dir === 'up') {
          ctx.moveTo(cx, badgeY - 5);
          ctx.lineTo(cx - 5.5, badgeY + 2);
          ctx.lineTo(cx + 5.5, badgeY + 2);
        } else {
          ctx.moveTo(cx, badgeY + 5);
          ctx.lineTo(cx - 5.5, badgeY - 2);
          ctx.lineTo(cx + 5.5, badgeY - 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (isNear && typeof window !== 'undefined' && window.Sprites && window.Sprites.drawPixelText) {
          window.Sprites.drawPixelText(ctx, dir === 'up' ? '▲ UP' : '▼ IN', cx, badgeY - 12, {
            align: 'center',
            baseline: 'top',
            scale: 0.85,
            color: '#fef08a',
            shadow: '#090d1a'
          });
        }
        ctx.restore();
      }
    };

    return inst;
  }

  function drawRetroDoor(ctx, cx, groundY, style) {
    if (style === 'tower') {
      const w = 48, h = 96;
      const x = Math.round(cx - w / 2);
      const y = Math.round(groundY - h + 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y + 12, w, h - 12);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 2, y, 13, 16);
      ctx.fillRect(x + 17, y, 14, 16);
      ctx.fillRect(x + 37, y, 13, 16);
      // Red banner
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cx - 7, y + 20, 14, 22);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 6, y + 20, 12, 3);
      // Door frame + wood door
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(cx - 14, groundY - 40, 28, 42);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 10, groundY - 35, 20, 37);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 4, groundY - 28, 8, 8);
    } else if (style === 'dungeon') {
      const w = 42, h = 54;
      const x = Math.round(cx - w / 2);
      const y = Math.round(groundY - h + 2);
      ctx.fillStyle = '#374151';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x + 6, y + 8, w - 12, h - 8);
      ctx.fillStyle = '#6b7280';
      for (let bx = x + 9; bx <= x + w - 10; bx += 6) {
        ctx.fillRect(bx, y + 8, 2, h - 8);
      }
      ctx.fillRect(x + 6, y + 22, w - 12, 2);
      ctx.fillRect(x + 6, y + 36, w - 12, 2);
    } else {
      const w = 42, h = 54;
      const x = Math.round(cx - w / 2);
      const y = Math.round(groundY - h + 2);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(x + 2, y + 2, w - 4, h - 2);
      ctx.fillStyle = '#0b0e14';
      ctx.fillRect(x + 8, y + 9, w - 16, h - 9);
      // Open wooden doors on sides
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 8, y + 10, 6, h - 10);
      ctx.fillRect(x + w - 14, y + 10, 6, h - 10);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 1, groundY - 2, w + 2, 4);
    }
  }

  function createList(configs) {
    if (!Array.isArray(configs)) return [];
    return configs.map((cfg) => create(cfg));
  }

  function findDoorAtPlayer(doors, player) {
    if (!Array.isArray(doors) || !player) return null;
    for (const d of doors) {
      if (d.isPlayerAt(player)) return d;
    }
    return null;
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.WarpDoor = {
    create,
    createList,
    findDoorAtPlayer
  };
})();
