(function () {
  'use strict';

  const TILE = 16;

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

    function drawHub(ctx) {
      const hx = Math.round(cx - 8);
      const hy = Math.round(cy - 8);
      if (kind === 'firebar') {
        ctx.fillStyle = '#2d3345';
        ctx.fillRect(hx, hy, 16, 16);
        ctx.fillStyle = '#4b5563';
        ctx.fillRect(hx + 1, hy + 1, 14, 14);
        ctx.fillStyle = '#6b7280';
        ctx.fillRect(hx + 1, hy + 1, 14, 2);
        ctx.fillRect(hx + 1, hy + 1, 2, 14);
        // Corner rivets
        ctx.fillStyle = '#111827';
        ctx.fillRect(hx + 2, hy + 2, 2, 2);
        ctx.fillRect(hx + 12, hy + 2, 2, 2);
        ctx.fillRect(hx + 2, hy + 12, 2, 2);
        ctx.fillRect(hx + 12, hy + 12, 2, 2);
        // Glowing ember center
        ctx.fillStyle = '#f97316';
        ctx.fillRect(hx + 5, hy + 5, 6, 6);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(hx + 6, hy + 6, 4, 4);
      } else {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(hx, hy, 16, 16);
        ctx.fillStyle = '#475569';
        ctx.fillRect(hx + 1, hy + 1, 14, 14);
        // Yellow-black caution stripe along top
        ctx.fillStyle = '#facc15';
        ctx.fillRect(hx + 2, hy + 2, 12, 2);
        ctx.fillStyle = '#111827';
        ctx.fillRect(hx + 4, hy + 2, 2, 2);
        ctx.fillRect(hx + 8, hy + 2, 2, 2);
        ctx.fillRect(hx + 12, hy + 2, 2, 2);
        // Steel center axle
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(hx + 5, hy + 5, 6, 6);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(hx + 6, hy + 6, 4, 4);
      }
    }

    function drawFireNodes(ctx, nodes, time) {
      const flicker = Math.floor(time * 14);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const px = Math.round(n.x);
        const py = Math.round(n.y);
        const pulse = (flicker + i) % 2 === 0;
        const outerHalf = pulse ? 4 : 3;

        // Crisp 16-bit layered pixel fireball
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(px - outerHalf, py - outerHalf, outerHalf * 2, outerHalf * 2);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(px - 3, py - 3, 6, 6);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(px - 2, py - 2, 4, 4);
        ctx.fillStyle = '#fef08a';
        const coreOff = pulse ? 0 : -1;
        ctx.fillRect(px - 1 + coreOff, py - 1, 2, 2);
      }
    }

    function drawSawDisc(ctx, x, y, outerR, teethCount, phase) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(phase);

      // Serrated teeth ring
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      for (let k = 0; k < teethCount * 2; k++) {
        const a = (Math.PI * k) / teethCount;
        const r = k % 2 === 0 ? outerR + 1.8 : outerR - 1.2;
        const tx = Math.cos(a) * r;
        const ty = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.closePath();
      ctx.fill();

      // Metallic silver blade face
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      for (let k = 0; k < teethCount * 2; k++) {
        const a = (Math.PI * k) / teethCount;
        const r = k % 2 === 0 ? outerR + 0.7 : outerR - 1.7;
        const tx = Math.cos(a) * r;
        const ty = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.closePath();
      ctx.fill();

      // Inner dark ring & red center cap
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.8, outerR * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.1, outerR * 0.25), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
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

    return {
      cfg: { col, row, kind, segments, spacing, speed, radius, doubleEnded, solidHub },
      getAngle: () => angle,
      getNodes,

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
        if (kind === 'cutter') {
          drawCutterArm(ctx, nodes);
        } else {
          drawHub(ctx);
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
