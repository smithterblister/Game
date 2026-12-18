(function () {
  'use strict';

  const TILE = 16;
  const hubCache = new Map();
  const fireCache = new Map();
  const sawCache = new Map();

  function makeOffscreen(w, h) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const octx = c.getContext('2d');
    if (octx) octx.imageSmoothingEnabled = false;
    return { c, octx };
  }

  /**
   * Checks whether a circle { x, y, r } intersects an axis-aligned rectangle { x, y, w, h }.
   */
  function circleIntersectsRect(cx, cy, r, rect) {
    if (!rect) return false;
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  /**
   * Reusable PLC-style Function Block for 360-degree spinning hazards:
   * - 'firebar': classic deep/burrow Mario firebar made of animated pixel fireballs
   * - 'cutter':  treetop canopy steel saw-arm with spinning serrated buzz-saw blades
   */
  function create(cfg, ctxApi) {
    const kind = cfg.kind === 'cutter' ? 'cutter' : 'firebar';
    const col = cfg.col;
    const row = cfg.row;
    const segments = cfg.segments || (kind === 'cutter' ? 4 : 5);
    const spacing = cfg.spacing || (kind === 'cutter' ? 9 : 8);
    const speed = typeof cfg.speed === 'number' ? cfg.speed : 1.65;
    const radius = cfg.radius || (kind === 'cutter' ? 4.2 : 3.5);
    const doubleEnded = Boolean(cfg.doubleEnded);
    const solidHub = cfg.solidHub !== false;

    if (solidHub && ctxApi && typeof ctxApi.setTileAt === 'function') {
      ctxApi.setTileAt(col, row, 'H');
    }

    const cx = col * TILE + TILE / 2;
    const cy = row * TILE + TILE / 2;
    let angle = typeof cfg.startAngle === 'number' ? cfg.startAngle : 0;
    let spinPhase = 0;

    function pushArmNodes(list, armAngle) {
      const cosA = Math.cos(armAngle);
      const sinA = Math.sin(armAngle);
      for (let i = 1; i <= segments; i++) {
        const dist = i * spacing;
        list.push({
          x: cx + cosA * dist,
          y: cy + sinA * dist,
          r: radius,
          isTip: i === segments
        });
      }
    }

    function getNodes() {
      const nodes = [];
      pushArmNodes(nodes, angle);
      if (doubleEnded) {
        pushArmNodes(nodes, angle + Math.PI);
      }
      return nodes;
    }

    function renderHubTo(tctx, hx, hy) {
      if (kind === 'firebar') {
        tctx.fillStyle = '#2d3345';
        tctx.fillRect(hx, hy, 16, 16);
        tctx.fillStyle = '#4b5563';
        tctx.fillRect(hx + 1, hy + 1, 14, 14);
        tctx.fillStyle = '#6b7280';
        tctx.fillRect(hx + 1, hy + 1, 14, 2);
        tctx.fillRect(hx + 1, hy + 1, 2, 14);
        tctx.fillStyle = '#111827';
        tctx.fillRect(hx + 2, hy + 2, 2, 2);
        tctx.fillRect(hx + 12, hy + 2, 2, 2);
        tctx.fillRect(hx + 2, hy + 12, 2, 2);
        tctx.fillRect(hx + 12, hy + 12, 2, 2);
        tctx.fillStyle = '#f97316';
        tctx.fillRect(hx + 5, hy + 5, 6, 6);
        tctx.fillStyle = '#fde047';
        tctx.fillRect(hx + 6, hy + 6, 4, 4);
      } else {
        tctx.fillStyle = '#1f2937';
        tctx.fillRect(hx, hy, 16, 16);
        tctx.fillStyle = '#475569';
        tctx.fillRect(hx + 1, hy + 1, 14, 14);
        tctx.fillStyle = '#facc15';
        tctx.fillRect(hx + 2, hy + 2, 12, 2);
        tctx.fillStyle = '#111827';
        tctx.fillRect(hx + 4, hy + 2, 2, 2);
        tctx.fillRect(hx + 8, hy + 2, 2, 2);
        tctx.fillRect(hx + 12, hy + 2, 2, 2);
        tctx.fillStyle = '#94a3b8';
        tctx.fillRect(hx + 5, hy + 5, 6, 6);
        tctx.fillStyle = '#e2e8f0';
        tctx.fillRect(hx + 6, hy + 6, 4, 4);
      }
    }

    function drawHub(ctx) {
      const hx = Math.round(cx - 8);
      const hy = Math.round(cy - 8);
      let off = hubCache.get(kind);
      if (!off && typeof document !== 'undefined' && document.createElement) {
        const created = makeOffscreen(16, 16);
        if (created && created.octx) {
          renderHubTo(created.octx, 0, 0);
          hubCache.set(kind, created.c);
          off = created.c;
        }
      }
      if (off) {
        ctx.drawImage(off, hx, hy);
        return;
      }
      renderHubTo(ctx, hx, hy);
    }

    function renderFireTo(tctx, px, py, pulse) {
      const outerHalf = pulse ? 4 : 3;
      tctx.fillStyle = '#dc2626';
      tctx.fillRect(px - outerHalf, py - outerHalf, outerHalf * 2, outerHalf * 2);
      tctx.fillStyle = '#f97316';
      tctx.fillRect(px - 3, py - 3, 6, 6);
      tctx.fillStyle = '#fde047';
      tctx.fillRect(px - 2, py - 2, 4, 4);
      tctx.fillStyle = '#fef08a';
      const coreOff = pulse ? 0 : -1;
      tctx.fillRect(px - 1 + coreOff, py - 1, 2, 2);
    }

    function drawFireNodes(ctx, nodes, time) {
      const flicker = Math.floor(time * 14);
      const hasDoc = typeof document !== 'undefined' && document.createElement;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const px = Math.round(n.x);
        const py = Math.round(n.y);
        const pulse = (flicker + i) % 2 === 0 ? 1 : 0;

        if (hasDoc) {
          let off = fireCache.get(pulse);
          if (!off) {
            const created = makeOffscreen(8, 8);
            if (created && created.octx) {
              renderFireTo(created.octx, 4, 4, pulse);
              fireCache.set(pulse, created.c);
              off = created.c;
            }
          }
          if (off) {
            ctx.drawImage(off, px - 4, py - 4);
            continue;
          }
        }
        renderFireTo(ctx, px, py, pulse);
      }
    }

    function renderSawDiscTo(tctx, ox, oy, outerR, teethCount, phase) {
      tctx.save();
      tctx.translate(ox, oy);
      tctx.rotate(phase);

      tctx.fillStyle = '#1e293b';
      tctx.beginPath();
      for (let k = 0; k < teethCount * 2; k++) {
        const a = (Math.PI * k) / teethCount;
        const r = k % 2 === 0 ? outerR + 1.8 : outerR - 1.2;
        const tx = Math.cos(a) * r;
        const ty = Math.sin(a) * r;
        if (k === 0) tctx.moveTo(tx, ty);
        else tctx.lineTo(tx, ty);
      }
      tctx.closePath();
      tctx.fill();

      tctx.fillStyle = '#e2e8f0';
      tctx.beginPath();
      for (let k = 0; k < teethCount * 2; k++) {
        const a = (Math.PI * k) / teethCount;
        const r = k % 2 === 0 ? outerR + 0.7 : outerR - 1.7;
        const tx = Math.cos(a) * r;
        const ty = Math.sin(a) * r;
        if (k === 0) tctx.moveTo(tx, ty);
        else tctx.lineTo(tx, ty);
      }
      tctx.closePath();
      tctx.fill();

      tctx.fillStyle = '#64748b';
      tctx.beginPath();
      tctx.arc(0, 0, Math.max(1.8, outerR * 0.45), 0, Math.PI * 2);
      tctx.fill();
      tctx.fillStyle = '#ef4444';
      tctx.beginPath();
      tctx.arc(0, 0, Math.max(1.1, outerR * 0.25), 0, Math.PI * 2);
      tctx.fill();

      tctx.restore();
    }

    function drawSawDisc(ctx, x, y, outerR, teethCount, phase) {
      if (typeof document !== 'undefined' && document.createElement) {
        const pitch = (Math.PI * 2) / teethCount;
        const norm = (((phase % pitch) + pitch) % pitch) / pitch;
        const q = Math.floor(norm * 4) % 4;
        const key = `${outerR}_${teethCount}_${q}`;
        const size = Math.ceil((outerR + 3) * 2);
        const half = size / 2;
        let off = sawCache.get(key);
        if (!off) {
          const created = makeOffscreen(size, size);
          if (created && created.octx) {
            renderSawDiscTo(created.octx, half, half, outerR, teethCount, (pitch * q) / 4);
            sawCache.set(key, created.c);
            off = created.c;
          }
        }
        if (off) {
          ctx.drawImage(off, Math.round(x - half), Math.round(y - half));
          return;
        }
      }
      renderSawDiscTo(ctx, x, y, outerR, teethCount, phase);
    }

    function drawCutterArm(ctx, nodes) {
      const tipDist = segments * spacing;
      const drawRod = (armAngle) => {
        const ex = cx + Math.cos(armAngle) * tipDist;
        const ey = cy + Math.sin(armAngle) * tipDist;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.restore();
      };

      drawRod(angle);
      if (doubleEnded) drawRod(angle + Math.PI);

      // Re-cap hub over rod start so rod attaches cleanly beneath axle
      drawHub(ctx);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const outerR = n.isTip ? 5.2 : 3.5;
        const teeth = n.isTip ? 8 : 6;
        drawSawDisc(ctx, n.x, n.y, outerR, teeth, spinPhase * (i % 2 === 0 ? 1 : -1));
      }
    }

    const reach = segments * spacing + 14;

    return {
      cfg: { col, row, kind, segments, spacing, speed, radius, doubleEnded, solidHub },
      getAngle: () => angle,
      getNodes,

      isVisible(camX, camY, viewW, viewH) {
        return (
          cx + reach >= camX &&
          cx - reach <= camX + viewW &&
          cy + reach >= camY &&
          cy - reach <= camY + viewH
        );
      },

      update(dt) {
        angle = (angle + speed * dt) % (Math.PI * 2);
        spinPhase = (spinPhase + dt * 10) % (Math.PI * 2);
      },

      hitsBox(rect) {
        const nodes = getNodes();
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (circleIntersectsRect(n.x, n.y, n.r, rect)) return true;
        }
        return false;
      },

      draw(ctx, time) {
        const nodes = getNodes();
        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const hdReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
        const hdHub = isHd ? window.SpritesHD.getAsset('hazard_hub') : null;
        const hdFire = isHd ? window.SpritesHD.getAsset('hazard_fireball') : null;
        const hdSaw = isHd ? window.SpritesHD.getAsset('hazard_sawblade') : null;

        if (kind === 'cutter') {
          if (hdReady(hdSaw)) {
            const tipDist = segments * spacing;
            const drawRod = (armAngle) => {
              const ex = cx + Math.cos(armAngle) * tipDist;
              const ey = cy + Math.sin(armAngle) * tipDist;
              ctx.save();
              ctx.lineCap = 'round';
              ctx.strokeStyle = '#334155';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              ctx.restore();
            };
            drawRod(angle);
            if (doubleEnded) drawRod(angle + Math.PI);
            if (hdReady(hdHub)) ctx.drawImage(hdHub, Math.round(cx - 8), Math.round(cy - 8), 16, 16);
            else drawHub(ctx);

            for (let i = 0; i < nodes.length; i++) {
              const n = nodes[i];
              const sz = n.isTip ? 15 : 10.5;
              ctx.save();
              ctx.translate(n.x, n.y);
              ctx.rotate(spinPhase * (i % 2 === 0 ? 1 : -1));
              ctx.drawImage(hdSaw, -sz / 2, -sz / 2, sz, sz);
              ctx.restore();
            }
            return;
          }
          drawCutterArm(ctx, nodes);
        } else {
          if (hdReady(hdHub)) ctx.drawImage(hdHub, Math.round(cx - 8), Math.round(cy - 8), 16, 16);
          else drawHub(ctx);

          if (hdReady(hdFire)) {
            const t = time || 0;
            for (let i = 0; i < nodes.length; i++) {
              const n = nodes[i];
              const sz = (Math.floor(t * 14) + i) % 2 === 0 ? 11.5 : 10;
              ctx.save();
              ctx.translate(n.x, n.y);
              ctx.rotate(t * 6 + i);
              ctx.drawImage(hdFire, -sz / 2, -sz / 2, sz, sz);
              ctx.restore();
            }
            return;
          }
          drawFireNodes(ctx, nodes, time || 0);
        }
      }
    };
  }

  function createList(configs, ctxApi) {
    if (!Array.isArray(configs)) return [];
    return configs.map((cfg) => create(cfg, ctxApi));
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.RotatingHazard = {
    create,
    createList
  };
})();
